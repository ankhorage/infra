import { describe, expect, it } from 'bun:test';

import type { DataSourceRegistry } from '@ankhorage/contracts/data';
import type { DbAdminResult, DbCollectionDefinition } from '@ankhorage/contracts/db';
import type {
  InfraAdapterDescriptor,
  InfraEnvironmentSpec,
  InfraResourceIdentity,
  InfraResult,
} from '@ankhorage/contracts/infra';
import { INFRA_ADAPTER_CATALOG } from '@ankhorage/contracts/infra';

import { upInfraEnvironmentAsync } from './features/environment-lifecycle/application/use-cases/upInfraEnvironmentAsync';
import { createProjectInfraLifecycle } from './features/environment-lifecycle/composition/createProjectInfraLifecycle';
import type { InfraLifecycleOperations } from './types/infraCli';
import type {
  InfraOperationRequest,
  InfraOrchestrationDependencies,
} from './types/infraOrchestration';

const credentials = { name: 'cloudflare', source: 'control-plane' } as const;
const databaseUrl = { name: 'neon-database-url', source: 'control-plane' } as const;
const desired = {
  deployment: {
    runtime: {
      provider: 'workers',
      credentials,
      compatibilityDate: '2026-11-01',
      assets: { directory: 'dist/web' },
      apiRoutes: ['/api/*'],
      secrets: { DATABASE_URL: databaseUrl },
    },
  },
  database: {
    provider: 'neon',
    project: { name: 'zefix', regionId: 'aws-eu-central-1', credentials },
  },
} as const satisfies InfraEnvironmentSpec;
const manifest = { environments: { production: desired }, modules: [] } as const;
const notes: DbCollectionDefinition = {
  name: 'notes',
  fields: [{ name: 'title', required: true, type: 'text' }],
};
const dataSources = {
  main: {
    id: 'main',
    kind: 'database',
    adapter: { id: 'postgres', kind: 'database', packageName: '@ankhorage/db-postgres' },
    endpoints: {},
    collections: { notes },
  },
} as unknown as DataSourceRegistry;
const request = { projectId: 'zefix', manifest, environment: 'production', dataSources };

describe('collection provisioning during serverless up', () => {
  it('verifies collections after the database service and before the Worker', async () => {
    const harness = createHarness(created);
    const result = await upInfraEnvironmentAsync(request, harness.dependencies);
    expect(result.ok).toBe(true);
    expect(harness.calls.filter((call) => !call.endsWith('.validate'))).toEqual([
      'neon.reconcile',
      'db.createCollection:notes',
      'db.close',
      'workers.ensure',
    ]);
    expect(harness.connectionStrings).toEqual(['postgres://resolved']);
  });

  it('resolves the same DATABASE_URL reference the Worker binds, not a data source credential', async () => {
    const harness = createHarness(created);
    const withCredential = {
      main: { ...dataSources.main, credential: { id: 'other-credential', kind: 'custom' } },
    } as unknown as DataSourceRegistry;
    const result = await upInfraEnvironmentAsync(
      { ...request, dataSources: withCredential },
      harness.dependencies,
    );
    expect(result.ok).toBe(true);
    expect(harness.resolved).toContain('neon-database-url');
    expect(harness.resolved).not.toContain('other-credential');
  });

  it('accepts a compatible existing collection', async () => {
    const harness = createHarness(() => ({
      ok: true,
      executed: true,
      provisioning: { status: 'compatible' },
    }));
    expect((await upInfraEnvironmentAsync(request, harness.dependencies)).ok).toBe(true);
  });

  it('refuses an incompatible collection and never activates the Worker', async () => {
    const harness = createHarness(() => ({
      ok: false,
      error: { code: 'x', message: 'x' },
      provisioning: { status: 'incompatible', conflicts: [{ message: 'field title differs' }] },
    }));
    const result = await upInfraEnvironmentAsync(request, harness.dependencies);
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-collection-incompatible' }],
    });
    expect(harness.calls).not.toContain('workers.ensure');
    expect(harness.calls).toContain('db.close');
  });

  it('refuses a result without verified provisioning', async () => {
    const harness = createHarness(() => ({ ok: true, executed: true }));
    const result = await upInfraEnvironmentAsync(request, harness.dependencies);
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-collection-unverified' }],
    });
    expect(harness.calls).not.toContain('workers.ensure');
  });

  it('refuses generated-only SQL results', async () => {
    const harness = createHarness(() => ({
      ok: true,
      executed: false,
      provisioning: { status: 'created' },
    }));
    const result = await upInfraEnvironmentAsync(request, harness.dependencies);
    expect(result.ok).toBe(false);
  });

  it('refuses unsupported providers without falling back', async () => {
    const harness = createHarness(created);
    const other = {
      main: {
        ...dataSources.main,
        adapter: { id: 'other', kind: 'database', packageName: 'other-db' },
      },
    } as unknown as DataSourceRegistry;
    const result = await upInfraEnvironmentAsync(
      { ...request, dataSources: other },
      harness.dependencies,
    );
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-collection-provider-unsupported' }],
    });
    expect(harness.calls.some((call) => call.startsWith('db.'))).toBe(false);
    expect(harness.calls).not.toContain('workers.ensure');
  });

  it('refuses an environment whose Worker declares no DATABASE_URL secret', async () => {
    const harness = createHarness(created);
    const { secrets: _secrets, ...runtime } = desired.deployment.runtime;
    const result = await upInfraEnvironmentAsync(
      {
        ...request,
        manifest: {
          ...manifest,
          environments: { production: { ...desired, deployment: { runtime } } },
        },
      },
      harness.dependencies,
    );
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-collection-credential-missing' }],
    });
    expect(harness.calls).not.toContain('workers.ensure');
  });

  it('refuses collections on more than one data source', async () => {
    const harness = createHarness(created);
    const twin = { ...dataSources.main, id: 'second' };
    const result = await upInfraEnvironmentAsync(
      {
        ...request,
        dataSources: { main: dataSources.main, second: twin } as unknown as DataSourceRegistry,
      },
      harness.dependencies,
    );
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-collection-data-source-ambiguous' }],
    });
    expect(harness.calls.some((call) => call.startsWith('db.'))).toBe(false);
    expect(harness.calls).not.toContain('workers.ensure');
  });

  it('refuses collections without a Neon database on the environment', async () => {
    const harness = createHarness(created);
    const { database: _database, ...withoutDatabase } = desired;
    const result = await upInfraEnvironmentAsync(
      {
        ...request,
        manifest: { ...manifest, environments: { production: withoutDatabase } },
      },
      harness.dependencies,
    );
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'infra-collection-database-unsupported' }],
    });
    expect(harness.calls).not.toContain('workers.ensure');
  });

  it('does not load the provisioning package without declared collections', async () => {
    const harness = createHarness(created);
    const result = await upInfraEnvironmentAsync(
      { ...request, dataSources: undefined },
      harness.dependencies,
    );
    expect(result.ok).toBe(true);
    expect(harness.loaded).not.toContain('@ankhorage/db-postgres');
  });
});

