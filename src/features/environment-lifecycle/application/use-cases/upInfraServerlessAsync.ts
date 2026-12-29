import type { InfraDiagnostic, InfraOutput, InfraOwnedResource } from '@ankhorage/contracts/infra';

import type {
  InfraOrchestrationDependencies,
  InfraUpOperationResult,
  InfraUpRequest,
  InfraUpResult,
  PreparedServerlessInfraOperation,
} from '../../../../types/infraOrchestration.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { mergeInfraOutputs } from '../../utils/mergeInfraOutputs.js';
import { retainUnchangedAdapterOutputs } from '../../utils/retainUnchangedAdapterOutputs.js';
import { retainUnchangedAdapterResources } from '../../utils/retainUnchangedAdapterResources.js';

import { prepareInfraServerlessOperationAsync } from './prepareInfraServerlessOperationAsync.js';
import { provisionInfraCollectionsAsync } from './provisionInfraCollectionsAsync.js';

/***
 * Reconcile services, verify declared collections, then deploy the serverless Worker. A failure
 * after a service was reconciled also returns that service state so its ownership can be recorded.
 */
export async function upInfraServerlessAsync(
  request: InfraUpRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraUpOperationResult> {
  const prepared = await prepareInfraServerlessOperationAsync(request, 'up', dependencies);
  if (!prepared.ok) return prepared;
  const { adapters, context, desired, environment, hostingValidationDeferred } = prepared.value;
  // The hosting credential never depends on a service, so its absence fails before any mutation.
  if (hostingValidationDeferred) {
    const credential = await context.credentials.resolveAsync(desired.selection.credentials);
    if (!credential.ok) return appendInfraFailure(prepared.diagnostics, credential);
  }
  const diagnostics: InfraDiagnostic[] = [...prepared.diagnostics];
  const resources: InfraOwnedResource[] = [];
  const outputs: InfraOutput[] = [];
  const reconciled = new Set<string>();
  const fail = (failure: Parameters<typeof appendInfraFailure>[1]): InfraUpOperationResult => ({
    ok: false,
    diagnostics: [...diagnostics, ...failure.diagnostics],
    ...(reconciled.size === 0
      ? {}
      : {
          partial: createPartialResult(request, environment.id, reconciled, resources, outputs),
        }),
  });
  for (const service of adapters.services) {
    const result = await service.reconcileAsync(context, outputs);
    if (!result.ok) return fail(result);
    reconciled.add(service.descriptor.id);
    resources.push(...result.value.resources);
    outputs.push(...result.value.outputs);
    diagnostics.push(...result.diagnostics);
  }
  const collections = await provisionInfraCollectionsAsync(
    request.dataSources,
    context,
    dependencies.adapterResolver,
  );
  if (!collections.ok) return fail(collections);
  diagnostics.push(...collections.diagnostics);
  const hosting = await deployHostingAsync(prepared.value, outputs);
  if (!hosting.ok) return fail(hosting);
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

/*** Run a deferred hosting validation against the fresh service outputs, then deploy. */
async function deployHostingAsync(
  prepared: PreparedServerlessInfraOperation,
  outputs: readonly InfraOutput[],
): ReturnType<PreparedServerlessInfraOperation['adapters']['serverless']['ensureAsync']> {
  const { adapters, context, desired, hostingValidationDeferred } = prepared;
  const state = {
    ...desired,
    availableOutputs: mergeInfraOutputs(desired.availableOutputs, outputs),
  };
  if (!hostingValidationDeferred) return adapters.serverless.ensureAsync(context, state);
  const validation = await adapters.serverless.validateAsync(context, state);
  if (!validation.ok) return validation;
  const hosting = await adapters.serverless.ensureAsync(context, state);
  return { ...hosting, diagnostics: [...validation.diagnostics, ...hosting.diagnostics] };
}

/*** Combine reconciled service state with untouched prior ownership, including earlier hosting. */
function createPartialResult(
  request: InfraUpRequest,
  environment: InfraUpResult['environment'],
  reconciled: ReadonlySet<string>,
  resources: readonly InfraOwnedResource[],
  outputs: readonly InfraOutput[],
): InfraUpResult {
  const allResources = retainUnchangedAdapterResources(
    request.previous?.resources ?? [],
    resources,
    reconciled,
  );
  const allOutputs = retainUnchangedAdapterOutputs(
    request.previous?.outputs ?? [],
    outputs,
    reconciled,
  );
  return {
    environment,
    targets: [],
    resources: allResources,
    outputs: allOutputs,
    ledger: createInfraLedger({
      projectId: request.projectId,
      environment,
      targets: [],
      resources: allResources,
      outputs: allOutputs,
      previous: request.previous,
    }),
  };
}
