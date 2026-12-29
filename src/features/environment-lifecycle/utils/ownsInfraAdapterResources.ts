import type { InfraAdapterDescriptor, InfraLedger } from '@ankhorage/contracts/infra';

/*** Report whether the ledger records at least one resource owned by one adapter. */
export function ownsInfraAdapterResources(
  ledger: InfraLedger | undefined,
  adapter: InfraAdapterDescriptor['id'],
): boolean {
  return ledger?.resources.some(({ identity }) => identity.adapter === adapter) === true;
}
