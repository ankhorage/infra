import {
  type InfraDiagnostic,
  type InfraEnvironmentSpec,
  type InfraResult,
  type InfraServerlessAdapter,
  type InfraServiceAdapter,
  validateInfraAdapterSelection,
} from '@ankhorage/contracts/infra';

import type { ResolvedServerlessInfraAdapters } from '../../../../types/infraOrchestration.js';
import type { InfraAdapterPackageResolver } from '../ports/outbound/infraAdapterPackage.js';

import {
  getSelectedCatalogEntries,
  instanceDiagnostic,
  instantiateModules,
  isServerlessAdapter,
  isServiceAdapter,
  loadModuleAsync,
  orderServiceAdapters,
} from './infraAdapterModules.js';

/*** Resolve the selected serverless provider and its service adapters through public package boundaries. */
export async function resolveInfraServerlessAdaptersAsync(
  environment: InfraEnvironmentSpec,
  resolver: InfraAdapterPackageResolver,
): Promise<InfraResult<ResolvedServerlessInfraAdapters>> {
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
  const serverless = instantiated.value.find(isServerlessAdapter);
  const services = instantiated.value.filter(isServiceAdapter);
  const expectedServices = selection.value.filter(({ kind }) => kind === 'service').length;
  const diagnostics = validateInstances(serverless, services, expectedServices);
  return diagnostics.length > 0 || serverless === undefined
    ? { ok: false, diagnostics }
    : {
        ok: true,
        value: { serverless, services: orderServiceAdapters(services) },
        diagnostics: [],
      };
}

/*** Ensure factories returned exactly the selected serverless adapter and every service. */
function validateInstances(
  serverless: InfraServerlessAdapter | undefined,
  services: readonly InfraServiceAdapter[],
  expectedServices: number,
): readonly InfraDiagnostic[] {
  return [
    ...(serverless === undefined
      ? [instanceDiagnostic('serverless', 'Selected serverless adapter factory is invalid.')]
      : []),
    ...(services.length === expectedServices
      ? []
      : [instanceDiagnostic('service', 'A selected service adapter factory is invalid.')]),
  ];
}
