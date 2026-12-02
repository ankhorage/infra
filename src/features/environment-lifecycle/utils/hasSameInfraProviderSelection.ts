import type { InfraEnvironmentSpec } from '@ankhorage/contracts/infra';

/*** Compare provider identity only; configuration changes remain normal in-place reconciliation. */
export function hasSameInfraProviderSelection(
  previous: InfraEnvironmentSpec,
  current: InfraEnvironmentSpec,
): boolean {
  return providerSelection(previous).join('\0') === providerSelection(current).join('\0');
}

/*** Read the closed provider slots in stable capability order. */
function providerSelection(desired: InfraEnvironmentSpec): readonly (string | undefined)[] {
  return [
    desired.deployment.compute?.provider,
    desired.deployment.runtime.provider,
    desired.database?.provider,
    desired.objectStorage?.provider,
    desired.auth?.provider,
    desired.authz?.provider,
    desired.secretStore?.provider,
  ];
}
