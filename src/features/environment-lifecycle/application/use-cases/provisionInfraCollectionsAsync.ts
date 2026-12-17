import type { DataSourceRegistry } from '@ankhorage/contracts/data';
import type {
  DbAdminAdapter,
  DbAdminResult,
  DbCollectionDefinition,
} from '@ankhorage/contracts/db';
import type {
  InfraDiagnostic,
  InfraExecutionContext,
  InfraResult,
} from '@ankhorage/contracts/infra';
import { isRecord } from '@ankhorage/utility/object';

import { createInfraFailure } from '../../utils/createInfraFailure.js';
import type { InfraAdapterPackageResolver } from '../ports/outbound/infraAdapterPackage.js';

/** The only published package that currently verifies collection provisioning. */
const POSTGRES_PACKAGE = '@ankhorage/db-postgres';

type ProvisioningAdapter = DbAdminAdapter & { readonly close: () => Promise<void> };

interface CollectionDataSource {
  readonly collections: readonly DbCollectionDefinition[];
  readonly credentialId: string | undefined;
  readonly id: string;
  readonly packageName: string | undefined;
}

/***
 * Provision every declared data source collection through the published database administration
 * adapter and accept only verified `created` or `compatible` outcomes. Existing incompatible
 * collections, unverified results and unsupported providers fail without any schema change.
 */
export async function provisionInfraCollectionsAsync(
  dataSources: DataSourceRegistry | undefined,
  context: InfraExecutionContext,
  resolver: InfraAdapterPackageResolver,
): Promise<InfraResult<null>> {
  const sources = selectCollectionDataSources(dataSources);
  if (sources.length === 0) return { ok: true, value: null, diagnostics: [] };
  if (context.desired.database === undefined) {
    return createInfraFailure(
      'infra-collection-database-missing',
      'Data source collections are declared but the selected environment has no database resource.',
    );
  }
  const diagnostics: InfraDiagnostic[] = [];
  for (const source of sources) {
    const result = await provisionSourceAsync(source, context, resolver);
    if (!result.ok) return { ok: false, diagnostics: [...diagnostics, ...result.diagnostics] };
    diagnostics.push(...result.diagnostics);
  }
  return { ok: true, value: null, diagnostics };
}

/*** Select database data sources that declare at least one collection, in registry order. */
function selectCollectionDataSources(
  dataSources: DataSourceRegistry | undefined,
): readonly CollectionDataSource[] {
  return Object.values(dataSources ?? {}).flatMap((source) => {
    const collections = Object.values(source.collections ?? {});
    return collections.length === 0
      ? []
      : [
          {
            id: source.id,
            packageName: source.adapter.packageName,
            credentialId: source.credential?.id,
            collections,
          },
        ];
  });
}

/*** Resolve provider and credential for one data source, then provision its collections. */
async function provisionSourceAsync(
  source: CollectionDataSource,
  context: InfraExecutionContext,
  resolver: InfraAdapterPackageResolver,
): Promise<InfraResult<null>> {
  if (source.packageName !== POSTGRES_PACKAGE) {
    return createInfraFailure(
      'infra-collection-provider-unsupported',
      `Data source ${source.id} must select ${POSTGRES_PACKAGE} to provision collections.`,
    );
  }
  const connectionString = await resolveConnectionStringAsync(source, context);
  if (!connectionString.ok) return connectionString;
  const adapter = await createAdapterAsync(source, connectionString.value, resolver);
  if (!adapter.ok) return adapter;
  try {
    return await provisionCollectionsAsync(source, adapter.value, context);
  } finally {
    await closeQuietlyAsync(adapter.value);
  }
}

/*** Resolve the connection string through the existing control-plane credential port. */
async function resolveConnectionStringAsync(
  source: CollectionDataSource,
  context: InfraExecutionContext,
): Promise<InfraResult<string>> {
  if (source.credentialId === undefined) {
    return createInfraFailure(
      'infra-collection-credential-missing',
      `Data source ${source.id} declares collections but no credential reference.`,
    );
  }
  const bundle = await context.credentials.resolveAsync({
    source: 'control-plane',
    name: source.credentialId,
  });
  if (!bundle.ok) return bundle;
  const value = bundle.value[source.credentialId];
  return typeof value === 'string' && value.length > 0
    ? { ok: true, value, diagnostics: [] }
    : createInfraFailure(
        'infra-collection-credential-unavailable',
        `Credential ${source.credentialId} for data source ${source.id} does not contain a connection string.`,
      );
}

