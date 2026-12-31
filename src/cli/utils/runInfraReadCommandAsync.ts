import type { InfraCommandRunRequest, InfraCommandServices } from '../../types/infraCli.js';

import { prepareInfraCommandOperationAsync } from './prepareInfraCommandOperationAsync.js';
import { requireInfraSuccess } from './requireInfraSuccess.js';
import { writeInfraStructured } from './writeInfraStructured.js';

/*** Execute a read-only infrastructure command and print its structured result. */
export async function runInfraReadCommandAsync(
  request: InfraCommandRunRequest,
  services: InfraCommandServices,
  operationName: 'plan' | 'status' | 'validate',
): Promise<{ exitCode: number }> {
  const operation = await prepareInfraCommandOperationAsync(request, services);
  const result =
    operationName === 'plan'
      ? await services.operations.plan(operation.operation, operation.dependencies)
      : operationName === 'status'
        ? await services.operations.status(operation.operation, operation.dependencies)
        : await services.operations.validate(operation.operation, operation.dependencies);
  requireInfraSuccess(result, request.context);
  writeInfraStructured(request.context, request.arguments.format, result.value);
  return { exitCode: 0 };
}
