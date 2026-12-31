import type {
  InfraDestroyOperationRequest,
  InfraDestroyOperationResult,
  InfraOrchestrationDependencies,
} from '../../../../types/infraOrchestration.js';
import { selectsServerlessInfraEnvironment } from '../../domain/resolveInfraEnvironmentKind.js';
import { appendInfraAdapterResult } from '../../utils/appendInfraAdapterResult.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { mergeInfraOutputs } from '../../utils/mergeInfraOutputs.js';
import { mergeInfraResources } from '../../utils/mergeInfraResources.js';
import { prepareInfraDestroyRequest } from '../../utils/prepareInfraDestroyRequest.js';

import { destroyInfraServerlessAsync } from './destroyInfraServerlessAsync.js';
import { prepareInfraOperationAsync } from './prepareInfraOperationAsync.js';

/*** Destroy exact owned resources in reverse dependency order behind explicit scope confirmation. */
export async function destroyInfraEnvironmentAsync(
  request: InfraDestroyOperationRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraDestroyOperationResult> {
  if (
    selectsServerlessInfraEnvironment({
      manifest: request.manifest,
      environment: request.environment,
      operation: 'destroy',
    })
  )
    return destroyInfraServerlessAsync(request, dependencies);
  const prepared = await prepareInfraOperationAsync(request, 'destroy', dependencies);
  if (!prepared.ok) return prepared;
  const destruction = prepareInfraDestroyRequest(
    request,
    prepared.value.environment.id,
    prepared.diagnostics,
  );
  if (!destruction.ok) return destruction;
  const { destroyRequest, diagnostics, resources, outputs } = destruction.value;
  for (const service of [...prepared.value.adapters.services].reverse()) {
    const result = await service.destroyAsync(prepared.value.context, destroyRequest);
    if (!result.ok) return appendInfraFailure(diagnostics, result);
    appendInfraAdapterResult(result, resources, outputs, diagnostics);
  }
  let runtimeRetained = false;
  if (prepared.value.runtimeDesired.targets.length > 0) {
    const runtime = await prepared.value.adapters.runtime.destroyAsync(
      prepared.value.context,
      prepared.value.runtimeDesired,
      destroyRequest,
    );
    if (!runtime.ok) return appendInfraFailure(diagnostics, runtime);
    runtimeRetained = runtime.value.resources.length > 0;
    resources.push(...runtime.value.resources);
    outputs.push(...runtime.value.outputs);
    diagnostics.push(...runtime.diagnostics);
  }
  if (runtimeRetained) {
    resources.push(...prepared.value.compute.resources);
    outputs.push(...prepared.value.compute.outputs);
    diagnostics.push({
      severity: 'info',
      code: 'infra-compute-retained-for-runtime',
      message: 'Compute remains active because runtime-owned resources survived destruction.',
    });
  } else {
    const compute = await prepared.value.adapters.compute.destroyAsync(
      prepared.value.context,
      destroyRequest,
    );
    if (!compute.ok) return appendInfraFailure(diagnostics, compute);
    resources.push(...compute.value.resources);
    outputs.push(...compute.value.outputs);
    diagnostics.push(...compute.diagnostics);
  }
  const remainingResources = mergeInfraResources(resources);
  const remainingOutputs = mergeInfraOutputs(outputs);
  const ledger =
    remainingResources.length === 0 && remainingOutputs.length === 0
      ? null
      : createInfraLedger({
          projectId: request.projectId,
          environment: prepared.value.environment.id,
          targets: runtimeRetained ? prepared.value.compute.targets : [],
          resources: remainingResources,
          outputs: remainingOutputs,
        });
  return {
    ok: true,
    value: { environment: prepared.value.environment.id, ledger },
    diagnostics,
  };
}
