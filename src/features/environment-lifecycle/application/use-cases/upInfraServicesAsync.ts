import type {
  InfraDiagnostic,
  InfraOutput,
  InfraOwnedResource,
  InfraResult,
  InfraServiceAdapter,
} from '@ankhorage/contracts/infra';

import type {
  InfraOrchestrationDependencies,
  InfraUpOperationResult,
  InfraUpRequest,
  InfraUpResult,
  ResolvedInfraEnvironment,
} from '../../../../types/infraOrchestration.js';
import {
  resolveInfraComputeEnvironment,
  resolveInfraServerlessEnvironment,
  selectsServerlessInfraEnvironment,
} from '../../domain/resolveInfraEnvironmentKind.js';
import { appendInfraFailure } from '../../utils/appendInfraFailure.js';
import { createInfraExecutionContext } from '../../utils/createInfraExecutionContext.js';
import { createInfraFailure } from '../../utils/createInfraFailure.js';
import { createInfraLedger } from '../../utils/createInfraLedger.js';
import { hasSameInfraProviderSelection } from '../../utils/hasSameInfraProviderSelection.js';
import { retainUnchangedAdapterOutputs } from '../../utils/retainUnchangedAdapterOutputs.js';
import { retainUnchangedAdapterResources } from '../../utils/retainUnchangedAdapterResources.js';

import { collectInfraWorkloadsAsync } from './collectInfraWorkloadsAsync.js';
import { prepareInfraServicesAsync } from './prepareInfraServicesAsync.js';
import { provisionInfraCollectionsAsync } from './provisionInfraCollectionsAsync.js';
import { resolveInfraAdaptersAsync } from './resolveInfraAdaptersAsync.js';
import { resolveInfraServerlessAdaptersAsync } from './resolveInfraServerlessAdaptersAsync.js';

/***
 * Provision only the selected services of one environment. Compute, runtime and hosting are never
 * validated, created or deployed, and their recorded ownership stays untouched. A serverless
 * environment also verifies its declared collections. Services that need runtime workloads are
 * refused before any mutation.
 */
export async function upInfraServicesAsync(
  request: InfraUpRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraUpOperationResult> {
  const selected = await selectServicesAsync(request, dependencies);
  if (!selected.ok) return selected;
  const { environment, serverless, services } = selected.value;
  const context = createInfraExecutionContext(request, environment, dependencies);
  const diagnostics: InfraDiagnostic[] = [...selected.diagnostics];
  for (const service of services) {
    const validation = await service.validateAsync(context);
    if (!validation.ok) return appendInfraFailure(diagnostics, validation);
    diagnostics.push(...validation.diagnostics);
  }
  const workloads = await collectInfraWorkloadsAsync(context, services);
  if (!workloads.ok) return appendInfraFailure(diagnostics, workloads);
  if (workloads.value.length > 0) {
    return appendInfraFailure(diagnostics, {
      ok: false,
      diagnostics: [
        {
          code: 'infra-services-require-runtime',
          message:
            'A selected service needs runtime workloads; provision this environment without services only.',
          severity: 'error',
        },
      ],
    });
  }
  const preparation = await prepareInfraServicesAsync(context, services);
  if (!preparation.ok) return appendInfraFailure(diagnostics, preparation);
  diagnostics.push(...preparation.diagnostics);
  const resources: InfraOwnedResource[] = [];
  const outputs: InfraOutput[] = [];
  const reconciled = new Set<string>();
  const fail = (failure: Parameters<typeof appendInfraFailure>[1]): InfraUpOperationResult => ({
    ok: false,
    diagnostics: [...diagnostics, ...failure.diagnostics],
    ...(reconciled.size === 0
      ? {}
      : { partial: createResult(request, environment.id, reconciled, resources, outputs) }),
  });
  for (const service of services) {
    const result = await service.reconcileAsync(context, outputs);
    if (!result.ok) return fail(result);
    reconciled.add(service.descriptor.id);
    resources.push(...result.value.resources);
    outputs.push(...result.value.outputs);
    diagnostics.push(...result.diagnostics);
  }
  if (serverless) {
    const collections = await provisionInfraCollectionsAsync(
      request.dataSources,
      context,
      dependencies.adapterResolver,
    );
    if (!collections.ok) return fail(collections);
    diagnostics.push(...collections.diagnostics);
  }
  return {
    ok: true,
    value: createResult(request, environment.id, reconciled, resources, outputs),
    diagnostics,
  };
}

interface SelectedServices {
  readonly environment: ResolvedInfraEnvironment;
  readonly serverless: boolean;
  readonly services: readonly InfraServiceAdapter[];
}

/*** Resolve the environment and its service adapters, refusing a changed provider selection. */
async function selectServicesAsync(
  request: InfraUpRequest,
  dependencies: InfraOrchestrationDependencies,
): Promise<InfraResult<SelectedServices>> {
  const resolution = {
    manifest: request.manifest,
    environment: request.environment,
    operation: 'up' as const,
  };
  const serverless = selectsServerlessInfraEnvironment(resolution);
  const environment = serverless
    ? resolveInfraServerlessEnvironment(resolution)
    : resolveInfraComputeEnvironment(resolution);
  if (!environment.ok) return environment;
  if (
    request.previousDesired !== undefined &&
    !hasSameInfraProviderSelection(request.previousDesired, environment.value.desired)
  ) {
    return createInfraFailure(
      'infra-provider-selection-changed',
      'Stored Infra resources use another provider selection. Destroy that environment before applying the new selection.',
    );
  }
  const adapters = serverless
    ? await resolveInfraServerlessAdaptersAsync(
        environment.value.desired,
        dependencies.adapterResolver,
      )
    : await resolveInfraAdaptersAsync(environment.value.desired, dependencies.adapterResolver);
  return adapters.ok
    ? {
        ok: true,
        value: { environment: environment.value, serverless, services: adapters.value.services },
        diagnostics: [...environment.diagnostics, ...adapters.diagnostics],
      }
    : appendInfraFailure([...environment.diagnostics], adapters);
}

/*** Combine reconciled service state with untouched prior ownership, targets and outputs. */
function createResult(
  request: InfraUpRequest,
  environment: InfraUpResult['environment'],
  reconciled: ReadonlySet<string>,
  resources: readonly InfraOwnedResource[],
  outputs: readonly InfraOutput[],
): InfraUpResult {
  const targets = request.previous?.targets ?? [];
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
    targets,
    resources: allResources,
    outputs: allOutputs,
    ledger: createInfraLedger({
      projectId: request.projectId,
      environment,
      targets,
      resources: allResources,
      outputs: allOutputs,
      previous: request.previous,
    }),
  };
}
