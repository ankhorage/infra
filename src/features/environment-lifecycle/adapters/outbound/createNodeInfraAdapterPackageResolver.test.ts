import { afterEach, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { createNodeInfraAdapterPackageResolver } from './createNodeInfraAdapterPackageResolver.js';

const projects: string[] = [];

afterEach(async () => {
  await Promise.all(
    projects.splice(0).map((project) => rm(project, { recursive: true, force: true })),
  );
});

test('loads an adapter installed in the selected project', async () => {
  const project = await mkdtemp(path.join(tmpdir(), 'infra-adapter-resolver-'));
  projects.push(project);
  const packageRoot = path.join(project, 'node_modules', '@ankhorage', 'infra-local');
  await mkdir(packageRoot, { recursive: true });
  await writeFile(path.join(project, 'package.json'), '{"type":"module"}');
  await writeFile(
    path.join(packageRoot, 'package.json'),
    '{"name":"@ankhorage/infra-local","type":"module","exports":"./index.js"}',
  );
  await writeFile(path.join(packageRoot, 'index.js'), 'export const selectedProject = true;');

  const resolver = createNodeInfraAdapterPackageResolver(project);
  expect(await resolver.loadAsync('@ankhorage/infra-local')).toMatchObject({
    selectedProject: true,
  });
  await expect(resolver.loadAsync('@ankhorage/infra-minikube')).rejects.toThrow();
});
