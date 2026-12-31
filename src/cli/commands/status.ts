import type { Capability } from '@ankhorage/contracts/capability';

import type { InfraCommandDefinition } from '../../types/infraCli.js';
import { runInfraReadCommandAsync } from '../utils/runInfraReadCommandAsync.js';

/*** Define provider-neutral environment status aggregation. */
export const status = {
  standaloneName: 'status',
  path: ['status'],
  capability: 'infra.status' satisfies Capability['id'],
  summary: 'Aggregate provider-neutral environment status.',
  async run(request, services) {
    return runInfraReadCommandAsync(request, services, 'status');
  },
} as const satisfies InfraCommandDefinition;
