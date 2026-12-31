import type {
  InfraDiagnostic,
  InfraExecutionContext,
  InfraOutput,
  InfraOwnedResource,
  InfraServiceAdapter,
} from '@ankhorage/contracts/infra';

import type {
  InfraOrchestrationDependencies,
  InfraUpOperationResult,
  InfraUpRequest,
  InfraUpResult,
} from '../../../../types/infraOrchestration.js';
import { appendInfraAdapterResult } from '../../utils/appendInfraAdapterResult.js';

import { provisionInfraCollectionsAsync } from './provisionInfraCollectionsAsync.js';

interface ReconciledServices {
  readonly outputs: InfraOutput[];
  readonly reconciled: ReadonlySet<string>;
  readonly resources: InfraOwnedResource[];
}

type ReconciliationResult =
  | {
      readonly failure: Extract<InfraUpOperationResult, { readonly ok: false }>;
      readonly ok: false;
    }
  | { readonly ok: true; readonly value: ReconciledServices };

/*** Reconcile selected services and verify collections while retaining partial ownership on failure. */
export async function reconcileInfraServicesAsync(
  request: InfraUpRequest,
  dependencies: InfraOrchestrationDependencies,
  context: InfraExecutionContext,
  services: readonly InfraServiceAdapter[],
  diagnostics: InfraDiagnostic[],
  partialResult: (state: ReconciledServices) => InfraUpResult,
): Promise<ReconciliationResult> {
  const resources: InfraOwnedResource[] = [];
  const outputs: InfraOutput[] = [];
  const reconciled = new Set<string>();
  const state = { resources, outputs, reconciled };
  const fail = (failure: {
    diagnostics: readonly InfraDiagnostic[];
  }): Extract<InfraUpOperationResult, { readonly ok: false }> => ({
    ok: false,
    diagnostics: [...diagnostics, ...failure.diagnostics],
    ...(reconciled.size === 0 ? {} : { partial: partialResult(state) }),
  });
  for (const service of services) {
    const result = await service.reconcileAsync(context, outputs);
    if (!result.ok) return { ok: false, failure: fail(result) };
    reconciled.add(service.descriptor.id);
    appendInfraAdapterResult(result, resources, outputs, diagnostics);
  }
  const collections = await provisionInfraCollectionsAsync(
    request.dataSources,
    context,
    dependencies.adapterResolver,
  );
  if (!collections.ok) return { ok: false, failure: fail(collections) };
  diagnostics.push(...collections.diagnostics);
  return { ok: true, value: state };
}
