import {
  INFRA_ADAPTER_CATALOG,
  INFRA_RUNTIME_COMPATIBILITY,
  type InfraAdapterId,
  type InfraCapability,
  type InfraRuntimeProviderId,
  isInfraEnvironmentSpec,
} from '@ankhorage/contracts/infra';
import { isRecord } from '@ankhorage/utility/object';

import type {
  StarterInfrastructureDiagnostic,
  StarterInfrastructureInput,
  StarterInfrastructurePlan,
  StarterPackageAvailability,
  StarterProviderCapabilityGroup,
  StarterProviderChoice,
  StarterRuntimeCompatibility,
} from '../../../types/starterInfrastructure.js';

/*** Plan catalog-backed starter infrastructure without loading adapters or inferring provider values. */
export function planStarterInfrastructure(
  input: StarterInfrastructureInput = {},
): StarterInfrastructurePlan {
  const providerGroups = createProviderGroups(input.availablePackages);
  if (input.environment === undefined)
    return {
      mode: 'none',
      providerGroups,
      packageDependencies: [],
      diagnostics: [],
    };

  const selectedProviders = collectSelectedProviders(input.environment);
  const diagnostics = [
    ...findMissingRequiredInputs(input.environment),
    ...findUnknownProviders(selectedProviders),
  ];
  const runtimeCompatibility = resolveRuntimeCompatibility(input.environment);
  const configuration = isInfraEnvironmentSpec(input.environment) ? input.environment : undefined;
  const invalidConfiguration = configuration === undefined && diagnostics.length === 0;
  const finalDiagnostics = invalidConfiguration
    ? [
        ...diagnostics,
        {
          code: 'invalid-infrastructure-configuration' as const,
          path: 'environment',
          message:
            'The supplied provider inputs do not satisfy the canonical infrastructure configuration. Required values were not inferred.',
        },
      ]
    : diagnostics;

  return {
    mode: configuration === undefined ? 'incomplete' : 'configured',
    providerGroups,
    packageDependencies: resolvePackageDependencies(selectedProviders),
    ...(runtimeCompatibility === undefined ? {} : { runtimeCompatibility }),
    ...(configuration === undefined ? {} : { configuration }),
    diagnostics: finalDiagnostics,
  };
}

/*** Group each canonical provider under every capability it owns for interactive selection. */
function createProviderGroups(
  availablePackages: readonly string[] | undefined,
): readonly StarterProviderCapabilityGroup[] {
  const groups = new Map<InfraCapability, StarterProviderChoice[]>();
  for (const provider of Object.values(INFRA_ADAPTER_CATALOG)) {
    const choice = createProviderChoice(provider, availablePackages);
    for (const capability of provider.capabilities) {
      const choices = groups.get(capability) ?? [];
      choices.push(choice);
      groups.set(capability, choices);
    }
  }
  return [...groups.entries()].map(([capability, providers]) => ({ capability, providers }));
}

/*** Preserve the released catalog descriptor while reporting only caller-known package availability. */
function createProviderChoice(
  provider: CatalogProvider,
  availablePackages: readonly string[] | undefined,
): StarterProviderChoice {
  return {
    id: provider.id,
    packageName: provider.package,
    kind: provider.kind,
    configVersion: provider.configVersion,
    capabilities: provider.capabilities,
    dependencies: provider.dependencies,
    packageAvailability: resolvePackageAvailability(provider.package, availablePackages),
  };
}

/*** Do not assume a project package inventory when an interactive starter has not supplied one. */
function resolvePackageAvailability(
  packageName: string,
  availablePackages: readonly string[] | undefined,
): StarterPackageAvailability {
  if (availablePackages === undefined) return 'unknown';
  return availablePackages.includes(packageName) ? 'available' : 'unavailable';
}

/*** Find canonical provider IDs from explicit provider selections without loading provider packages. */
function collectSelectedProviders(
  value: unknown,
  path = 'environment',
): readonly SelectedProvider[] {
  if (Array.isArray(value))
    return value.flatMap((entry, index) => collectSelectedProviders(entry, `${path}[${index}]`));
  if (!isRecord(value)) return [];
  const current = typeof value.provider === 'string' ? [{ id: value.provider, path }] : [];
  return [
    ...current,
    ...Object.entries(value).flatMap(([key, entry]) =>
      key === 'provider' ? [] : collectSelectedProviders(entry, `${path}.${key}`),
    ),
  ];
}

