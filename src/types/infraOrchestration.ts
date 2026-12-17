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
  readonly id: AppEnvironmentId;
  readonly desired: Desired;
  readonly manifest: InfraManifest;
}

export interface InfraEnvironmentResolutionRequest {
  readonly environment?: string;
  readonly manifest: InfraManifest;
  readonly operation:
    'validate' | 'plan' | 'generate' | 'up' | 'status' | 'outputs' | 'down' | 'destroy';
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
  readonly schemaVersion: 1;
  readonly desired: InfraEnvironmentSpec;
  readonly ledger: InfraLedger;
}

export interface PreparedInfraOperation {
  readonly environment: ResolvedInfraEnvironment<ComputeInfraEnvironmentSpec>;
  readonly context: InfraExecutionContext;
  readonly adapters: ResolvedInfraAdapters;
  readonly compute: InfraComputeSnapshot;
  readonly runtimeDesired: InfraRuntimeDesiredState;
}

export interface InfraOrchestrationDependencies {
  readonly adapterResolver: InfraAdapterPackageResolver;
  readonly credentials: InfraExecutionContext['credentials'];
  readonly secrets: InfraExecutionContext['secrets'];
}

export interface InfraOperationRequest {
  readonly projectId: string;
  readonly manifest: InfraManifest;
  readonly environment?: string;
  readonly previous?: InfraLedger;
  readonly previousDesired?: InfraEnvironmentSpec;
  readonly signal?: AbortSignal;
  /** Project-relative built Worker entry for serverless environments; defaults to the canonical build output. */
  readonly serverlessEntry?: string;
  /** Declared data sources whose collections are provisioned after services and before hosting. */
  readonly dataSources?: DataSourceRegistry;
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
  readonly targets: readonly InfraComputeTarget[];
  readonly resources: readonly InfraOwnedResource[];
  readonly outputs: readonly InfraOutput[];
  readonly ledger: InfraLedger;
}

export type InfraUpOperationResult = InfraResult<InfraUpResult>;

export type InfraPlanOperationResult = InfraResult<InfraPlan>;

export interface InfraGenerateResult {
  readonly environment: AppEnvironmentId;
  readonly artifacts: readonly InfraGeneratedArtifact[];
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
  readonly environment: ResolvedInfraEnvironment<ServerlessInfraEnvironmentSpec>;
  readonly context: InfraExecutionContext;
  readonly adapters: ResolvedServerlessInfraAdapters;
  readonly desired: InfraServerlessDesiredState;
}
