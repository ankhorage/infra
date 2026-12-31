import {
  type InfraAdapterDescriptor,
  type InfraComputeAdapter,
  type InfraDiagnostic,
  type InfraEnvironmentSpec,
  type InfraResult,
  type InfraRuntimeAdapter,
  type InfraServiceAdapter,
} from '@ankhorage/contracts/infra';

import type { ResolvedInfraAdapters } from '../../../../types/infraOrchestration.js';
import type { InfraAdapterPackageResolver } from '../ports/outbound/infraAdapterPackage.js';

import {
  instanceDiagnostic,
  isComputeAdapter,
  isRuntimeAdapter,
  isServiceAdapter,
  orderServiceAdapters,
} from './infraAdapterModules.js';
import { loadSelectedInfraAdaptersAsync } from './loadSelectedInfraAdaptersAsync.js';

/*** Resolve exactly the selected provider packages and validate their public adapter boundaries. */
export async function resolveInfraAdaptersAsync(
  environment: InfraEnvironmentSpec,
  resolver: InfraAdapterPackageResolver,
): Promise<InfraResult<ResolvedInfraAdapters>> {
  const loaded = await loadSelectedInfraAdaptersAsync(environment, resolver);
  if (!loaded.ok) return loaded;
  const { instances } = loaded.value;
  const compute = instances.find(isComputeAdapter);
  const runtime = instances.find(isRuntimeAdapter);
  const services = instances.filter(isServiceAdapter);
  const diagnostics = validateInstances(compute, runtime, services, loaded.value.descriptors);
  return diagnostics.length > 0 || compute === undefined || runtime === undefined
    ? { ok: false, diagnostics }
    : {
        ok: true,
        value: { compute, runtime, services: orderServiceAdapters(services) },
        diagnostics: [],
      };
}

/*** Ensure factories returned exactly one matching compute/runtime adapter and every service. */
function validateInstances(
  compute: InfraComputeAdapter | undefined,
  runtime: InfraRuntimeAdapter | undefined,
  services: readonly InfraServiceAdapter[],
  descriptors: readonly InfraAdapterDescriptor[],
): readonly InfraDiagnostic[] {
  const expectedServices = descriptors.filter(({ kind }) => kind === 'service').length;
  const diagnostics: InfraDiagnostic[] = [];
  if (compute === undefined)
    diagnostics.push(instanceDiagnostic('compute', 'Selected compute adapter factory is invalid.'));
  if (runtime === undefined)
    diagnostics.push(instanceDiagnostic('runtime', 'Selected runtime adapter factory is invalid.'));
  if (services.length !== expectedServices)
    diagnostics.push(
      instanceDiagnostic('service', 'A selected service adapter factory is invalid.'),
    );
  return diagnostics;
}
