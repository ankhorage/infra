import type {
  InfraDiagnostic,
  InfraExecutionContext,
  InfraOutput,
  InfraOwnedResource,
  InfraResult,
  InfraServiceAdapter,
} from '@ankhorage/contracts/infra';

import type {
  InfraOrchestrationDependencies,
  InfraUpOperationResult,
  InfraUpRequest,
} from '../../../../types/infraOrchestration.js';
import {
  resolveInfraComputeEnvironment,
  selectsServerlessInfraEnvironment,
} from '../../domain/resolveInfraEnvironmentKind.js';
import { appendInfraAdapterResult } from '../../utils/appendInfraAdapterResult.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { mergeInfraOutputs } from '../../utils/mergeInfraOutputs.js';

import { prepareInfraComputeAsync } from './prepareInfraComputeAsync.js';
import { prepareInfraServicesAsync } from './prepareInfraServicesAsync.js';
import { provisionInfraCollectionsAsync } from './provisionInfraCollectionsAsync.js';
import { upInfraServerlessAsync } from './upInfraServerlessAsync.js';
import { upInfraServicesAsync } from './upInfraServicesAsync.js';

/***
 * Validate and reconcile compute, service preparation, workloads, runtime and services in order,
 * then verify declared collections. A failed verification still returns the reconciled state so
 * its ownership can be recorded.
 */
export async function upInfraEnvironmentAsync(
  request: InfraUpRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraUpOperationResult> {
  if (request.servicesOnly === true) return upInfraServicesAsync(request, dependencies);
  if (
    selectsServerlessInfraEnvironment({
      manifest: request.manifest,
      environment: request.environment,
      operation: 'up',
    })
  )
    return upInfraServerlessAsync(request, dependencies);
  const environment = resolveInfraComputeEnvironment({
    manifest: request.manifest,
    environment: request.environment,
    operation: 'up',
  });
  if (!environment.ok) return environment;
  const prepared = await prepareInfraComputeAsync(request, environment, dependencies);
  if (!prepared.ok) return prepared;
  const diagnostics: InfraDiagnostic[] = [...prepared.diagnostics];
  const { adapters, context, allWorkloads } = prepared.value;
  const compute = await adapters.compute.ensureAsync(
    context,
    environment.value.desired.deployment.compute,
  );
  if (!compute.ok) return appendInfraFailure(diagnostics, compute);
  diagnostics.push(...compute.diagnostics);
  const preparation = await prepareInfraServicesAsync(context, adapters.services);
  if (!preparation.ok) return appendInfraFailure(diagnostics, preparation);
  diagnostics.push(...preparation.diagnostics);
  const runtimeDesired = {
    selection: environment.value.desired.deployment.runtime,
    targets: compute.value.targets,
    workloads: allWorkloads,
    availableOutputs: mergeInfraOutputs(request.previous?.outputs ?? [], compute.value.outputs),
  };
  const runtimeValidation = await adapters.runtime.validateAsync(context, runtimeDesired);
  if (!runtimeValidation.ok) return appendInfraFailure(diagnostics, runtimeValidation);
  diagnostics.push(...runtimeValidation.diagnostics);
  const runtime = await adapters.runtime.ensureAsync(context, runtimeDesired);
  if (!runtime.ok) return appendInfraFailure(diagnostics, runtime);
  diagnostics.push(...runtime.diagnostics);
  const services = await reconcileServicesAsync(context, adapters.services, [
    ...compute.value.outputs,
    ...runtime.value.outputs,
  ]);
  if (!services.ok) return appendInfraFailure(diagnostics, services);
  diagnostics.push(...services.diagnostics);
  const resources = [
    ...compute.value.resources,
    ...runtime.value.resources,
    ...services.value.resources,
  ];
  const outputs = mergeInfraOutputs(
    compute.value.outputs,
    runtime.value.outputs,
    services.value.outputs,
  );
  const ledger = createInfraLedger({
    projectId: request.projectId,
    environment: environment.value.id,
    targets: compute.value.targets,
    resources,
    outputs,
    previous: request.previous,
  });
  const value = {
    environment: environment.value.id,
    targets: compute.value.targets,
    resources,
    outputs,
    ledger,
  };
  const collections = await provisionInfraCollectionsAsync(
    request.dataSources,
    context,
    dependencies.adapterResolver,
  );
  if (!collections.ok) {
    return {
      ok: false,
      diagnostics: [...diagnostics, ...collections.diagnostics],
      partial: value,
    };
  }
  return { ok: true, value, diagnostics: [...diagnostics, ...collections.diagnostics] };
}

/*** Reconcile service-owned external state after its runtime workloads expose outputs. */
async function reconcileServicesAsync(
  context: InfraExecutionContext,
  services: readonly InfraServiceAdapter[],
  runtimeOutputs: readonly InfraOutput[],
): Promise<
  InfraResult<{
    readonly outputs: readonly InfraOutput[];
    readonly resources: readonly InfraOwnedResource[];
  }>
> {
  const resources: InfraOwnedResource[] = [];
  const outputs: InfraOutput[] = [];
  const diagnostics: InfraDiagnostic[] = [];
  for (const service of services) {
    const result = await service.reconcileAsync(context, runtimeOutputs);
    if (!result.ok) return appendInfraFailure(diagnostics, result);
    appendInfraAdapterResult(result, resources, outputs, diagnostics);
  }
  return { ok: true, value: { resources, outputs }, diagnostics };
}
