import { describe, expect, test } from 'bun:test';

import { planStarterInfrastructure } from './index.js';

describe('planStarterInfrastructure', () => {
  test('defaults to None while keeping catalog choices independent of installed infrastructure', () => {
    const plan = planStarterInfrastructure();

    expect(plan).toMatchObject({
      mode: 'none',
      packageDependencies: [],
      diagnostics: [],
    });
    expect(
      plan.providerGroups.some(
        ({ capability, providers }) =>
          capability === 'compute' &&
          providers.some(
            ({ id, packageName, configVersion, packageAvailability }) =>
              id === 'local' &&
              packageName === '@ankhorage/infra-local' &&
              configVersion === 1 &&
              packageAvailability === 'unknown',
          ),
      ),
    ).toBeTrue();
  });

  test('plans valid explicit multi-capability selections without duplicate package dependencies', () => {
    const plan = planStarterInfrastructure({
      availablePackages: ['@ankhorage/infra-local'],
      environment: {
        deployment: {
          compute: { provider: 'local' },
          runtime: { provider: 'minikube' },
        },
        database: { provider: 'supabase' },
        auth: { provider: 'supabase' },
      },
    });

    expect(plan.mode).toBe('configured');
    expect(plan.configuration).toEqual({
      deployment: {
        compute: { provider: 'local' },
        runtime: { provider: 'minikube' },
      },
      database: { provider: 'supabase' },
      auth: { provider: 'supabase' },
    });
    expect(plan.packageDependencies).toEqual([
      '@ankhorage/infra-local',
      '@ankhorage/infra-minikube',
      '@ankhorage/infra-supabase',
    ]);
    expect(plan.runtimeCompatibility).toEqual({
      runtime: 'minikube',
      compatibleComputeProviders: ['local'],
      selectedComputeProvider: 'local',
      compatible: true,
    });
    expect(
      plan.providerGroups
        .find(({ capability }) => capability === 'compute')
        ?.providers.find(({ id }) => id === 'local')?.packageAvailability,
    ).toBe('available');
    expect(plan.diagnostics).toEqual([]);
  });

  test('reports omitted and invalid provider inputs without inventing required configuration', () => {
    const missingDeployment = planStarterInfrastructure({ environment: {} });
    const incompleteHetzner = planStarterInfrastructure({
      environment: {
        deployment: {
          compute: { provider: 'hetzner' },
          runtime: { provider: 'k3s' },
        },
      },
    });

    expect(missingDeployment).toMatchObject({
      mode: 'incomplete',
      packageDependencies: [],
      diagnostics: [
        expect.objectContaining({
          code: 'missing-required-input',
          path: 'environment.deployment',
        }),
      ],
    });
    expect(missingDeployment.configuration).toBeUndefined();
    expect(incompleteHetzner.mode).toBe('incomplete');
    expect(incompleteHetzner.packageDependencies).toEqual([
      '@ankhorage/infra-hetzner',
      '@ankhorage/infra-k3s',
    ]);
    expect(incompleteHetzner.runtimeCompatibility?.compatible).toBeTrue();
    expect(incompleteHetzner.diagnostics[0]?.code).toBe('invalid-infrastructure-configuration');
    expect(incompleteHetzner.configuration).toBeUndefined();
  });

  test('rejects compute/runtime pairs outside the canonical compatibility catalog', () => {
    const plan = planStarterInfrastructure({
      environment: {
        deployment: {
          compute: { provider: 'hetzner', location: 'nbg1' },
          runtime: { provider: 'minikube' },
        },
      },
    });

    expect(plan.mode).toBe('incomplete');
    expect(plan.runtimeCompatibility).toEqual({
      runtime: 'minikube',
      compatibleComputeProviders: ['local'],
      selectedComputeProvider: 'hetzner',
      compatible: false,
    });
    expect(plan.diagnostics[0]?.code).toBe('invalid-infrastructure-configuration');
    expect(plan.configuration).toBeUndefined();
  });
});
