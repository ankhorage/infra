import { expect, it } from 'bun:test';

import type { InfraControlPlaneCredentialRef } from '@ankhorage/contracts/infra';

import { createEnvironmentInfraCredentialPort } from './features/environment-lifecycle/adapters/outbound/createEnvironmentInfraCredentialPort';

const bundleReference = {
  name: 'FIXTURE_BOOTSTRAP',
  source: 'control-plane',
} as const satisfies InfraControlPlaneCredentialRef;
const tokenReference = {
  name: 'FIXTURE_TOKEN',
  source: 'control-plane',
} as const satisfies InfraControlPlaneCredentialRef;

it('finds exact and prefixed environment credentials without mutating state', async () => {
  const port = createEnvironmentInfraCredentialPort({
    FIXTURE_BOOTSTRAP: JSON.stringify({ username: 'fixture', password: 'secret' }),
    ANKH_INFRA_CREDENTIAL_FIXTURE_TOKEN: 'token-value',
  });

  expect(await port.findAsync(bundleReference)).toEqual({
    ok: true,
    value: { password: 'secret', username: 'fixture' },
    diagnostics: [],
  });
  expect(await port.findAsync(tokenReference)).toEqual({
    ok: true,
    value: { apiToken: 'token-value', token: 'token-value' },
    diagnostics: [],
  });
});

it('distinguishes optional lookup from strict resolution', async () => {
  const port = createEnvironmentInfraCredentialPort({});

  expect(await port.findAsync(bundleReference)).toEqual({ ok: true, value: null, diagnostics: [] });
  const resolved = await port.resolveAsync(bundleReference);
  expect(resolved.ok).toBe(false);
  expect(resolved.diagnostics).toEqual([
    {
      severity: 'error',
      code: 'infra-control-plane-credential-missing',
      message:
        'Control-plane credential FIXTURE_BOOTSTRAP is unavailable. Set FIXTURE_BOOTSTRAP or ANKH_INFRA_CREDENTIAL_FIXTURE_BOOTSTRAP.',
    },
  ]);
});

it('fails closed when an environment-only source is asked to persist credentials', async () => {
  const port = createEnvironmentInfraCredentialPort({});
  const persisted = await port.persistAsync(bundleReference, { value: 'secret' });

  expect(persisted.ok).toBe(false);
  expect(persisted.diagnostics).toEqual([
    {
      severity: 'error',
      code: 'infra-control-plane-credential-persistence-unavailable',
      message:
        'Control-plane credential FIXTURE_BOOTSTRAP cannot be persisted by the environment-only credential source.',
    },
  ]);
});
