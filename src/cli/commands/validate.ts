import type { Capability } from '@ankhorage/contracts/capability';

import type { InfraCommandDefinition } from '../../types/infraCli.js';
import { runInfraReadCommandAsync } from '../utils/runInfraReadCommandAsync.js';

/*** Define the manifest, compatibility, credential and selected-adapter validation command. */
export const validate = {
  standaloneName: 'validate',
  path: ['validate'],
  capability: 'infra.validate' satisfies Capability['id'],
  summary: 'Validate manifest, compatibility, credentials and selected adapters.',
  async run(request, services) {
    return runInfraReadCommandAsync(request, services, 'validate');
  },
} as const satisfies InfraCommandDefinition;
