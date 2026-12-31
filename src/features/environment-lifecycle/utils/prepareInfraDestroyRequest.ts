import type {
  InfraDestroyRequest,
  InfraDiagnostic,
  InfraOutput,
  InfraOwnedResource,
  InfraResult,
} from '@ankhorage/contracts/infra';

import type { InfraDestroyOperationRequest } from '../../../types/infraOrchestration.js';
import { validateInfraDestroyRequest } from '../domain/validateInfraDestroyRequest.js';

/*** Build and validate the exact project and environment scope confirmed for destruction. */
export function prepareInfraDestroyRequest(
  request: InfraDestroyOperationRequest,
  environment: InfraDestroyRequest['environment'],
  previousDiagnostics: readonly InfraDiagnostic[],
): InfraResult<{
  destroyRequest: InfraDestroyRequest;
  diagnostics: InfraDiagnostic[];
  outputs: InfraOutput[];
  resources: InfraOwnedResource[];
}> {
  const destroyRequest: InfraDestroyRequest = {
    projectId: request.projectId,
    environment,
    confirmation: request.confirmation,
    persistence: request.persistence,
  };
  const safety = validateInfraDestroyRequest(destroyRequest, request.previous?.resources ?? []);
  return safety.ok
    ? {
        ok: true,
        value: {
          destroyRequest,
          diagnostics: [...previousDiagnostics],
          resources: [],
          outputs: [],
        },
        diagnostics: safety.diagnostics,
      }
    : safety;
}
