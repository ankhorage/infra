import { describe, expect, it } from 'bun:test';

import type {
  InfraAdapterDescriptor,
  InfraEnvironmentSpec,
  InfraResult,
} from '@ankhorage/contracts/infra';
import { INFRA_ADAPTER_CATALOG } from '@ankhorage/contracts/infra';

import { upInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/upInfraEnvironmentAsync';
import type { InfraOrchestrationDependencies } from './types/infraOrchestration';

const credentials = { name: 'cloudflare', source: 'control-plane' } as const;
const database = {
  provider: 'neon',
  project: { name: 'acquisition', regionId: 'aws-eu-central-1', credentials },
} as const;
const serverless = {
  deployment: {
    runtime: {
      provider: 'workers',
      credentials,
      compatibilityDate: '2026-11-01',
      assets: { directory: 'dist/web' },
      apiRoutes: ['/api/*'],
    },
  },
  database,
} as const satisfies InfraEnvironmentSpec;
const compute = {
  deployment: { compute: { provider: 'local' }, runtime: { provider: 'minikube' } },
  database,
} as const satisfies InfraEnvironmentSpec;

/*** Return a successful adapter result. */
function ok<Value>(value: Value): Promise<InfraResult<Value>> {
  return Promise.resolve({ ok: true, value, diagnostics: [] });
}

/*** Build selected adapters that record every lifecycle call. */
function createHarness(workloads: readonly unknown[] = []) {
  const calls: string[] = [];
  const identity = (adapter: string) => ({
    projectId: 'acquisition',
    environment: 'production' as const,
    adapter,
    resourceId: 'project',
  });
  const adapter = (descriptor: InfraAdapterDescriptor, methods: object) => ({
    infraAdapterDescriptor: descriptor,
    createInfraAdapter: () => ({ descriptor, ...methods }),
  });
  const untouched = (id: string, names: readonly string[]) =>
    Object.fromEntries(
      names.map((name) => [
        name,
        () => {
          calls.push(`${id}.${name}`);
          return ok(null);
        },
      ]),
    );
  const lifecycle = ['validateAsync', 'planAsync', 'ensureAsync', 'statusAsync', 'destroyAsync'];
  const modules = new Map<string, unknown>([
    [
      '@ankhorage/infra-workers',
      adapter(INFRA_ADAPTER_CATALOG.workers, untouched('workers', lifecycle)),
    ],
    [
      '@ankhorage/infra-local',
      adapter(INFRA_ADAPTER_CATALOG.local, untouched('local', [...lifecycle, 'inspectAsync'])),
    ],
    [
      '@ankhorage/infra-minikube',
      adapter(
        INFRA_ADAPTER_CATALOG.minikube,
        untouched('minikube', [...lifecycle, 'suspendAsync']),
      ),
    ],
    [
      '@ankhorage/infra-neon',
      adapter(INFRA_ADAPTER_CATALOG.neon, {
        ...untouched('neon', ['planAsync', 'statusAsync', 'destroyAsync']),
        validateAsync: () => ok(null),
        desiredWorkloadsAsync: () => ok(workloads),
        reconcileAsync: () => {
          calls.push('neon.reconcile');
          return ok({
            resources: [
              { identity: identity('neon'), persistent: true, retention: 'retain', dependsOn: [] },
            ],
            outputs: [],
          });
        },
      }),
    ],
  ]);
  const dependencies = {
    adapterResolver: { loadAsync: (name: string) => Promise.resolve(modules.get(name)) },
    credentials: {},
    secrets: {},
  } as unknown as InfraOrchestrationDependencies;
  return { calls, dependencies, identity };
}

/*** Build one services-only request for an environment specification. */
function request(desired: InfraEnvironmentSpec) {
  return {
    projectId: 'acquisition',
    manifest: { environments: { production: desired }, modules: [] },
    environment: 'production',
    servicesOnly: true,
  };
}

describe('services-only up', () => {
  it('reconciles services without touching hosting and keeps its ownership', async () => {
    const harness = createHarness();
    const hosting = {
      identity: harness.identity('workers'),
      persistent: false,
      retention: 'delete' as const,
      dependsOn: [],
    };
    const result = await upInfraEnvironmentAsync(
      {
        ...request(serverless),
        previous: {
          schemaVersion: 1,
          projectId: 'acquisition',
          environment: 'production',
          targets: [],
          resources: [hosting],
          outputs: [],
          artifacts: [],
        },
      },
      harness.dependencies,
    );
    expect(harness.calls).toEqual(['neon.reconcile']);
    const owners = result.ok ? result.value.resources.map(({ identity }) => identity.adapter) : [];
    expect(owners).toHaveLength(2);
    expect(owners).toContain('neon');
    expect(owners).toContain('workers');
  });

  it('never invokes compute or runtime adapters', async () => {
    const harness = createHarness();
    const result = await upInfraEnvironmentAsync(request(compute), harness.dependencies);
    expect(result.ok).toBe(true);
    expect(harness.calls).toEqual(['neon.reconcile']);
  });

  it('refuses services that need runtime workloads before any mutation', async () => {
    const harness = createHarness([{ id: 'db' }]);
    const result = await upInfraEnvironmentAsync(request(compute), harness.dependencies);
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-services-require-runtime' }],
    });
    expect(harness.calls).toEqual([]);
  });
});
