import {
  type InfraDiagnostic,
  type InfraEnvironmentSpec,
  type InfraResult,
  type InfraServerlessAdapter,
  type InfraServiceAdapter,
} from '@ankhorage/contracts/infra';

import type { ResolvedServerlessInfraAdapters } from '../../../../types/infraOrchestration.js';
import type { InfraAdapterPackageResolver } from '../ports/outbound/infraAdapterPackage.js';

import {
  instanceDiagnostic,
  isServerlessAdapter,
  isServiceAdapter,
  orderServiceAdapters,
} from './infraAdapterModules.js';
import { loadSelectedInfraAdaptersAsync } from './loadSelectedInfraAdaptersAsync.js';

/*** Resolve the selected serverless provider and its service adapters through public package boundaries. */
export async function resolveInfraServerlessAdaptersAsync(
  environment: InfraEnvironmentSpec,
  resolver: InfraAdapterPackageResolver,
): Promise<InfraResult<ResolvedServerlessInfraAdapters>> {
  const loaded = await loadSelectedInfraAdaptersAsync(environment, resolver);
  if (!loaded.ok) return loaded;
  const serverless = loaded.value.instances.find(isServerlessAdapter);
  const services = loaded.value.instances.filter(isServiceAdapter);
  const expectedServices = loaded.value.descriptors.filter(({ kind }) => kind === 'service').length;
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
