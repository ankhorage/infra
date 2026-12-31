import type { InfraDiagnostic, InfraOutput, InfraOwnedResource } from '@ankhorage/contracts/infra';

/*** Record the retained resources, outputs and diagnostics returned by one adapter. */
export function appendInfraAdapterResult(
  result: {
    diagnostics: readonly InfraDiagnostic[];
    value: { outputs: readonly InfraOutput[]; resources: readonly InfraOwnedResource[] };
  },
  resources: InfraOwnedResource[],
  outputs: InfraOutput[],
  diagnostics: InfraDiagnostic[],
): void {
  resources.push(...result.value.resources);
  outputs.push(...result.value.outputs);
  diagnostics.push(...result.diagnostics);
}
