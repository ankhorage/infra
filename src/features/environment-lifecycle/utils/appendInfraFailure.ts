import type { InfraDiagnostic, InfraResult } from '@ankhorage/contracts/infra';

/*** Preserve earlier safe diagnostics when a later lifecycle stage fails. */
export function appendInfraFailure(
  previous: readonly InfraDiagnostic[],
  failure: { readonly diagnostics: readonly InfraDiagnostic[]; readonly ok: false },
): InfraResult<never> {
  return { ok: false, diagnostics: [...previous, ...failure.diagnostics] };
}
