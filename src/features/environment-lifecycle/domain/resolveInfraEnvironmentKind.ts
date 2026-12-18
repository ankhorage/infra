import type { InfraEnvironmentSpec, InfraResult } from '@ankhorage/contracts/infra';

import type {
  ComputeInfraEnvironmentSpec,
  InfraEnvironmentResolutionRequest,
  ResolvedInfraEnvironment,
  ServerlessInfraEnvironmentSpec,
} from '../../../types/infraOrchestration.js';

import { resolveInfraEnvironment } from './resolveInfraEnvironment.js';

/*** Discriminate a compute-free serverless environment from a compute-bound one. */
function isServerlessInfraEnvironmentSpec(
  desired: InfraEnvironmentSpec,
): desired is ServerlessInfraEnvironmentSpec {
  return desired.deployment.compute === undefined;
}

/*** Report whether a request selects a serverless environment; unresolved environments are not. */
export function selectsServerlessInfraEnvironment(
  request: InfraEnvironmentResolutionRequest,
): boolean {
  const resolved = resolveInfraEnvironment(request);
  return resolved.ok && isServerlessInfraEnvironmentSpec(resolved.value.desired);
}

/*** Resolve one environment and require the compute-bound deployment shape. */
export function resolveInfraComputeEnvironment(
  request: InfraEnvironmentResolutionRequest,
): InfraResult<ResolvedInfraEnvironment<ComputeInfraEnvironmentSpec>> {
  const resolved = resolveInfraEnvironment(request);
  if (!resolved.ok) return resolved;
  const { desired } = resolved.value;
  return isServerlessInfraEnvironmentSpec(desired)
    ? kindFailure('infra-environment-not-compute', 'compute-bound')
    : {
        ok: true,
        value: { ...resolved.value, desired: desired as ComputeInfraEnvironmentSpec },
        diagnostics: resolved.diagnostics,
      };
}

/*** Resolve one environment and require the compute-free serverless deployment shape. */
export function resolveInfraServerlessEnvironment(
  request: InfraEnvironmentResolutionRequest,
): InfraResult<ResolvedInfraEnvironment<ServerlessInfraEnvironmentSpec>> {
  const resolved = resolveInfraEnvironment(request);
  if (!resolved.ok) return resolved;
  const { desired } = resolved.value;
  return isServerlessInfraEnvironmentSpec(desired)
    ? { ok: true, value: { ...resolved.value, desired }, diagnostics: resolved.diagnostics }
    : kindFailure('infra-environment-not-serverless', 'serverless');
}

/*** Create a stable deployment-kind mismatch failure. */
function kindFailure(code: string, expected: string): InfraResult<never> {
  return {
    ok: false,
    diagnostics: [
      { severity: 'error', code, message: `Infra environment is not a ${expected} deployment.` },
    ],
  };
}
