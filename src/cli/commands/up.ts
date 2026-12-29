import type { Capability } from '@ankhorage/contracts/capability';

import type { InfraCommandDefinition } from '../../types/infraCli.js';
import { prepareInfraCommandOperationAsync } from '../utils/prepareInfraCommandOperationAsync.js';
import { requireInfraSuccess } from '../utils/requireInfraSuccess.js';
import { writeInfraStructured } from '../utils/writeInfraStructured.js';

/*** Define idempotent environment creation and reconciliation. */
export const up = {
  standaloneName: 'up',
  path: ['up'],
  capability: 'infra.up' satisfies Capability['id'],
  summary: 'Idempotently ensure and reconcile the selected environment.',
  async run(request, services) {
    const operation = await prepareInfraCommandOperationAsync(request, services);
    const result = await services.operations.up(operation.operation, operation.dependencies);
    // A failed run still records what it provisioned before the failure is reported.
    const provisioned = result.ok ? result.value : result.partial;
    if (provisioned !== undefined) {
      await services.writeState(operation.project.projectPath, {
        schemaVersion: 1,
        desired: operation.desired,
        ledger: provisioned.ledger,
      });
      await services.writeEnvironmentOutputs(
        operation.project.projectPath,
        provisioned.environment,
        provisioned.outputs,
      );
    }
    requireInfraSuccess(result, request.context);
    writeInfraStructured(request.context, request.arguments.format, {
      environment: result.value.environment,
      resources: result.value.resources.length,
      outputs: result.value.outputs,
    });
    return { exitCode: 0 };
  },
} as const satisfies InfraCommandDefinition;