describe('project lifecycle boundary', () => {
  it('forwards declared data sources to the up operation', async () => {
    const seen: unknown[] = [];
    const lifecycle = createProjectInfraLifecycle({
      services: {
        readState: () => Promise.resolve(null),
        writeState: () => Promise.resolve(),
        writeEnvironmentOutputs: () => Promise.resolve(),
        operations: {
          up: (operation: InfraOperationRequest) => {
            seen.push(operation.dataSources);
            return Promise.resolve({ ok: false, diagnostics: [] });
          },
        } as unknown as InfraLifecycleOperations,
      },
    });
    await lifecycle.upAsync({
      projectId: 'zefix',
      projectPath: '/tmp/zefix',
      manifest,
      environment: 'production',
      dataSources,
    });
    expect(seen).toEqual([dataSources]);
  });
});

function created(): DbAdminResult {
  return { ok: true, executed: true, provisioning: { status: 'created' } };
}

function owner(
  adapter: InfraResourceIdentity['adapter'],
  resourceId: string,
): InfraResourceIdentity {
  return { projectId: 'zefix', environment: 'production', adapter, resourceId };
}

function ok<T>(value: T): Promise<InfraResult<T>> {
  return Promise.resolve({ ok: true, value, diagnostics: [] });
}

function createHarness(respond: (input: DbCollectionDefinition) => DbAdminResult) {
  const calls: string[] = [];
  const loaded: string[] = [];
  const connectionStrings: string[] = [];
  const resolved: string[] = [];
  const dependencies: InfraOrchestrationDependencies = {
    adapterResolver: {
      loadAsync(packageName) {
        loaded.push(packageName);
        if (packageName === '@ankhorage/db-postgres') {
          return Promise.resolve({
            createPostgresAdapter: (config: { connectionString: string }) => {
              connectionStrings.push(config.connectionString);
              return {
                createCollection: (input: DbCollectionDefinition) => {
                  calls.push(`db.createCollection:${input.name}`);
                  return Promise.resolve(respond(input));
                },
                close: () => {
                  calls.push('db.close');
                  return Promise.resolve();
                },
              };
            },
          });
        }
        const descriptor = Object.values(INFRA_ADAPTER_CATALOG).find(
          (entry) => entry.package === packageName,
        ) as InfraAdapterDescriptor;
        return Promise.resolve({
          infraAdapterDescriptor: descriptor,
          createInfraAdapter: () => createAdapter(descriptor, calls),
        });
      },
    },
    credentials: {
      resolveAsync: (reference) => {
        resolved.push(reference.name);
        return ok({ [reference.name]: 'postgres://resolved' });
      },
      findAsync: () => ok(null),
      persistAsync: () => ok(null),
    },
    secrets: { resolveAsync: () => ok('resolved-secret') },
  };
  return { calls, loaded, connectionStrings, resolved, dependencies };
}

function createAdapter(descriptor: InfraAdapterDescriptor, calls: string[]) {
  const isServerless = descriptor.kind === 'serverless';
  const prefix = isServerless ? 'workers' : 'neon';
  const identity = owner(isServerless ? 'workers' : 'neon', 'resource');
  const record = <T>(name: string, value: T) => {
    calls.push(`${prefix}.${name}`);
    return ok(value);
  };
  const result = {
    resources: [
      { identity, persistent: !isServerless, retention: 'retain' as const, dependsOn: [] },
    ],
    outputs: [],
  };
  return {
    descriptor,
    validateAsync: () => record('validate', null),
    planAsync: () => record('plan', []),
    desiredWorkloadsAsync: () => record('workloads', []),
    reconcileAsync: () => record('reconcile', result),
    ensureAsync: () => record('ensure', result),
    statusAsync: () => record('status', []),
    destroyAsync: () => record('destroy', { resources: [], outputs: [] }),
  };
}
