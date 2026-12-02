import type {
  InfraDestroyRequest,
  InfraOwnedResource,
  InfraResult,
} from '@ankhorage/contracts/infra';

import { infraIdentityKey } from '../utils/infraIdentityKey.js';

/*** Refuse cross-project confirmation and unowned persistent deletion before any mutation. */
export function validateInfraDestroyRequest(
  request: InfraDestroyRequest,
  previous: readonly InfraOwnedResource[],
): InfraResult<null> {
  if (
    request.confirmation.projectId !== request.projectId ||
    request.confirmation.environment !== request.environment
  ) {
    return destroyFailure(
      'infra-destroy-confirmation-mismatch',
      'Infra destroy confirmation must exactly match the selected project and environment.',
    );
  }
  if (request.persistence.policy === 'retain') {
    return { ok: true, value: null, diagnostics: [] };
  }
  const owned = new Set(previous.map(({ identity }) => infraIdentityKey(identity)));
  const invalid = request.persistence.confirmedResources.some(
    (identity) =>
      identity.projectId !== request.projectId ||
      identity.environment !== request.environment ||
      !owned.has(infraIdentityKey(identity)),
  );
  return invalid
    ? destroyFailure(
        'infra-destroy-resource-unowned',
        'Persistent deletion confirmation contains a resource outside the stored Infra scope.',
      )
    : { ok: true, value: null, diagnostics: [] };
}

/*** Create one stable non-provider-specific destroy safety failure. */
function destroyFailure(code: string, message: string): InfraResult<never> {
  return { ok: false, diagnostics: [{ severity: 'error', code, message }] };
}
