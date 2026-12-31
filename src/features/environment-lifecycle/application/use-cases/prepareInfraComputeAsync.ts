import type { InfraDiagnostic, InfraResult } from '@ankhorage/contracts/infra';

import type {
  InfraOperationRequest,
  InfraOrchestrationDependencies,
  PreparedInfraOperation,
} from '../../../../types/infraOrchestration.js';
import { resolveInfraWorkloadApiComposition } from '../../domain/resolveInfraWorkloadApiComposition.js';
import { validateInfraWorkloadGraph } from '../../domain/validateInfraWorkloadGraph.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraExecutionContext } from '../../utils/createInfraExecutionContext.js';

import { collectInfraWorkloadsAsync } from './collectInfraWorkloadsAsync.js';
import { resolveInfraAdaptersAsync } from './resolveInfraAdaptersAsync.js';
import { validateInfraAdaptersAsync } from './validateInfraAdaptersAsync.js';

/*** Validate compute adapters and workloads before inspecting or changing infrastructure. */
export async function prepareInfraComputeAsync(
  request: InfraOperationRequest,
  environment: Extract<InfraResult<PreparedInfraOperation['environment']>, { readonly ok: true }>,
  dependencies: InfraOrchestrationDependencies,
): Promise<
  InfraResult<{
    adapters: PreparedInfraOperation['adapters'];
    allWorkloads: PreparedInfraOperation['runtimeDesired']['workloads'];
    context: PreparedInfraOperation['context'];
  }>
> {
  const messages: InfraDiagnostic[] = [...environment.diagnostics];
  const adapters = await resolveInfraAdaptersAsync(
    environment.value.desired,
    dependencies.adapterResolver,
  );
  if (!adapters.ok) return appendInfraFailure(messages, adapters);
  messages.push(...adapters.diagnostics);
  const context = createInfraExecutionContext(request, environment.value, dependencies);
  const validation = await validateInfraAdaptersAsync(
    context,
    adapters.value,
    environment.value.desired.deployment.compute,
  );
  if (!validation.ok) return appendInfraFailure(messages, validation);
  messages.push(...validation.diagnostics);
  const workloads = await collectInfraWorkloadsAsync(context, adapters.value.services);
  if (!workloads.ok) return appendInfraFailure(messages, workloads);
  messages.push(...workloads.diagnostics);
  const allWorkloads = [
    ...Object.values(environment.value.desired.workloads ?? {}),
    ...workloads.value,
  ];
  const workloadGraph = validateInfraWorkloadGraph(allWorkloads);
  if (!workloadGraph.ok) return appendInfraFailure(messages, workloadGraph);
  const apiComposition = resolveInfraWorkloadApiComposition(
    environment.value.manifest,
    allWorkloads,
  );
  if (!apiComposition.ok) return appendInfraFailure(messages, apiComposition);
  return {
    ok: true,
    value: { adapters: adapters.value, context, allWorkloads },
    diagnostics: messages,
  };
}
