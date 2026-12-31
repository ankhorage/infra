import type { InfraCommandServices, PreparedInfraCommandOperation } from '../../types/infraCli.js';

/*** Persist the selected desired state and its resulting ownership ledger. */
export async function writeInfraCommandStateAsync(
  services: InfraCommandServices,
  operation: PreparedInfraCommandOperation,
  ledger: Parameters<InfraCommandServices['writeState']>[1]['ledger'],
): Promise<void> {
  await services.writeState(operation.project.projectPath, {
    schemaVersion: 1,
    desired: operation.desired,
    ledger,
  });
}
