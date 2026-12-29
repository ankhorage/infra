import type { AppManifest } from '@ankhorage/contracts';
import type { DataSourceRegistry } from '@ankhorage/contracts/data';
import type { AppEnvironmentId } from '@ankhorage/contracts/environments';
import type { InfraDestroyRequest, InfraManifest } from '@ankhorage/contracts/infra';

import type { InfraCommandServices } from './infraCli.js';
import type {
  InfraDestroyOperationResult,
  InfraDownOperationResult,
  InfraGenerateOperationResult,
  InfraOutputsOperationResult,
  InfraPlanOperationResult,
  InfraStatusOperationResult,
  InfraUpOperationResult,
  InfraValidateOperationResult,
} from './infraOrchestration.js';

export interface InfraArtifactWriteResult {
  readonly removed: number;
  readonly written: number;
}

export interface ResolvedInfraProject {
  readonly appsRoot: string;
  readonly manifest: AppManifest;
  readonly manifestPath: string;
  readonly projectId: string;
  readonly projectPath: string;
  readonly workspaceRoot: string;
}

export interface ProjectInfraOperationRequest {
  readonly environment: AppEnvironmentId;
  readonly manifest: InfraManifest;
  readonly projectId: string;
  readonly projectPath: string;
  /** Declared data sources whose collections are provisioned during serverless `up`. */
  readonly dataSources?: DataSourceRegistry;
  readonly executionEnvironment?: Readonly<Record<string, string | undefined>>;
  /** Project-relative built Worker entry for serverless environments. */
  readonly serverlessEntry?: string;
  /** `up` only: provision services without compute, runtime or a Worker deployment. */
  readonly servicesOnly?: boolean;
  readonly signal?: AbortSignal;
}

export interface ProjectInfraDestroyRequest extends ProjectInfraOperationRequest {
  readonly confirmation: InfraDestroyRequest['confirmation'];
  readonly persistence: InfraDestroyRequest['persistence'];
}

export interface ProjectInfraLifecycle {
  destroyAsync(request: ProjectInfraDestroyRequest): Promise<InfraDestroyOperationResult>;
  downAsync(request: ProjectInfraOperationRequest): Promise<InfraDownOperationResult>;
  generateAsync(request: ProjectInfraOperationRequest): Promise<InfraGenerateOperationResult>;
  outputsAsync(request: ProjectInfraOperationRequest): Promise<InfraOutputsOperationResult>;
  planAsync(request: ProjectInfraOperationRequest): Promise<InfraPlanOperationResult>;
  statusAsync(request: ProjectInfraOperationRequest): Promise<InfraStatusOperationResult>;
  upAsync(request: ProjectInfraOperationRequest): Promise<InfraUpOperationResult>;
  validateAsync(request: ProjectInfraOperationRequest): Promise<InfraValidateOperationResult>;
}

export interface CreateProjectInfraLifecycleOptions {
  readonly services?: Partial<InfraCommandServices>;
}
