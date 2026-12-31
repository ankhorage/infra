import {
  type InfraAdapterDescriptor,
  type InfraEnvironmentSpec,
  type InfraResult,
  validateInfraAdapterSelection,
} from '@ankhorage/contracts/infra';

import type { InfraAdapterPackageResolver } from '../ports/outbound/infraAdapterPackage.js';

import {
  getSelectedCatalogEntries,
  instantiateModules,
  loadModuleAsync,
} from './infraAdapterModules.js';

/*** Load and validate selected adapter packages before choosing their concrete capabilities. */
export async function loadSelectedInfraAdaptersAsync(
  environment: InfraEnvironmentSpec,
  resolver: InfraAdapterPackageResolver,
): Promise<
  InfraResult<{
    descriptors: readonly InfraAdapterDescriptor[];
    instances: readonly unknown[];
  }>
> {
  const entries = getSelectedCatalogEntries(environment);
  const modules = await Promise.all(
    entries.map(async (entry) => loadModuleAsync(entry.package, resolver)),
  );
  const loadingDiagnostics = modules.flatMap((result) => result.diagnostics);
  if (loadingDiagnostics.length > 0) return { ok: false, diagnostics: loadingDiagnostics };
  const loaded = modules.flatMap((result) => (result.ok ? [result.value] : []));
  const selection = validateInfraAdapterSelection(
    environment,
    loaded.map(({ infraAdapterDescriptor }) => infraAdapterDescriptor),
  );
  if (!selection.ok) return selection;
  const instantiated = instantiateModules(loaded);
  if (!instantiated.ok) return instantiated;
  return {
    ok: true,
    value: { instances: instantiated.value, descriptors: selection.value },
    diagnostics: [],
  };
}
