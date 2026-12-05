import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, test } from 'bun:test';

import { materializeStarterInfrastructureAsync, planStarterInfrastructure } from './index.js';

const temporaryDirectories = new Set<string>();

afterEach(async () => {
  await Promise.all(
    [...temporaryDirectories].map((directory) => rm(directory, { force: true, recursive: true })),
  );
  temporaryDirectories.clear();
});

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

  test('materializes one canonical standalone manifest and exact published provider identities', async () => {
    const targetDirectory = await temporaryDirectory();
    const requestedPackages: string[] = [];

    const result = await materializeStarterInfrastructureAsync({
      targetDirectory,
      environment: {
        deployment: {
          compute: { provider: 'local' },
          runtime: { provider: 'minikube' },
        },
        database: { provider: 'supabase' },
      },
      resolvePackageVersionAsync(packageName) {
        requestedPackages.push(packageName);
        return Promise.resolve('1.2.3');
      },
    });

    expect(requestedPackages).toEqual([
      '@ankhorage/infra-local',
      '@ankhorage/infra-minikube',
      '@ankhorage/infra-supabase',
    ]);
    expect(result).toEqual({
      files: ['ankh.infra.json'],
      packageDependencies: [
        { name: '@ankhorage/infra-local', version: '1.2.3' },
        { name: '@ankhorage/infra-minikube', version: '1.2.3' },
        { name: '@ankhorage/infra-supabase', version: '1.2.3' },
      ],
    });
    expect(JSON.parse(await readFile(join(targetDirectory, 'ankh.infra.json'), 'utf8'))).toEqual({
      environments: {
        local: {
          deployment: {
            compute: { provider: 'local' },
            runtime: { provider: 'minikube' },
          },
          database: { provider: 'supabase' },
        },
      },
      modules: {},
    });
  });

  test('leaves None without files, package resolution, or infrastructure dependencies', async () => {
    const targetDirectory = await temporaryDirectory();
    const result = await materializeStarterInfrastructureAsync({
      targetDirectory,
      resolvePackageVersionAsync() {
        return Promise.reject(new Error('None must not resolve provider packages.'));
      },
    });

    expect(result).toEqual({ files: [], packageDependencies: [] });
  });

  test('rejects incomplete input before resolving packages or writing configuration', async () => {
    const targetDirectory = await temporaryDirectory();
    const error = await captureError(
      materializeStarterInfrastructureAsync({
        targetDirectory,
        environment: { deployment: {} },
        resolvePackageVersionAsync() {
          return Promise.reject(
            new Error('Incomplete configuration must not resolve provider packages.'),
          );
        },
      }),
    );
    expect(error).toContain('Provide environment.deployment.compute');
  });

  test('rejects raw credential fields instead of persisting them in standalone configuration', async () => {
    const targetDirectory = await temporaryDirectory();
    const error = await captureError(
      materializeStarterInfrastructureAsync({
        targetDirectory,
        environment: {
          deployment: {
            runtime: {
              provider: 'workers',
              credentials: {
                source: 'control-plane',
                name: 'CLOUDFLARE_TOKEN',
                value: 'raw-secret',
              },
              compatibilityDate: '2026-01-01',
              assets: { directory: 'dist' },
              apiRoutes: [],
            },
          },
        },
        resolvePackageVersionAsync() {
          return Promise.reject(new Error('Raw credentials must not resolve provider packages.'));
        },
      }),
    );

    expect(error).toContain('canonical infrastructure configuration');
    expect(await fileExists(join(targetDirectory, 'ankh.infra.json'))).toBe(false);
  });
});

async function temporaryDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), 'infra-starter-'));
  temporaryDirectories.add(directory);
  return directory;
}

async function captureError(operation: Promise<unknown>): Promise<string> {
  try {
    await operation;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error('Expected operation to reject.');
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await readFile(filePath);
    return true;
  } catch {
    return false;
  }
}
