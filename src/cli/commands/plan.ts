import type { Capability } from '@ankhorage/contracts/capability';

import type { InfraCommandDefinition } from '../../types/infraCli.js';
import { runInfraReadCommandAsync } from '../utils/runInfraReadCommandAsync.js';

/*** Define the ordered side-effect-free infrastructure planning command. */
export const plan = {
  standaloneName: 'plan',
  path: ['plan'],
  capability: 'infra.plan' satisfies Capability['id'],
  summary: 'Print an ordered side-effect-free infrastructure plan.',
  async run(request, services) {
    return runInfraReadCommandAsync(request, services, 'plan');
  },
} as const satisfies InfraCommandDefinition;
