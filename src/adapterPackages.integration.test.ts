import { expect, test } from 'bun:test';

import type { InfraEnvironmentSpec } from '@ankhorage/contracts/infra';

import { createNodeInfraAdapterPackageResolver } from './features/environment-lifecycle/adapters/outbound/createNodeInfraAdapterPackageResolver.js';
import { resolveInfraAdaptersAsync } from './features/environment-lifecycle/application/use-cases/resolveInfraAdaptersAsync.js';

test('loads every published package in the required provider composition matrix', async () => {
  const environments = [
    environment('local', 'minikube'),
    environment('local', 'k3s'),
    environment('local', 'docker-compose'),
    ec2S3(),
    hydradb(),
    production(false),
    production(true),
  ];
  const resolved = await Promise.all(
    environments.map((desired) =>
      resolveInfraAdaptersAsync(desired, createNodeInfraAdapterPackageResolver()),
    ),
  );
  expect(resolved.every(({ ok }) => ok)).toBe(true);
  expect(
    new Set(
      resolved.flatMap((result) =>
        result.ok
          ? [
              result.value.compute.descriptor.id,
              result.value.runtime.descriptor.id,
              ...result.value.services.map(({ descriptor }) => descriptor.id),
            ]
          : [],
      ),
    ),
  ).toEqual(
    new Set([
      'local',
      'hetzner',
      'ec2',
      'minikube',
      'k3s',
      'docker-compose',
      'supabase',
      'cerbos',
      'r2',
      's3',
      'supabase-vault',
      'hydradb',
    ]),
  );
  const packagesById = Object.fromEntries(
    resolved
      .flatMap((result) =>
        result.ok
          ? [
              result.value.compute.descriptor,
              result.value.runtime.descriptor,
              ...result.value.services.map(({ descriptor }) => descriptor),
            ]
          : [],
      )
      .map(({ id, package: packageName }) => [id, packageName]),
  );
  expect(packagesById).toMatchObject({
    ec2: '@ankhorage/infra-ec2',
    s3: '@ankhorage/infra-s3',
    'supabase-vault': '@ankhorage/infra-supabase-vault',
    cerbos: '@ankhorage/infra-cerbos',
    hydradb: '@ankhorage/infra-hydradb',
  });
});

function environment(
  compute: 'local',
  runtime: 'docker-compose' | 'k3s' | 'minikube',
): InfraEnvironmentSpec {
  if (runtime === 'minikube') {
    return {
      deployment: { compute: { provider: compute }, runtime: { provider: runtime } },
      database: { provider: 'supabase' },
    };
  }
  return {
    deployment: { compute: { provider: compute }, runtime: { provider: runtime } },
    database: { provider: 'supabase' },
  };
}

function hydradb(): InfraEnvironmentSpec {
  return {
    deployment: { compute: { provider: 'local' }, runtime: { provider: 'docker-compose' } },
    graphDatabase: {
      provider: 'hydradb',
      endpoint: 'https://hydradb.internal.example',
      credentials: {
        environment: 'local',
        key: 'credentials',
        projectId: 'acquisition',
        ref: 'graph/hydradb',
        source: 'secret-store',
      },
      cypherEngine: 'datafusion',
      mutationAtomicity: 'statement',
    },
  };
}

function ec2S3(): InfraEnvironmentSpec {
  return {
    deployment: {
      compute: {
        provider: 'ec2',
        region: 'eu-central-1',
        instanceType: 't3.small',
        ami: 'ami-0123456789abcdef0',
        architecture: 'x86_64',
        vpcId: 'vpc-0123456789abcdef0',
        subnetId: 'subnet-0123456789abcdef0',
        securityGroupIds: ['sg-0123456789abcdef0'],
        ssh: {
          keyName: 'fixture',
          credentials: { name: 'AWS_EC2_SSH', source: 'control-plane' },
          hostKeyFingerprint: 'SHA256:fixture',
          authorizedCidrs: ['203.0.113.0/24'],
        },
      },
      runtime: { provider: 'docker-compose' },
    },
    objectStorage: {
      provider: 's3',
      bucket: 'fixture-media',
      region: 'eu-central-1',
      credentials: { name: 'AWS_S3', source: 'control-plane' },
    },
  };
}

function production(withOptionalServices: boolean): InfraEnvironmentSpec {
  return {
    deployment: {
      compute: { location: 'nbg1', provider: 'hetzner' },
      runtime: { provider: 'k3s', topology: { agents: 0, servers: 1 } },
    },
    database: { provider: 'supabase' },
    ...(withOptionalServices
      ? {
          objectStorage: { provider: 'r2' as const, buckets: ['media'] },
          authz: { provider: 'cerbos' as const, kind: 'ABAC' as const },
          secretStore: { provider: 'supabase-vault' as const },
        }
      : {}),
  };
}
