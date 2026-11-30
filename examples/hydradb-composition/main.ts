import type { InfraEnvironmentSpec } from '@ankhorage/contracts/infra';
import { createNodeInfraAdapterPackageResolver, resolveInfraAdaptersAsync } from '@ankhorage/infra';

const environment = {
  deployment: { compute: { provider: 'local' }, runtime: { provider: 'docker-compose' } },
  graphDatabase: {
    provider: 'hydradb',
    endpoint: 'https://hydradb.internal.example',
    credentials: {
      source: 'secret-store',
      projectId: 'acquisition',
      environment: 'local',
      ref: 'graph/hydradb',
      key: 'credentials',
    },
    cypherEngine: 'datafusion',
    mutationAtomicity: 'statement',
  },
} as const satisfies InfraEnvironmentSpec;

const result = await resolveInfraAdaptersAsync(
  environment,
  createNodeInfraAdapterPackageResolver(),
);

if (!result.ok) throw new Error(result.diagnostics.map(({ message }) => message).join('\n'));

console.log(result.value.services.map(({ descriptor }) => descriptor.package));
