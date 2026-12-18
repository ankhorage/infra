import { mkdir, writeFile } from 'node:fs/promises';

import { type InfraManifest, parseInfraManifest } from '@ankhorage/contracts/infra';

import type {
  MaterializeStarterInfrastructureInput,
  StarterInfrastructureMaterialization,
} from '../../../../types/starterInfrastructure.js';
import { resolveProjectFile } from '../../../environment-lifecycle/utils/resolveProjectFile.js';
import { planStarterInfrastructure } from '../../domain/planStarterInfrastructure.js';

import { resolveBunPackageVersionAsync } from './resolveBunPackageVersionAsync.js';

const standaloneManifestFile = 'ankh.infra.json';

/*** Materialize one validated standalone Infra manifest without provisioning or installing providers. */
export async function materializeStarterInfrastructureAsync(
  input: MaterializeStarterInfrastructureInput,
): Promise<StarterInfrastructureMaterialization> {
  const plan = planStarterInfrastructure(input);
  if (plan.mode === 'none') return { files: [], packageDependencies: [] };
  if (plan.mode === 'incomplete') throw new Error(renderDiagnostics(plan.diagnostics));

  const manifest = validateManifest(plan.configuration);
  const resolveVersion = input.resolvePackageVersionAsync ?? resolveBunPackageVersionAsync;
  const packageDependencies = await Promise.all(
    plan.packageDependencies.map(async (name) => ({ name, version: await resolveVersion(name) })),
  );
  const outputPath = resolveProjectFile(input.targetDirectory, standaloneManifestFile);
  await mkdir(input.targetDirectory, { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, {
    encoding: 'utf8',
    flag: 'wx',
  });
  return { files: [standaloneManifestFile], packageDependencies };
}

/*** Assemble and revalidate the canonical manifest rather than persisting a starter-specific shape. */
function validateManifest(configuration: unknown): InfraManifest {
  const manifest = { environments: { local: configuration }, modules: {} };
  const parsed = parseInfraManifest(manifest);
  if (!parsed.ok) throw new Error(renderDiagnostics(parsed.diagnostics));
  return parsed.value;
}

/*** Preserve validator diagnostics when rejecting incomplete standalone configuration. */
function renderDiagnostics(diagnostics: readonly { readonly message: string }[]): string {
  return diagnostics.map(({ message }) => message).join(' ');
}