/*** Load the published adapter package and create its administration adapter. */
async function createAdapterAsync(
  source: CollectionDataSource,
  connectionString: string,
  resolver: InfraAdapterPackageResolver,
): Promise<InfraResult<ProvisioningAdapter>> {
  try {
    const loaded: unknown = await resolver.loadAsync(POSTGRES_PACKAGE);
    const factory: unknown = isRecord(loaded) ? loaded.createPostgresAdapter : undefined;
    const adapter: unknown = isAdapterFactory(factory) ? factory({ connectionString }) : null;
    if (isProvisioningAdapter(adapter)) return { ok: true, value: adapter, diagnostics: [] };
  } catch {
    // The failure below is deliberately free of exception details that could expose credentials.
  }
  return createInfraFailure(
    'infra-collection-provider-unavailable',
    `Provisioning adapter ${POSTGRES_PACKAGE} for data source ${source.id} could not be created.`,
  );
}

/*** Validate the runtime shape of the dynamically loaded adapter factory. */
function isAdapterFactory(
  value: unknown,
): value is (config: { readonly connectionString: string }) => unknown {
  return typeof value === 'function';
}

/*** Validate the runtime shape of a dynamically created administration adapter. */
function isProvisioningAdapter(value: unknown): value is ProvisioningAdapter {
  return (
    isRecord(value) &&
    typeof value.createCollection === 'function' &&
    typeof value.close === 'function'
  );
}

/*** Provision collections sequentially and stop at the first unverified or incompatible result. */
async function provisionCollectionsAsync(
  source: CollectionDataSource,
  adapter: ProvisioningAdapter,
  context: InfraExecutionContext,
): Promise<InfraResult<null>> {
  const diagnostics: InfraDiagnostic[] = [];
  for (const collection of source.collections) {
    if (context.signal?.aborted === true) {
      return createInfraFailure(
        'infra-collection-aborted',
        `Provisioning of data source ${source.id} was aborted.`,
      );
    }
    const result = await createCollectionAsync(adapter, collection);
    const verified = verifyProvisioning(source, collection, result);
    if (!verified.ok) return { ok: false, diagnostics: [...diagnostics, ...verified.diagnostics] };
    diagnostics.push(...verified.diagnostics);
  }
  return { ok: true, value: null, diagnostics };
}

/*** Execute one provisioning call and convert thrown provider errors into a failed result. */
async function createCollectionAsync(
  adapter: ProvisioningAdapter,
  collection: DbCollectionDefinition,
): Promise<DbAdminResult | null> {
  try {
    return await adapter.createCollection(collection);
  } catch {
    return null;
  }
}

/*** Accept only confirmed `created` or `compatible` outcomes of an executed provisioning call. */
function verifyProvisioning(
  source: CollectionDataSource,
  collection: DbCollectionDefinition,
  result: DbAdminResult | null,
): InfraResult<null> {
  const label = `${collection.schema === undefined ? '' : `${collection.schema}.`}${collection.name}`;
  const status = result?.provisioning?.status;
  if (result?.ok === true && result.executed && (status === 'created' || status === 'compatible')) {
    return {
      ok: true,
      value: null,
      diagnostics: [
        {
          severity: 'info',
          code: `infra-collection-${status}`,
          message: `Collection ${label} of data source ${source.id} is ${status}.`,
        },
      ],
    };
  }
  if (result?.ok === false && result.provisioning?.status === 'incompatible') {
    const conflicts = result.provisioning.conflicts.map(({ message }) => message).join('; ');
    return createInfraFailure(
      'infra-collection-incompatible',
      `Existing collection ${label} of data source ${source.id} is incompatible and was not changed: ${conflicts}`,
    );
  }
  return createInfraFailure(
    'infra-collection-unverified',
    `Collection ${label} of data source ${source.id} could not be verified as created or compatible.`,
  );
}

/*** Release the database connection without masking the provisioning result. */
async function closeQuietlyAsync(adapter: ProvisioningAdapter): Promise<void> {
  try {
    await adapter.close();
  } catch {
    // A failed close cannot change a verified provisioning outcome.
  }
}
