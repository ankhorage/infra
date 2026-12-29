import type { Capability } from '@ankhorage/contracts/capability';
import type { AppEnvironmentId } from '@ankhorage/contracts/environments';
import type {
  InfraEnvironmentSpec,
  InfraGeneratedArtifact,
  InfraLedger,
  InfraOutput,
} from '@ankhorage/contracts/infra';

import type {
  InfraDestroyOperationRequest,
  InfraDestroyOperationResult,
  InfraDownOperationResult,
  InfraGenerateOperationResult,
  InfraOperationRequest,
  InfraOrchestrationDependencies,
  InfraOutputsOperationResult,
  InfraPlanOperationResult,
  InfraStatusOperationResult,
  InfraStoredState,
  InfraUpOperationResult,
  InfraValidateOperationResult,
} from './infraOrchestration.js';
import type { InfraArtifactWriteResult, ResolvedInfraProject } from './infraProject.js';

type InfraCommandName =
  'destroy' | 'down' | 'generate' | 'outputs' | 'plan' | 'status' | 'up' | 'validate';

export interface InfraCommandContext {
  readonly cwd: string;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly version: string;
  writeStderr(text: string): void;
  writeStdout(text: string): void;
}

export interface InfraCommandRunResult {
  readonly exitCode: number;
}

export interface ParsedInfraArguments {
  readonly deleteResources: readonly string[];
  readonly format: 'env' | 'human' | 'json';
  readonly confirmation?: string;
  readonly environment?: AppEnvironmentId;
  readonly projectId?: string;
  readonly servicesOnly?: boolean;
}

export interface InfraCommandRunRequest {
  readonly arguments: ParsedInfraArguments;
  readonly context: InfraCommandContext;
}

type InfraCommandImplementation = (
  request: InfraCommandRunRequest,
  services: InfraCommandServices,
) => Promise<InfraCommandRunResult>;

export interface InfraCommandDefinition {
  readonly capability: Capability['id'];
  readonly path: readonly [InfraCommandName];
  readonly run: InfraCommandImplementation;
  readonly standaloneName: InfraCommandName;
  readonly summary: string;
}

export interface InfraCommandInvocation {
  readonly argv: readonly string[];
  readonly command: InfraCommandDefinition;
  readonly context: InfraCommandContext;
}

export interface InfraLifecycleOperations {
  readonly destroy: (
    request: InfraDestroyOperationRequest,
    dependencies: InfraOrchestrationDependencies,
  ) => Promise<InfraDestroyOperationResult>;
  readonly down: (
    request: InfraOperationRequest,
    dependencies: InfraOrchestrationDependencies,
  ) => Promise<InfraDownOperationResult>;
  readonly generate: (
    request: InfraOperationRequest,
    dependencies: InfraOrchestrationDependencies,
  ) => Promise<InfraGenerateOperationResult>;
  readonly outputs: (request: InfraOperationRequest) => InfraOutputsOperationResult;
  readonly plan: (
    request: InfraOperationRequest,
    dependencies: InfraOrchestrationDependencies,
  ) => Promise<InfraPlanOperationResult>;
  readonly status: (
    request: InfraOperationRequest,
    dependencies: InfraOrchestrationDependencies,
  ) => Promise<InfraStatusOperationResult>;
  readonly up: (
    request: InfraOperationRequest,
    dependencies: InfraOrchestrationDependencies,
  ) => Promise<InfraUpOperationResult>;
  readonly validate: (
    request: InfraOperationRequest,
    dependencies: InfraOrchestrationDependencies,
  ) => Promise<InfraValidateOperationResult>;
}

interface InfraDependencyScope {
  readonly environment: AppEnvironmentId;
  readonly projectPath: string;
}

export interface InfraCommandServices {
  readonly operations: InfraLifecycleOperations;
  readonly createDependencies: (
    context: InfraCommandContext,
    scope: InfraDependencyScope,
  ) => InfraOrchestrationDependencies;
  readonly readState: (
    projectPath: string,
    environment: AppEnvironmentId,
  ) => Promise<InfraStoredState | null>;
  readonly removeCredentials: (projectPath: string, environment: AppEnvironmentId) => Promise<void>;
  readonly removeState: (projectPath: string, environment: AppEnvironmentId) => Promise<void>;
  readonly resolveProject: (options: {
    readonly cwd: string;
    readonly projectId?: string;
  }) => Promise<ResolvedInfraProject>;
  readonly writeArtifacts: (
    projectPath: string,
    artifacts: readonly InfraGeneratedArtifact[],
    previous: InfraLedger | undefined,
  ) => Promise<InfraArtifactWriteResult>;
  readonly writeEnvironmentOutputs: (
    projectPath: string,
    environment: AppEnvironmentId,
    outputs: readonly InfraOutput[],
  ) => Promise<void>;
  readonly writeState: (projectPath: string, state: InfraStoredState) => Promise<void>;
}

export interface RunInfraCommandOptions {
  readonly services?: Partial<InfraCommandServices>;
}

export interface CreateInfraRuntimeProviderOptions {
  readonly runCommandImpl?: RunInfraCommandImpl;
  readonly services?: Partial<InfraCommandServices>;
}

export type RunInfraCommandImpl = (
  request: InfraCommandInvocation,
  options?: RunInfraCommandOptions,
) => Promise<InfraCommandRunResult>;

export interface PreparedInfraCommandOperation {
  readonly dependencies: InfraOrchestrationDependencies;
  readonly desired: InfraEnvironmentSpec;
  readonly operation: InfraOperationRequest;
  readonly project: ResolvedInfraProject;
  readonly state: InfraStoredState | null;
}