/*** Surface missing deployment selections before the canonical validator rejects an incomplete environment. */
function findMissingRequiredInputs(value: unknown): readonly StarterInfrastructureDiagnostic[] {
  if (!isRecord(value)) return [missingInput('environment')];
  if (!isRecord(value.deployment)) return [missingInput('environment.deployment')];
  const runtime = isRecord(value.deployment.runtime) ? value.deployment.runtime : undefined;
  if (runtime?.provider === 'workers') return [];
  return [
    ...(isRecord(value.deployment.compute) ? [] : [missingInput('environment.deployment.compute')]),
    ...(runtime === undefined ? [missingInput('environment.deployment.runtime')] : []),
  ];
}

/*** Create a diagnostic that makes omitted user input explicit instead of supplying a provider default. */
function missingInput(path: string): StarterInfrastructureDiagnostic {
  return {
    code: 'missing-required-input',
    path,
    message: `Provide ${path}; no infrastructure value is inferred by the starter planner.`,
  };
}

/*** Reject provider IDs that are not published by the released Contracts catalog. */
function findUnknownProviders(
  providers: readonly SelectedProvider[],
): readonly StarterInfrastructureDiagnostic[] {
  return providers.flatMap(({ id, path }) =>
    isCatalogProvider(id)
      ? []
      : [
          {
            code: 'unknown-provider' as const,
            path,
            message: `Provider ${id} is not present in the canonical infrastructure catalog.`,
          },
        ],
  );
}

/*** Resolve each selected catalog package once, even when a provider owns multiple capabilities. */
function resolvePackageDependencies(providers: readonly SelectedProvider[]): readonly string[] {
  return [
    ...new Set(
      providers.flatMap(({ id }) => {
        const provider = findCatalogProvider(id);
        return provider === undefined ? [] : [provider.package];
      }),
    ),
  ];
}

/*** Read compute/runtime compatibility exclusively from the released Contracts compatibility map. */
function resolveRuntimeCompatibility(value: unknown): StarterRuntimeCompatibility | undefined {
  if (!isRecord(value) || !isRecord(value.deployment) || !isRecord(value.deployment.runtime))
    return undefined;
  const runtime = value.deployment.runtime.provider;
  if (!isRuntimeProvider(runtime)) return undefined;
  const selectedComputeProvider = isRecord(value.deployment.compute)
    ? value.deployment.compute.provider
    : undefined;
  const compatibleComputeProviders = findRuntimeCompatibility(runtime);
  if (compatibleComputeProviders === undefined) return undefined;
  return {
    runtime,
    compatibleComputeProviders,
    ...(isCatalogProvider(selectedComputeProvider) ? { selectedComputeProvider } : {}),
    compatible:
      isCatalogProvider(selectedComputeProvider) &&
      compatibleComputeProviders.includes(selectedComputeProvider),
  };
}

/*** Narrow one untrusted provider ID against the released catalog keys. */
function isCatalogProvider(value: unknown): value is InfraAdapterId {
  return findCatalogProvider(value) !== undefined;
}

/*** Narrow one runtime ID against the released compatibility catalog keys. */
function isRuntimeProvider(value: unknown): value is InfraRuntimeProviderId {
  return findRuntimeCompatibility(value) !== undefined;
}

/*** Find one published provider without indexing the catalog with untrusted input. */
function findCatalogProvider(value: unknown): CatalogProvider | undefined {
  return Object.values(INFRA_ADAPTER_CATALOG).find(({ id }) => id === value);
}

/*** Find one published runtime compatibility list without indexing with untrusted input. */
function findRuntimeCompatibility(value: unknown): readonly InfraAdapterId[] | undefined {
  const entry = Object.entries(INFRA_RUNTIME_COMPATIBILITY).find(([id]) => id === value);
  return entry?.[1];
}

interface SelectedProvider {
  readonly id: string;
  readonly path: string;
}

type CatalogProvider = (typeof INFRA_ADAPTER_CATALOG)[keyof typeof INFRA_ADAPTER_CATALOG];
