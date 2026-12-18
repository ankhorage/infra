import type {
  InfraDiagnostic,
  InfraPlanAction,
  InfraResourceStatus,
} from '@ankhorage/contracts/infra';

import type {
  InfraGenerateOperationResult,
  InfraOperationRequest,
  InfraOrchestrationDependencies,
  InfraPlanOperationResult,
  InfraStatusOperationResult,
  InfraValidateOperationResult,
} from '../../../../types/infraOrchestration.js';
import { orderInfraPlanActions } from '../../domain/orderInfraPlanActions.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';

import { prepareInfraServerlessOperationAsync } from './prepareInfraServerlessOperationAsync.js';

/*** Validate a serverless environment and every selected adapter without mutation. */
export async function validateInfraServerlessAsync(
  request: InfraOperationRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraValidateOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'validate', dependencies);
  return prepared.ok
    ? {
        ok: true,
        value: { environment: prepared.value.environment.id },
        diagnostics: prepared.diagnostics,
      }
    : prepared;
}

/*** Aggregate a side-effect-free dependency-ordered plan: services first, then the hosting provider. */
export async function planInfraServerlessAsync(
  request: InfraOperationRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraPlanOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'plan', dependencies);
  if (!prepared.ok) return prepared;
  const { adapters, context, desired, environment } = prepared.value;
  const diagnostics: InfraDiagnostic[] = [...prepared.diagnostics];
  const actions: InfraPlanAction[] = [];
  for (const service of adapters.services) {
    const plan = await service.planAsync(context);
    if (!plan.ok) return appendInfraFailure(diagnostics, plan);
    actions.push(...plan.value);
    diagnostics.push(...plan.diagnostics);
  }
  const hosting = await adapters.serverless.planAsync(context, desired);
  if (!hosting.ok) return appendInfraFailure(diagnostics, hosting);
  actions.push(...hosting.value);
  diagnostics.push(...hosting.diagnostics);
  const ordered = orderInfraPlanActions(actions);
  if (!ordered.ok) return appendInfraFailure(diagnostics, ordered);
  return {
    ok: true,
    value: { projectId: request.projectId, environment: environment.id, actions: ordered.value },
    diagnostics,
  };
}

/*** Aggregate provider-neutral serverless and service status. */
export async function statusInfraServerlessAsync(
  request: InfraOperationRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraStatusOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'status', dependencies);
  if (!prepared.ok) return prepared;
  const { adapters, context, desired, environment } = prepared.value;
  const diagnostics: InfraDiagnostic[] = [...prepared.diagnostics];
  const resources: InfraResourceStatus[] = [];
  for (const service of adapters.services) {
    const status = await service.statusAsync(context);
    if (!status.ok) return appendInfraFailure(diagnostics, status);
    resources.push(...status.value);
    diagnostics.push(...status.diagnostics);
  }
  const hosting = await adapters.serverless.statusAsync(context, desired);
  if (!hosting.ok) return appendInfraFailure(diagnostics, hosting);
  resources.push(...hosting.value);
  diagnostics.push(...hosting.diagnostics);
  return {
    ok: true,
    value: {
      projectId: request.projectId,
      environment: environment.id,
      state: aggregateStatus(resources),
      resources,
    },
    diagnostics: [...diagnostics],
  };
}

/*** Generate local development configuration without mutating local or remote infrastructure. */
export async function generateInfraServerlessAsync(
  request: InfraOperationRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraGenerateOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'generate', dependencies);
  if (!prepared.ok) return prepared;
  const { adapters, context, desired, environment } = prepared.value;
  const artifacts =
    adapters.serverless.generateAsync === undefined
      ? { ok: true as const, value: [], diagnostics: [] }
      : await adapters.serverless.generateAsync(context, desired);
  if (!artifacts.ok) return appendInfraFailure(prepared.diagnostics, artifacts);
  return {
    ok: true,
    value: {
      environment: environment.id,
      artifacts: artifacts.value,
      ledger: createInfraLedger({
        projectId: request.projectId,
        environment: environment.id,
        targets: [],
        resources: request.previous?.resources ?? [],
        outputs: request.previous?.outputs ?? [],
        artifacts: artifacts.value,
      }),
    },
    diagnostics: [...prepared.diagnostics, ...artifacts.diagnostics],
  };
}

/*** Select the most actionable canonical status, treating an empty environment as absent. */
function aggregateStatus(resources: readonly InfraResourceStatus[]): InfraResourceStatus['state'] {
  if (resources.length === 0) return 'absent';
  const severity: readonly InfraResourceStatus['state'][] = [
    'failed',
    'degraded',
    'pending',
    'unknown',
    'stopped',
    'retained',
    'absent',
    'ready',
  ];
  return (
    severity.find((state) => resources.some((resource) => resource.state === state)) ?? 'unknown'
  );
}
