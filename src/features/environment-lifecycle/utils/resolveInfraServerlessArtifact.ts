import type { InfraServerlessArtifact, InfraServerlessSelection } from '@ankhorage/contracts/infra';

const DEFAULT_SERVERLESS_ENTRY = 'dist/worker/index.js';

/*** Locate the toolchain-built Worker entry and Static Assets without bundling anything. */
export function resolveInfraServerlessArtifact(
  selection: InfraServerlessSelection,
  entry?: string,
): InfraServerlessArtifact {
  return {
    entry: entry ?? DEFAULT_SERVERLESS_ENTRY,
    assetsDirectory: selection.assets.directory,
  };
}
