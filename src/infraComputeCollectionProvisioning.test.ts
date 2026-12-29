import { describe, expect, it } from 'bun:test';

import type { DataSourceRegistry } from '@ankhorage/contracts/data';
import type {
  InfraAdapterDescriptor,
  InfraEnvironmentSpec,
  InfraResult,
} from '@ankhorage/contracts/infra';
import { INFRA_ADAPTER_CATALOG } from '@ankhorage/contracts/infra';

import { upInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/upInfraEnvironmentAsync';
import type { InfraOrchestrationDependencies } from './types/infraOrchestration';

const credentials = { name: 'neon', source: 'control-plane' } as const;
const database = {
  provider: 'neon',
  project: { name: 'acquisition', regionId: 'aws-eu-central-1', credentials },
  branch: { name: 'development' },
} as const;
const deployment = {
  compute: { provider: 'local' },
  runtime: { provider: 'minikube' },
} as const;
const local = {
  deployment,
  database: {
    ...database,
    connection: {
      credentials: { name: 'neon-database-url-development', source: 'control-plane' },
    },
  },
} as const satisfies InfraEnvironmentSpec;
const production = {
  deployment: {
    runtime: {
      provider: 'workers',
      credentials,
      compatibilityDate: '2026-11-01',
      assets: { directory: 'dist/web' },
      apiRoutes: ['/api/*'],
      secrets: { DATABASE_URL: { name: 'neon-database-url', source: 'control-plane' } },
    },
  },
  database,
} as const satisfies InfraEnvironmentSpec;
const dataSources = {
  main: {
    id: 'main',
    kind: 'database',
    adapter: { id: 'postgres', kind: 'database', packageName: '@ankhorage/db-postgres' },
    endpoints: {},
    collections: { notes: { name: 'notes', fields: [] } },
  },
} as unknown as DataSourceRegistry;

/*** Return a successful adapter result. */
function ok<Value>(value: Value): Promise<InfraResult<Value>> {
  return Promise.resolve({ ok: true, value, diagnostics: [] });
}

/*** Build recording compute, runtime, database service and provisioning adapters. */
function createHarness() {
  const calls: string[] = [];
  const resolved: string[] = [];
  const connectionStrings: string[] = [];
  const identity = (adapter: string) => ({
    projectId: 'acquisition',
    environment: 'local' as const,
    adapter,
    resourceId: 'resource',
  });
  const state = (adapter: string) => ({
    targets: [],
    resources: [
      { identity: identity(adapter), persistent: true, retention: 'retain', dependsOn: [] },
    ],
    outputs: [],
  });
  const adapter = (descriptor: InfraAdapterDescriptor, methods: object) => ({
    infraAdapterDescriptor: descriptor,
    createInfraAdapter: () => ({
      descriptor,
      validateAsync: () => ok(null),
      planAsync: () => ok([]),
      statusAsync: () => ok([]),
      destroyAsync: () => ok(null),
      ...methods,
    }),
  });
  const ensured = (id: string) => () => {
    calls.push(`${id}.ensure`);
    return ok(state(id));
  };
  const modules = new Map<string, unknown>([
    [
      '@ankhorage/infra-local',
      adapter(INFRA_ADAPTER_CATALOG.local, {
        ensureAsync: ensured('local'),
        inspectAsync: () => ok(null),
      }),
    ],
    [
      '@ankhorage/infra-minikube',
      adapter(INFRA_ADAPTER_CATALOG.minikube, {
        ensureAsync: ensured('minikube'),
        suspendAsync: () => ok(null),
      }),
    ],
    [
      '@ankhorage/infra-neon',
      adapter(INFRA_ADAPTER_CATALOG.neon, {
        desiredWorkloadsAsync: () => ok([]),
        reconcileAsync: () => {
          calls.push('neon.reconcile');
          return ok(state('neon'));
        },
      }),
    ],
    [
      '@ankhorage/db-postgres',
      {
        createPostgresAdapter: (config: { connectionString: string }) => {
          connectionStrings.push(config.connectionString);
          return {
            createCollection: () => {
              calls.push('db.createCollection');
              return Promise.resolve({
                ok: true,
                executed: true,
                provisioning: { status: 'created' },
              });
            },
            close: () => Promise.resolve(),
          };
        },
      },
    ],
  ]);
  const dependencies = {
    adapterResolver: { loadAsync: (name: string) => Promise.resolve(modules.get(name)) },
    credentials: {
      resolveAsync: ({ name }: { name: string }) => {
        resolved.push(name);
        return ok({ [name]: `postgres://${name}` });
      },
    },
    secrets: {},
  } as unknown as InfraOrchestrationDependencies;
  return { calls, resolved, connectionStrings, dependencies };
}

/*** Build one local up request against a manifest that also declares production. */
function request(desired: InfraEnvironmentSpec) {
  return {
    projectId: 'acquisition',
    manifest: { environments: { local: desired, production }, modules: [] },
    environment: 'local',
    dataSources,
  };
}

describe('collection provisioning for compute-bound Neon environments', () => {
  it('provisions the local database after its service', async () => {
    const harness = createHarness();
    const result = await upInfraEnvironmentAsync(request(local), harness.dependencies);
    expect(result.ok).toBe(true);
    expect(harness.calls).toEqual([
      'local.ensure',
      'minikube.ensure',
      'neon.reconcile',
      'db.createCollection',
    ]);
    expect(harness.resolved).toEqual(['neon-database-url-development']);
    expect(harness.connectionStrings).toEqual(['postgres://neon-database-url-development']);
  });

  it('provisions with services only, without compute or runtime', async () => {
    const harness = createHarness();
    const result = await upInfraEnvironmentAsync(
      { ...request(local), servicesOnly: true },
      harness.dependencies,
    );
    expect(result.ok).toBe(true);
    expect(harness.calls).toEqual(['neon.reconcile', 'db.createCollection']);
  });

  it('keeps reconciled ownership when no connection is declared', async () => {
    const harness = createHarness();
    const result = await upInfraEnvironmentAsync(
      request({ deployment, database }),
      harness.dependencies,
    );
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-collection-credential-missing' }],
    });
    const partial = result.ok ? [] : (result.partial?.resources ?? []);
    expect(partial.map(({ identity }) => identity.adapter)).toEqual(['local', 'minikube', 'neon']);
    expect(harness.resolved).toEqual([]);
    expect(harness.calls).not.toContain('db.createCollection');
  });

  it('leaves compute environments without a Neon database unprovisioned', async () => {
    const harness = createHarness();
    const result = await upInfraEnvironmentAsync(request({ deployment }), harness.dependencies);
    expect(result.ok).toBe(true);
    expect(harness.calls).not.toContain('db.createCollection');
  });
});
