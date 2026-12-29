import type { DataSourceRegistry } from '@ankhorage/contracts/data';
import type {
  DbAdminAdapter,
  DbAdminResult,
  DbCollectionDefinition,
} from '@ankhorage/contracts/db';
import type {
  InfraControlPlaneCredentialRef,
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
  readonly id: string;
  readonly packageName: string | undefined;
}

/***
 * Provision the declared data source collections through the published database administration
 * adapter and accept only verified `created` or `compatible` outcomes. The connection string comes
 * from the credential reference the selected environment explicitly declares: a Worker's
 * `DATABASE_URL` secret, otherwise the Neon database connection. Each environment therefore
 * provisions only its own database. Exactly one explicit PostgreSQL data source on a Neon
 * environment is supported; every other configuration, incompatible collection or unverified
 * result fails without any schema change. Compute-bound environments on another database are not
 * provisioned by Infra and are left untouched.
 */
export async function provisionInfraCollectionsAsync(
  dataSources: DataSourceRegistry | undefined,
  context: InfraExecutionContext,
  resolver: InfraAdapterPackageResolver,
): Promise<InfraResult<null>> {
  const sources = selectCollectionDataSources(dataSources);
  const computeBound = context.desired.deployment.compute !== undefined;
  if (sources.length === 0 || (computeBound && context.desired.database?.provider !== 'neon')) {
    return { ok: true, value: null, diagnostics: [] };
  }
  if (context.desired.database?.provider !== 'neon') {
    return createInfraFailure(
      'infra-collection-database-unsupported',
      'Data source collections require the selected environment to declare a Neon database.',
    );
  }
  const [source] = sources;
  if (sources.length !== 1 || source === undefined) {
    return createInfraFailure(
      'infra-collection-data-source-ambiguous',
      `Collections are declared on ${sources.length} data sources (${sources.map(({ id }) => id).join(', ')}); exactly one explicit PostgreSQL data source per Neon environment is supported.`,
    );
  }
  return provisionSourceAsync(source, context, resolver);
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

/*** Read the connection credential reference the selected environment explicitly declares. */
function selectDatabaseUrlReference(
  context: InfraExecutionContext,
): InfraControlPlaneCredentialRef | undefined {
  const { database, deployment } = context.desired;
  if (deployment.runtime.provider === 'workers') return deployment.runtime.secrets?.DATABASE_URL;
  return database?.provider === 'neon' ? database.connection?.credentials : undefined;
}

/*** Resolve the declared connection reference through the control-plane credential port. */
async function resolveConnectionStringAsync(
  source: CollectionDataSource,
  context: InfraExecutionContext,
): Promise<InfraResult<string>> {
  const reference = selectDatabaseUrlReference(context);
  if (reference === undefined) {
    return createInfraFailure(
      'infra-collection-credential-missing',
      context.desired.deployment.compute === undefined
        ? `Data source ${source.id} declares collections but the Worker environment declares no DATABASE_URL secret.`
        : `Data source ${source.id} declares collections but the environment declares no database.connection.credentials reference.`,
    );
  }
  const bundle = await context.credentials.resolveAsync(reference);
  if (!bundle.ok) return bundle;
  const value = bundle.value[reference.name];
  return typeof value === 'string' && value.length > 0
    ? { ok: true, value, diagnostics: [] }
    : createInfraFailure(
        'infra-collection-credential-unavailable',
        `Credential ${reference.name} for data source ${source.id} does not contain a connection string.`,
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
