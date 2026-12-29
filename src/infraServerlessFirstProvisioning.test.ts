import { describe, expect, it } from 'bun:test';

import type {
  InfraAdapterDescriptor,
  InfraEnvironmentSpec,
  InfraLedger,
  InfraResult,
  InfraServerlessAdapter,
  InfraServiceAdapter,
} from '@ankhorage/contracts/infra';
import { INFRA_ADAPTER_CATALOG } from '@ankhorage/contracts/infra';

import { destroyInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/destroyInfraEnvironmentAsync';
import { planInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/planInfraEnvironmentAsync';
import { upInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/upInfraEnvironmentAsync';
import { validateInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/validateInfraEnvironmentAsync';
import { createProjectInfraLifecycle } from './features/environment-lifecycle/composition/createProjectInfraLifecycle';
import type { InfraOrchestrationDependencies, InfraStoredState } from './types/infraOrchestration';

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
    project: { name: 'acquisition', regionId: 'aws-eu-central-1', credentials },
  },
  auth: { provider: 'neon' },
} as const satisfies InfraEnvironmentSpec;
const request = {
  projectId: 'acquisition',
  manifest: { environments: { production: desired }, modules: [] },
  environment: 'production',
} as const;

describe('first serverless provisioning', () => {
  it('plans and validates without a Worker build and without mutating', async () => {
    const world = createWorld({ built: false });
    const plan = await planInfraEnvironmentAsync(request, world.dependencies);
    const validation = await validateInfraEnvironmentAsync(request, world.dependencies);

    expect(plan.ok).toBe(true);
    expect(validation.ok).toBe(true);
    expect(validation.diagnostics).toContainEqual({
      code: 'build-missing',
      severity: 'warning',
      message: 'build-missing',
    });
    expect(world.calls.filter(isMutation)).toEqual([]);
  });

  it('records service ownership when hosting prerequisites are still missing', async () => {
    const world = createWorld({ built: false });
    const result = await upInfraEnvironmentAsync(request, world.dependencies);

    expect(result.ok).toBe(false);
    expect(result.diagnostics).toContainEqual({
      code: 'build-missing',
      severity: 'error',
      message: 'build-missing',
    });
    expect(world.calls.filter(isMutation)).toEqual(['neon.reconcile']);
    expect(partialLedger(result)?.resources.map(({ identity }) => identity.adapter)).toEqual([
      'neon',
    ]);
    expect(partialLedger(result)?.outputs.map(({ name }) => name)).toEqual(['auth-url']);
  });

  it('completes the next up and then requires the build before any mutation', async () => {
    const first = await upInfraEnvironmentAsync(
      request,
      createWorld({ built: false }).dependencies,
    );
    const previous = { ...request, previous: partialLedger(first), previousDesired: desired };

    const missing = createWorld({ built: false });
    expect((await upInfraEnvironmentAsync(previous, missing.dependencies)).ok).toBe(false);
    expect(missing.calls.filter(isMutation)).toEqual([]);

    const ready = createWorld({ built: true });
    expect((await upInfraEnvironmentAsync(previous, ready.dependencies)).ok).toBe(true);
    expect(ready.calls.filter(isMutation)).toEqual(['neon.reconcile', 'workers.ensure']);
  });

  it('does not provision services without the hosting credential', async () => {
    const world = createWorld({ built: false, credential: false });
    const result = await upInfraEnvironmentAsync(request, world.dependencies);

    expect(result.ok).toBe(false);
    expect(world.calls.filter(isMutation)).toEqual([]);
  });

  it('destroys a partially provisioned environment without touching hosting', async () => {
    const first = await upInfraEnvironmentAsync(
      request,
      createWorld({ built: false }).dependencies,
    );
    const world = createWorld({ built: false });
    const result = await destroyInfraEnvironmentAsync(
      {
        ...request,
        previous: partialLedger(first),
        previousDesired: desired,
        confirmation: { environment: 'production', projectId: 'acquisition' },
        persistence: { policy: 'retain' },
      },
      world.dependencies,
    );

    expect(result.ok).toBe(true);
    expect(world.calls.filter(isMutation)).toEqual(['neon.destroy']);
  });
});

function partialLedger(
  result: Awaited<ReturnType<typeof upInfraEnvironmentAsync>>,
): InfraLedger | undefined {
  return result.ok ? undefined : result.partial?.ledger;
}

function isMutation(call: string): boolean {
  return /\.(reconcile|ensure|destroy)$/.test(call);
}

function ok<T>(value: T): Promise<InfraResult<T>> {
  return Promise.resolve({ ok: true, value, diagnostics: [] });
}

function failed(code: string): Promise<InfraResult<never>> {
  return Promise.resolve({
    ok: false,
    diagnostics: [{ severity: 'error', code, message: code }],
  });
}

function createWorld(state: { readonly built: boolean; readonly credential?: boolean }): {
  readonly calls: string[];
  readonly dependencies: InfraOrchestrationDependencies;
} {
  const calls: string[] = [];
  const record = <T>(call: string, value: T) => {
    calls.push(call);
    return ok(value);
  };
  const owner = (adapter: 'neon', resourceId: string) => ({
    projectId: 'acquisition',
    environment: 'production' as const,
    adapter,
    resourceId,
  });
  const serverless = (descriptor: InfraAdapterDescriptor): InfraServerlessAdapter => ({
    descriptor: descriptor as InfraServerlessAdapter['descriptor'],
    validateAsync: () => (state.built ? ok(null) : failed('build-missing')),
    planAsync: () => record('workers.plan', []),
    ensureAsync: () => record('workers.ensure', { resources: [], outputs: [] }),
    statusAsync: () => record('workers.status', []),
    destroyAsync: () => record('workers.destroy', { resources: [], outputs: [] }),
  });
  const service = (descriptor: InfraAdapterDescriptor): InfraServiceAdapter => ({
    descriptor: descriptor as InfraServiceAdapter['descriptor'],
    validateAsync: () => ok(null),
    planAsync: () => record('neon.plan', []),
    desiredWorkloadsAsync: () => ok([]),
    reconcileAsync: () =>
      record('neon.reconcile', {
        resources: [
          {
            identity: owner('neon', 'project'),
            persistent: true,
            retention: 'retain' as const,
            dependsOn: [],
          },
        ],
        outputs: [
          {
            owner: owner('neon', 'auth'),
            name: 'auth-url',
            visibility: 'public' as const,
            value: 'https://auth.example',
          },
        ],
      }),
    statusAsync: () => record('neon.status', []),
    destroyAsync: () => record('neon.destroy', { resources: [], outputs: [] }),
  });
  return {
    calls,
    dependencies: {
      adapterResolver: {
        loadAsync(packageName) {
          const descriptor = Object.values(INFRA_ADAPTER_CATALOG).find(
            (entry) => entry.package === packageName,
          ) as InfraAdapterDescriptor;
          return Promise.resolve({
            infraAdapterDescriptor: descriptor,
            createInfraAdapter: () =>
              descriptor.kind === 'serverless' ? serverless(descriptor) : service(descriptor),
          });
        },
      },
      credentials: {
        resolveAsync: () => (state.credential === false ? failed('credential-missing') : ok({})),
        findAsync: () => ok(null),
        persistAsync: () => ok(null),
      },
      secrets: { resolveAsync: () => ok('resolved-secret') },
    },
  };
}

describe('partial provisioning persistence', () => {
  it('stores ownership of a failed up before returning the failure', async () => {
    const first = await upInfraEnvironmentAsync(
      request,
      createWorld({ built: false }).dependencies,
    );
    const stored: InfraStoredState[] = [];
    const lifecycle = createProjectInfraLifecycle({
      services: {
        readState: () => Promise.resolve(null),
        writeState: (_projectPath, state) => {
          stored.push(state);
          return Promise.resolve();
        },
        writeEnvironmentOutputs: () => Promise.resolve(),
        createDependencies: () => createWorld({ built: false }).dependencies,
      },
    });
    const result = await lifecycle.upAsync({ ...request, projectPath: '/unused' });

    expect(result.ok).toBe(false);
    expect(stored.map(({ ledger }) => ledger as InfraLedger | undefined)).toEqual([
      partialLedger(first),
    ]);
  });
});
