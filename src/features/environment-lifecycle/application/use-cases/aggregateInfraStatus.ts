import type { InfraResourceStatus } from '@ankhorage/contracts/infra';

/*** Select the most actionable canonical status, treating an empty environment as absent. */
export function aggregateInfraStatus(
  resources: readonly InfraResourceStatus[],
): InfraResourceStatus['state'] {
  if (resources.length === 0) return 'absent';
  const severity: readonly InfraResourceStatus['state'][] = [
    'failed',
    'degraded',
    'pending',
    'unknown',
    'stopped',
    'retained',
    'absent',
    'ready',
  ];
  return (
    severity.find((state) => resources.some((resource) => resource.state === state)) ?? 'unknown'
  );
}
