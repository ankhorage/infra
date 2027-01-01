import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import type { InfraAdapterPackageResolver } from '../../application/ports/outbound/infraAdapterPackage.js';

/*** Load catalog-selected adapters from the consumer project's installed packages. */
export function createNodeInfraAdapterPackageResolver(
  projectPath: string = process.cwd(),
): InfraAdapterPackageResolver {
  const resolveFromProject = createRequire(path.join(projectPath, 'package.json'));
  return {
    async loadAsync(packageName) {
      const modulePath = resolveFromProject.resolve(packageName);
      const loaded: unknown = await import(pathToFileURL(modulePath).href);
      return loaded;
    },
  };
}
