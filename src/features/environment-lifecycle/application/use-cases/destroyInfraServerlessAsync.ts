import type {
  InfraDestroyRequest,
  InfraDiagnostic,
  InfraOutput,
  InfraOwnedResource,
} from '@ankhorage/contracts/infra';

import type {
  InfraDestroyOperationRequest,
  InfraDestroyOperationResult,
  InfraDownOperationResult,
  InfraOperationRequest,
  InfraOrchestrationDependencies,
} from '../../../../types/infraOrchestration.js';
import { validateInfraDestroyRequest } from '../../domain/validateInfraDestroyRequest.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { mergeInfraOutputs } from '../../utils/mergeInfraOutputs.js';
import { mergeInfraResources } from '../../utils/mergeInfraResources.js';
import { ownsInfraAdapterResources } from '../../utils/ownsInfraAdapterResources.js';

import { prepareInfraServerlessOperationAsync } from './prepareInfraServerlessOperationAsync.js';

/*** Report that serverless hosting cannot be suspended faithfully instead of destroying it. */
export async function downInfraServerlessAsync(
  request: InfraOperationRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraDownOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'down', dependencies);
  if (!prepared.ok) return prepared;
  return {
    ok: false,
    diagnostics: [
      ...prepared.diagnostics,
      {
        code: 'infra-serverless-suspend-unsupported',
        message:
          'Serverless hosting cannot be suspended faithfully; use destroy with explicit confirmation to remove it.',
        severity: 'error',
      },
    ],
  };
}

/*** Destroy the hosting provider first, then services, behind explicit scope confirmation. */
export async function destroyInfraServerlessAsync(
  request: InfraDestroyOperationRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraDestroyOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'destroy', dependencies);
  if (!prepared.ok) return prepared;
  const { adapters, context, desired, environment } = prepared.value;
  const destroyRequest: InfraDestroyRequest = {
    projectId: request.projectId,
    environment: environment.id,
    confirmation: request.confirmation,
    persistence: request.persistence,
  };
  const safety = validateInfraDestroyRequest(destroyRequest, request.previous?.resources ?? []);
  if (!safety.ok) return safety;
  const diagnostics: InfraDiagnostic[] = [...prepared.diagnostics];
  const resources: InfraOwnedResource[] = [];
  const outputs: InfraOutput[] = [];
  if (
    request.previous === undefined ||
    ownsInfraAdapterResources(request.previous, adapters.serverless.descriptor.id)
  ) {
    const hosting = await adapters.serverless.destroyAsync(context, desired, destroyRequest);
    if (!hosting.ok) return appendInfraFailure(diagnostics, hosting);
    resources.push(...hosting.value.resources);
    outputs.push(...hosting.value.outputs);
    diagnostics.push(...hosting.diagnostics);
  }
  for (const service of [...adapters.services].reverse()) {
    const result = await service.destroyAsync(context, destroyRequest);
    if (!result.ok) return appendInfraFailure(diagnostics, result);
    resources.push(...result.value.resources);
    outputs.push(...result.value.outputs);
    diagnostics.push(...result.diagnostics);
  }
  const remainingResources = mergeInfraResources(resources);
  const remainingOutputs = mergeInfraOutputs(outputs);
  return {
    ok: true,
    value: {
      environment: environment.id,
      ledger:
        remainingResources.length === 0 && remainingOutputs.length === 0
          ? null
          : createInfraLedger({
              projectId: request.projectId,
              environment: environment.id,
              targets: [],
              resources: remainingResources,
              outputs: remainingOutputs,
            }),
    },
    diagnostics,
  };
}
