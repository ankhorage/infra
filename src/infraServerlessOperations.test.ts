import { describe, expect, it } from 'bun:test';

import type {
  InfraAdapterDescriptor,
  InfraEnvironmentSpec,
  InfraOutput,
  InfraResourceIdentity,
  InfraResult,
  InfraServerlessAdapter,
  InfraServerlessDesiredState,
  InfraServiceAdapter,
} from '@ankhorage/contracts/infra';
import { INFRA_ADAPTER_CATALOG } from '@ankhorage/contracts/infra';

import { destroyInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/destroyInfraEnvironmentAsync';
import { downInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/downInfraEnvironmentAsync';
import { planInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/planInfraEnvironmentAsync';
import { statusInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/statusInfraEnvironmentAsync';
import { upInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/upInfraEnvironmentAsync';
import { validateInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/validateInfraEnvironmentAsync';
import type { InfraOrchestrationDependencies } from './types/infraOrchestration';

const credentials = { name: 'cloudflare', source: 'control-plane' } as const;
const desired = {
  deployment: {
    runtime: {
      provider: 'workers',
      credentials,
      compatibilityDate: '2026-11-01',
      assets: { directory: 'dist/web' },
      apiRoutes: ['/api/*'],
    },
  },
  database: {
    provider: 'neon',
    project: { name: 'zefix', regionId: 'aws-eu-central-1', credentials },
  },
  auth: { provider: 'neon' },
} as const satisfies InfraEnvironmentSpec;
const manifest = { environments: { production: desired }, modules: [] } as const;
const request = { projectId: 'zefix', manifest, environment: 'production' };
const neonOwner = owner('neon', 'project');
const workersOwner = owner('workers', 'script');
const authOutput = {
  owner: neonOwner,
  name: 'auth-url',
  visibility: 'public',
  value: 'https://auth.example',
} satisfies InfraOutput;

describe('serverless lifecycle operations', () => {
  it('validates and plans services before the hosting provider without mutating', async () => {
    const calls: string[] = [];
    const dependencies = createDependencies(calls);
    expect(await validateInfraEnvironmentAsync(request, dependencies)).toMatchObject({ ok: true });
    const plan = await planInfraEnvironmentAsync(request, dependencies);
    expect(plan.ok && plan.value.actions.map(({ owner: item }) => item.adapter)).toEqual([
      'neon',
      'workers',
    ]);
    expect(calls.some((call) => call.endsWith('.ensure') || call.endsWith('.reconcile'))).toBe(
      false,
    );
  });

  it('reconciles services first and gives the Worker their outputs', async () => {
    const calls: string[] = [];
    const seen: InfraServerlessDesiredState[] = [];
    const result = await upInfraEnvironmentAsync(request, createDependencies(calls, seen));
    expect(calls.filter((call) => /reconcile|ensure/.test(call))).toEqual([
      'neon.reconcile',
      'workers.ensure',
    ]);
    expect(seen[0]?.availableOutputs).toEqual([authOutput]);
    expect(seen[0]?.artifact).toEqual({
      entry: 'dist/worker/index.js',
      assetsDirectory: 'dist/web',
    });
    expect(result.ok && result.value.ledger.targets).toEqual([]);
    expect(result.ok && result.value.resources.map(({ identity }) => identity.adapter)).toEqual([
      'neon',
      'workers',
    ]);
  });

  it('honours an explicit Worker entry', async () => {
    const seen: InfraServerlessDesiredState[] = [];
    await upInfraEnvironmentAsync(
      { ...request, serverlessEntry: 'build/worker.mjs' },
      createDependencies([], seen),
    );
    expect(seen[0]?.artifact.entry).toBe('build/worker.mjs');
  });

  it('reports aggregate status from both providers', async () => {
    const status = await statusInfraEnvironmentAsync(request, createDependencies([]));
    expect(status.ok && status.value.resources).toHaveLength(2);
  });

  it('reports suspension as unsupported instead of destroying hosting', async () => {
    const calls: string[] = [];
    const result = await downInfraEnvironmentAsync(request, createDependencies(calls));
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-serverless-suspend-unsupported' }],
    });
    expect(calls.some((call) => call.endsWith('.destroy'))).toBe(false);
  });

  it('destroys hosting before services behind exact confirmation', async () => {
    const calls: string[] = [];
    const result = await destroyInfraEnvironmentAsync(
      {
        ...request,
        confirmation: { environment: 'production', projectId: 'zefix' },
        persistence: { policy: 'retain' },
      },
      createDependencies(calls),
    );
    expect(result).toMatchObject({ ok: true, value: { ledger: null } });
    expect(calls.filter((call) => call.endsWith('.destroy'))).toEqual([
      'workers.destroy',
      'neon.destroy',
    ]);
  });

  it('refuses destroy without matching confirmation before any mutation', async () => {
    const calls: string[] = [];
    const result = await destroyInfraEnvironmentAsync(
      {
        ...request,
        confirmation: { environment: 'production', projectId: 'other' },
        persistence: { policy: 'retain' },
      },
      createDependencies(calls),
    );
    expect(result.ok).toBe(false);
    expect(calls.some((call) => call.endsWith('.destroy'))).toBe(false);
  });
});

function owner(
  adapter: InfraResourceIdentity['adapter'],
  resourceId: string,
): InfraResourceIdentity {
  return { projectId: 'zefix', environment: 'production', adapter, resourceId };
}

function ok<T>(value: T): Promise<InfraResult<T>> {
  return Promise.resolve({ ok: true, value, diagnostics: [] });
}

function createDependencies(
  calls: string[],
  seen: InfraServerlessDesiredState[] = [],
): InfraOrchestrationDependencies {
  return {
    adapterResolver: {
      loadAsync(packageName) {
        const descriptor = Object.values(INFRA_ADAPTER_CATALOG).find(
          (entry) => entry.package === packageName,
        ) as InfraAdapterDescriptor;
        return Promise.resolve({
          infraAdapterDescriptor: descriptor,
          createInfraAdapter: () =>
            descriptor.kind === 'serverless'
              ? createServerless(descriptor, calls, seen)
              : createService(descriptor, calls),
        });
      },
    },
    credentials: {
      resolveAsync: () => ok({}),
      findAsync: () => ok(null),
      persistAsync: () => ok(null),
    },
    secrets: { resolveAsync: () => ok('resolved-secret') },
  };
}

function createServerless(
  descriptor: InfraAdapterDescriptor,
  calls: string[],
  seen: InfraServerlessDesiredState[],
): InfraServerlessAdapter {
  const record = <T>(name: string, value: T) => {
    calls.push(`workers.${name}`);
    return ok(value);
  };
  return {
    descriptor: descriptor as InfraServerlessAdapter['descriptor'],
    validateAsync: () => record('validate', null),
    planAsync: () =>
      record('plan', [
        {
          owner: workersOwner,
          operation: 'create' as const,
          impact: 'none' as const,
          detail: 'create',
          dependsOn: [neonOwner],
        },
      ]),
    ensureAsync: (_context, state) => {
      seen.push(state);
      return record('ensure', {
        resources: [
          {
            identity: workersOwner,
            persistent: false,
            retention: 'delete-on-destroy' as const,
            dependsOn: [],
          },
        ],
        outputs: [],
      });
    },
    statusAsync: () => record('status', [{ owner: workersOwner, state: 'ready' as const }]),
    destroyAsync: () => record('destroy', { resources: [], outputs: [] }),
  };
}

function createService(descriptor: InfraAdapterDescriptor, calls: string[]): InfraServiceAdapter {
  const record = <T>(name: string, value: T) => {
    calls.push(`neon.${name}`);
    return ok(value);
  };
  return {
    descriptor: descriptor as InfraServiceAdapter['descriptor'],
    validateAsync: () => record('validate', null),
    planAsync: () =>
      record('plan', [
        {
          owner: neonOwner,
          operation: 'create' as const,
          impact: 'none' as const,
          detail: 'create',
          dependsOn: [],
        },
      ]),
    desiredWorkloadsAsync: () => record('workloads', []),
    reconcileAsync: () =>
      record('reconcile', {
        resources: [
          { identity: neonOwner, persistent: true, retention: 'retain' as const, dependsOn: [] },
        ],
        outputs: [authOutput],
      }),
    statusAsync: () => record('status', [{ owner: neonOwner, state: 'ready' as const }]),
    destroyAsync: () => record('destroy', { resources: [], outputs: [] }),
  };
}
