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
import { resolveInfraWorkloadApiComposition } from '../../domain/resolveInfraWorkloadApiComposition.js';
import { validateInfraWorkloadGraph } from '../../domain/validateInfraWorkloadGraph.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraExecutionContext } from '../../utils/createInfraExecutionContext.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { mergeInfraOutputs } from '../../utils/mergeInfraOutputs.js';

import { collectInfraWorkloadsAsync } from './collectInfraWorkloadsAsync.js';
import { prepareInfraServicesAsync } from './prepareInfraServicesAsync.js';
import { provisionInfraCollectionsAsync } from './provisionInfraCollectionsAsync.js';
import { resolveInfraAdaptersAsync } from './resolveInfraAdaptersAsync.js';
import { upInfraServerlessAsync } from './upInfraServerlessAsync.js';
import { upInfraServicesAsync } from './upInfraServicesAsync.js';
import { validateInfraAdaptersAsync } from './validateInfraAdaptersAsync.js';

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
  const diagnostics: InfraDiagnostic[] = [...environment.diagnostics];
  const adapters = await resolveInfraAdaptersAsync(
    environment.value.desired,
    dependencies.adapterResolver,
  );
  if (!adapters.ok) return appendInfraFailure(diagnostics, adapters);
  diagnostics.push(...adapters.diagnostics);
  const context = createInfraExecutionContext(request, environment.value, dependencies);
  const validation = await validateInfraAdaptersAsync(
    context,
    adapters.value,
    environment.value.desired.deployment.compute,
  );
  if (!validation.ok) return appendInfraFailure(diagnostics, validation);
  diagnostics.push(...validation.diagnostics);
  const workloads = await collectInfraWorkloadsAsync(context, adapters.value.services);
  if (!workloads.ok) return appendInfraFailure(diagnostics, workloads);
  diagnostics.push(...workloads.diagnostics);
  const allWorkloads = [
    ...Object.values(environment.value.desired.workloads ?? {}),
    ...workloads.value,
  ];
  const workloadGraph = validateInfraWorkloadGraph(allWorkloads);
  if (!workloadGraph.ok) return appendInfraFailure(diagnostics, workloadGraph);
  const apiComposition = resolveInfraWorkloadApiComposition(
    environment.value.manifest,
    allWorkloads,
  );
  if (!apiComposition.ok) return appendInfraFailure(diagnostics, apiComposition);
  const compute = await adapters.value.compute.ensureAsync(
    context,
    environment.value.desired.deployment.compute,
  );
  if (!compute.ok) return appendInfraFailure(diagnostics, compute);
  diagnostics.push(...compute.diagnostics);
  const preparation = await prepareInfraServicesAsync(context, adapters.value.services);
  if (!preparation.ok) return appendInfraFailure(diagnostics, preparation);
  diagnostics.push(...preparation.diagnostics);
  const runtimeDesired = {
    selection: environment.value.desired.deployment.runtime,
    targets: compute.value.targets,
    workloads: allWorkloads,
    availableOutputs: mergeInfraOutputs(request.previous?.outputs ?? [], compute.value.outputs),
  };
  const runtimeValidation = await adapters.value.runtime.validateAsync(context, runtimeDesired);
  if (!runtimeValidation.ok) return appendInfraFailure(diagnostics, runtimeValidation);
  diagnostics.push(...runtimeValidation.diagnostics);
  const runtime = await adapters.value.runtime.ensureAsync(context, runtimeDesired);
  if (!runtime.ok) return appendInfraFailure(diagnostics, runtime);
  diagnostics.push(...runtime.diagnostics);
  const services = await reconcileServicesAsync(context, adapters.value.services, [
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
    resources.push(...result.value.resources);
    outputs.push(...result.value.outputs);
    diagnostics.push(...result.diagnostics);
  }
  return { ok: true, value: { resources, outputs }, diagnostics };
}
