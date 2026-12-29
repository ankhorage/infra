import type { InfraDiagnostic, InfraResult } from '@ankhorage/contracts/infra';

import type {
  InfraOperationRequest,
  InfraOrchestrationDependencies,
  PreparedServerlessInfraOperation,
} from '../../../../types/infraOrchestration.js';
import { resolveInfraServerlessEnvironment } from '../../domain/resolveInfraEnvironmentKind.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraExecutionContext } from '../../utils/createInfraExecutionContext.js';
import { hasSameInfraProviderSelection } from '../../utils/hasSameInfraProviderSelection.js';
import { ownsInfraAdapterResources } from '../../utils/ownsInfraAdapterResources.js';
import { resolveInfraServerlessArtifact } from '../../utils/resolveInfraServerlessArtifact.js';

import { resolveInfraServerlessAdaptersAsync } from './resolveInfraServerlessAdaptersAsync.js';

/***
 * Resolve and validate one serverless operation without creating, updating or deleting anything.
 * During first provisioning, while a selected service owns nothing and hosting was never deployed,
 * the hosting build and secrets cannot exist yet: `up` validates hosting after services, and other
 * operations report the findings as warnings.
 */
export async function prepareInfraServerlessOperationAsync(
  request: InfraOperationRequest,
  operation: 'destroy' | 'down' | 'generate' | 'plan' | 'status' | 'up' | 'validate',
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraResult<PreparedServerlessInfraOperation>> {
  const environment = resolveInfraServerlessEnvironment({
    manifest: request.manifest,
    environment: request.environment,
    operation,
  });
  if (!environment.ok) return environment;
  const diagnostics: InfraDiagnostic[] = [...environment.diagnostics];
  if (
    request.previousDesired !== undefined &&
    !hasSameInfraProviderSelection(request.previousDesired, environment.value.desired)
  ) {
    return appendInfraFailure(diagnostics, {
      ok: false,
      diagnostics: [
        {
          code: 'infra-provider-selection-changed',
          message:
            'Stored Infra resources use another provider selection. Destroy that environment before applying the new selection.',
          severity: 'error',
        },
      ],
    });
  }
  const adapters = await resolveInfraServerlessAdaptersAsync(
    environment.value.desired,
    dependencies.adapterResolver,
  );
  if (!adapters.ok) return appendInfraFailure(diagnostics, adapters);
  const context = createInfraExecutionContext(request, environment.value, dependencies);
  const { selection } = { selection: environment.value.desired.deployment.runtime };
  const desired = {
    selection,
    artifact: resolveInfraServerlessArtifact(selection, request.serverlessEntry),
    availableOutputs: request.previous?.outputs ?? [],
  };
  for (const service of adapters.value.services) {
    const validation = await service.validateAsync(context);
    if (!validation.ok) return appendInfraFailure(diagnostics, validation);
    diagnostics.push(...validation.diagnostics);
  }
  const hostingOwned = ownsInfraAdapterResources(
    request.previous,
    adapters.value.serverless.descriptor.id,
  );
  const hostingValidationDeferred =
    !hostingOwned &&
    adapters.value.services.some(
      ({ descriptor }) => !ownsInfraAdapterResources(request.previous, descriptor.id),
    );
  const value = {
    environment: environment.value,
    context,
    adapters: adapters.value,
    desired,
    hostingValidationDeferred,
  };
  // Nothing of a never-deployed hosting provider can be destroyed, so no build is required.
  const hostingAbsent = request.previous !== undefined && !hostingOwned;
  if (
    (operation === 'up' && hostingValidationDeferred) ||
    (operation === 'destroy' && hostingAbsent)
  )
    return { ok: true, value, diagnostics };
  const serverless = await adapters.value.serverless.validateAsync(context, desired);
  if (serverless.ok) {
    diagnostics.push(...serverless.diagnostics);
    return { ok: true, value, diagnostics };
  }
  if (!hostingValidationDeferred) return appendInfraFailure(diagnostics, serverless);
  diagnostics.push(
    ...serverless.diagnostics.map((diagnostic) => ({
      ...diagnostic,
      severity: 'warning' as const,
    })),
    {
      severity: 'info',
      code: 'infra-serverless-validation-deferred',
      message:
        'Hosting validation is enforced by up after services are provisioned and their outputs exist.',
    },
  );
  return { ok: true, value, diagnostics };
}
