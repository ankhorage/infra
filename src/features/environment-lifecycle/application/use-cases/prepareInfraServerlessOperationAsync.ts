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
import { resolveInfraServerlessArtifact } from '../../utils/resolveInfraServerlessArtifact.js';

import { resolveInfraServerlessAdaptersAsync } from './resolveInfraServerlessAdaptersAsync.js';

/*** Resolve and validate one serverless operation without creating, updating or deleting anything. */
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
  const serverless = await adapters.value.serverless.validateAsync(context, desired);
  if (!serverless.ok) return appendInfraFailure(diagnostics, serverless);
  diagnostics.push(...serverless.diagnostics);
  return {
    ok: true,
    value: { environment: environment.value, context, adapters: adapters.value, desired },
    diagnostics,
  };
}
