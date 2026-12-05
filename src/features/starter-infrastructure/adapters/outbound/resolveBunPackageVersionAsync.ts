import { spawn } from 'node:child_process';

const versionPattern =
  /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u;

/*** Resolve one exact published package version with Bun's registry-backed package manager. */
export async function resolveBunPackageVersionAsync(packageName: string): Promise<string> {
  const { stdout, stderr, exitCode } = await runBunPackageManagerAsync([
    'pm',
    'view',
    packageName,
    'version',
    '--json',
  ]);
  if (exitCode !== 0)
    throw new Error(
      `Could not resolve published package ${packageName}${stderr.trim() === '' ? '.' : `: ${stderr.trim()}`}`,
    );
  const version = parsePublishedVersion(stdout);
  if (!versionPattern.test(version))
    throw new Error(`Package manager returned an invalid published version for ${packageName}.`);
  return version;
}

/*** Execute Bun's package manager while retaining its output for deterministic resolution failures. */
function runBunPackageManagerAsync(
  args: readonly string[],
): Promise<{ readonly exitCode: number; readonly stderr: string; readonly stdout: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn('bun', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    child.stdout.on('data', (chunk: Buffer) => stdout.push(chunk));
    child.stderr.on('data', (chunk: Buffer) => stderr.push(chunk));
    child.once('error', reject);
    child.once('close', (exitCode) =>
      resolve({
        exitCode: exitCode ?? 1,
        stderr: Buffer.concat(stderr).toString('utf8'),
        stdout: Buffer.concat(stdout).toString('utf8'),
      }),
    );
  });
}

/*** Parse Bun's JSON package-version response without accepting registry metadata as a version. */
function parsePublishedVersion(output: string): string {
  try {
    const value: unknown = JSON.parse(output);
    if (typeof value === 'string') return value;
  } catch {
    // The caller receives one stable package-resolution error below.
  }
  throw new Error('Package manager did not return a published package version.');
}
