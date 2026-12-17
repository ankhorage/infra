import type {
  InfraAdapterId,
  InfraCapability,
  InfraEnvironmentSpec,
  InfraRuntimeProviderId,
} from '@ankhorage/contracts/infra';

type DeepPartial<Value> = Value extends readonly (infer Item)[]
  ? readonly DeepPartial<Item>[]
  : Value extends object
    ? { readonly [Key in keyof Value]?: DeepPartial<Value[Key]> }
    : Value;

export interface StarterInfrastructureInput {
  /** Package names already present in the generated project, when the caller knows them. */
  readonly availablePackages?: readonly string[];
  /** Explicit, potentially incomplete canonical environment input from the interactive starter. */
  readonly environment?: DeepPartial<InfraEnvironmentSpec>;
}

export type StarterPackageAvailability = 'available' | 'unavailable' | 'unknown';

export interface StarterProviderChoice {
  readonly capabilities: readonly InfraCapability[];
  readonly configVersion: number;
  readonly dependencies: readonly InfraCapability[];
  readonly id: InfraAdapterId;
  readonly kind: 'compute' | 'runtime' | 'serverless' | 'service';
  readonly packageAvailability: StarterPackageAvailability;
  readonly packageName: string;
}

export interface StarterProviderCapabilityGroup {
  readonly capability: InfraCapability;
  readonly providers: readonly StarterProviderChoice[];
}

export interface StarterRuntimeCompatibility {
  readonly compatible: boolean;
  readonly compatibleComputeProviders: readonly InfraAdapterId[];
  readonly runtime: InfraRuntimeProviderId;
  readonly selectedComputeProvider?: InfraAdapterId;
}

export interface StarterInfrastructureDiagnostic {
  readonly code:
    'invalid-infrastructure-configuration' | 'missing-required-input' | 'unknown-provider';
  readonly message: string;
  readonly path: string;
}

export interface StarterInfrastructurePlan {
  readonly diagnostics: readonly StarterInfrastructureDiagnostic[];
  readonly mode: 'configured' | 'incomplete' | 'none';
  readonly packageDependencies: readonly string[];
  readonly providerGroups: readonly StarterProviderCapabilityGroup[];
  readonly configuration?: InfraEnvironmentSpec;
  readonly runtimeCompatibility?: StarterRuntimeCompatibility;
}

/** One published provider package required by a validated standalone configuration. */
export interface StarterProviderPackageIdentity {
  readonly name: string;
  readonly version: string;
}

/** Resolve an exact published provider version through the caller's package-management boundary. */
export type ResolveStarterPackageVersionAsync = (packageName: string) => Promise<string>;

/** Input for materializing an Infra-owned standalone configuration artifact. */
export interface MaterializeStarterInfrastructureInput extends StarterInfrastructureInput {
  readonly targetDirectory: string;
  readonly resolvePackageVersionAsync?: ResolveStarterPackageVersionAsync;
}

/** Result of materializing one validated standalone infrastructure configuration. */
export interface StarterInfrastructureMaterialization {
  readonly files: readonly string[];
  readonly packageDependencies: readonly StarterProviderPackageIdentity[];
}
