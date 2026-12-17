import type { InfraDiagnostic, InfraOutput, InfraOwnedResource } from '@ankhorage/contracts/infra';

import type {
  InfraOrchestrationDependencies,
  InfraUpOperationResult,
  InfraUpRequest,
} from '../../../../types/infraOrchestration.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { mergeInfraOutputs } from '../../utils/mergeInfraOutputs.js';

import { prepareInfraServerlessOperationAsync } from './prepareInfraServerlessOperationAsync.js';
import { provisionInfraCollectionsAsync } from './provisionInfraCollectionsAsync.js';

/*** Reconcile services, verify declared collections, then deploy the serverless Worker. */
export async function upInfraServerlessAsync(
  request: InfraUpRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraUpOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'up', dependencies);
  if (!prepared.ok) return prepared;
  const { adapters, context, desired, environment } = prepared.value;
  const diagnostics: InfraDiagnostic[] = [...prepared.diagnostics];
  const resources: InfraOwnedResource[] = [];
  const outputs: InfraOutput[] = [];
  for (const service of adapters.services) {
    const result = await service.reconcileAsync(context, outputs);
    if (!result.ok) return appendInfraFailure(diagnostics, result);
    resources.push(...result.value.resources);
    outputs.push(...result.value.outputs);
    diagnostics.push(...result.diagnostics);
  }
  const collections = await provisionInfraCollectionsAsync(
    request.dataSources,
    context,
    dependencies.adapterResolver,
  );
  if (!collections.ok) return appendInfraFailure(diagnostics, collections);
  diagnostics.push(...collections.diagnostics);
  const hosting = await adapters.serverless.ensureAsync(context, {
    ...desired,
    availableOutputs: mergeInfraOutputs(desired.availableOutputs, outputs),
  });
  if (!hosting.ok) return appendInfraFailure(diagnostics, hosting);
  diagnostics.push(...hosting.diagnostics);
  resources.push(...hosting.value.resources);
  const merged = mergeInfraOutputs(outputs, hosting.value.outputs);
  return {
    ok: true,
    value: {
      environment: environment.id,
      targets: [],
      resources,
      outputs: merged,
      ledger: createInfraLedger({
        projectId: request.projectId,
        environment: environment.id,
        targets: [],
        resources,
        outputs: merged,
        previous: request.previous,
      }),
    },
    diagnostics,
  };
}
