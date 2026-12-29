import type { DataSourceRegistry } from '@ankhorage/contracts/data';
import type { AppEnvironmentId } from '@ankhorage/contracts/environments';
import type {
  InfraComputeAdapter,
  InfraComputeDeploymentSpec,
  InfraComputeSnapshot,
  InfraComputeTarget,
  InfraDestroyRequest,
  InfraEnvironmentSpec,
  InfraExecutionContext,
  InfraGeneratedArtifact,
  InfraLedger,
  InfraManifest,
  InfraOutput,
  InfraOwnedResource,
  InfraPlan,
  InfraResult,
  InfraRuntimeAdapter,
  InfraRuntimeDesiredState,
  InfraServerlessAdapter,
  InfraServerlessDeploymentSpec,
  InfraServerlessDesiredState,
  InfraServiceAdapter,
  InfraStatus,
} from '@ankhorage/contracts/infra';

import type { InfraAdapterPackageResolver } from '../features/environment-lifecycle/application/ports/outbound/infraAdapterPackage.js';

/** Environment selecting a compute provider paired with a compute-bound runtime. */
export type ComputeInfraEnvironmentSpec = InfraEnvironmentSpec & {
  readonly deployment: InfraComputeDeploymentSpec;
};

/** Environment selecting a compute-free serverless provider that owns its hosting. */
export type ServerlessInfraEnvironmentSpec = InfraEnvironmentSpec & {
  readonly deployment: InfraServerlessDeploymentSpec;
};

export interface ResolvedInfraEnvironment<
  Desired extends InfraEnvironmentSpec = InfraEnvironmentSpec,
> {
  readonly desired: Desired;
  readonly id: AppEnvironmentId;
  readonly manifest: InfraManifest;
}

export interface InfraEnvironmentResolutionRequest {
  readonly manifest: InfraManifest;
  readonly operation:
    'destroy' | 'down' | 'generate' | 'outputs' | 'plan' | 'status' | 'up' | 'validate';
  readonly environment?: string;
}

export interface ResolvedInfraAdapters {
  readonly compute: InfraComputeAdapter;
  readonly runtime: InfraRuntimeAdapter;
  readonly services: readonly InfraServiceAdapter[];
}

export interface ResolvedServerlessInfraAdapters {
  readonly serverless: InfraServerlessAdapter;
  readonly services: readonly InfraServiceAdapter[];
}

export interface InfraStoredState {
  readonly desired: InfraEnvironmentSpec;
  readonly ledger: InfraLedger;
  readonly schemaVersion: 1;
}

export interface PreparedInfraOperation {
  readonly adapters: ResolvedInfraAdapters;
  readonly compute: InfraComputeSnapshot;
  readonly context: InfraExecutionContext;
  readonly environment: ResolvedInfraEnvironment<ComputeInfraEnvironmentSpec>;
  readonly runtimeDesired: InfraRuntimeDesiredState;
}

export interface InfraOrchestrationDependencies {
  readonly adapterResolver: InfraAdapterPackageResolver;
  readonly credentials: InfraExecutionContext['credentials'];
  readonly secrets: InfraExecutionContext['secrets'];
}

export interface InfraOperationRequest {
  readonly manifest: InfraManifest;
  readonly projectId: string;
  /** Declared data sources whose collections are provisioned after services and before hosting. */
  readonly dataSources?: DataSourceRegistry;
  readonly environment?: string;
  readonly previous?: InfraLedger;
  readonly previousDesired?: InfraEnvironmentSpec;
  /** Project-relative built Worker entry for serverless environments; defaults to the canonical build output. */
  readonly serverlessEntry?: string;
  /** `up` only: provision services and leave compute, runtime and hosting untouched. */
  readonly servicesOnly?: boolean;
  readonly signal?: AbortSignal;
}

export interface InfraDestroyOperationRequest extends InfraOperationRequest {
  readonly confirmation: InfraDestroyRequest['confirmation'];
  readonly persistence: InfraDestroyRequest['persistence'];
}

export interface InfraValidateResult {
  readonly environment: AppEnvironmentId;
}

export type InfraValidateOperationResult = InfraResult<InfraValidateResult>;

export type InfraUpRequest = InfraOperationRequest;

export interface InfraUpResult {
  readonly environment: AppEnvironmentId;
  readonly ledger: InfraLedger;
  readonly outputs: readonly InfraOutput[];
  readonly resources: readonly InfraOwnedResource[];
  readonly targets: readonly InfraComputeTarget[];
}

export type InfraUpOperationResult =
  | (Extract<InfraResult<InfraUpResult>, { readonly ok: false }> & {
      /** Service state provisioned before the failure; callers must persist its ownership. */
      readonly partial?: InfraUpResult;
    })
  | Extract<InfraResult<InfraUpResult>, { readonly ok: true }>;

export type InfraPlanOperationResult = InfraResult<InfraPlan>;

export interface InfraGenerateResult {
  readonly artifacts: readonly InfraGeneratedArtifact[];
  readonly environment: AppEnvironmentId;
  readonly ledger: InfraLedger;
}

export type InfraGenerateOperationResult = InfraResult<InfraGenerateResult>;

export type InfraStatusOperationResult = InfraResult<InfraStatus>;

export interface InfraOutputsResult {
  readonly environment: AppEnvironmentId;
  readonly outputs: readonly InfraOutput[];
}

export type InfraOutputsOperationResult = InfraResult<InfraOutputsResult>;

export interface InfraDownResult {
  readonly environment: AppEnvironmentId;
  readonly ledger: InfraLedger;
}

export type InfraDownOperationResult = InfraResult<InfraDownResult>;

export interface InfraDestroyResult {
  readonly environment: AppEnvironmentId;
  readonly ledger: InfraLedger | null;
}

export type InfraDestroyOperationResult = InfraResult<InfraDestroyResult>;

export interface PreparedServerlessInfraOperation {
  readonly adapters: ResolvedServerlessInfraAdapters;
  readonly context: InfraExecutionContext;
  readonly desired: InfraServerlessDesiredState;
  readonly environment: ResolvedInfraEnvironment<ServerlessInfraEnvironmentSpec>;
  /** First provisioning: hosting can only be validated after services produced their outputs. */
  readonly hostingValidationDeferred: boolean;
}
