import type {
  InfraDestroyRequest,
  InfraDiagnostic,
  InfraOutput,
  InfraOwnedResource,
} from '@ankhorage/contracts/infra';

import type {
  InfraDestroyOperationRequest,
  InfraDestroyOperationResult,
  InfraOrchestrationDependencies,
} from '../../../../types/infraOrchestration.js';
import { selectsServerlessInfraEnvironment } from '../../domain/resolveInfraEnvironmentKind.js';
import { validateInfraDestroyRequest } from '../../domain/validateInfraDestroyRequest.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { mergeInfraOutputs } from '../../utils/mergeInfraOutputs.js';
import { mergeInfraResources } from '../../utils/mergeInfraResources.js';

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
  const destroyRequest: InfraDestroyRequest = {
    projectId: request.projectId,
    environment: prepared.value.environment.id,
    confirmation: request.confirmation,
    persistence: request.persistence,
  };
  const safety = validateInfraDestroyRequest(destroyRequest, request.previous?.resources ?? []);
  if (!safety.ok) return safety;
  const diagnostics: InfraDiagnostic[] = [...prepared.diagnostics];
  const resources: InfraOwnedResource[] = [];
  const outputs: InfraOutput[] = [];
  for (const service of [...prepared.value.adapters.services].reverse()) {
    const result = await service.destroyAsync(prepared.value.context, destroyRequest);
    if (!result.ok) return appendInfraFailure(diagnostics, result);
    resources.push(...result.value.resources);
    outputs.push(...result.value.outputs);
    diagnostics.push(...result.diagnostics);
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
