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
  /** Explicit, potentially incomplete canonical environment input from the interactive starter. */
  readonly environment?: DeepPartial<InfraEnvironmentSpec>;
  /** Package names already present in the generated project, when the caller knows them. */
  readonly availablePackages?: readonly string[];
}

export type StarterPackageAvailability = 'available' | 'unavailable' | 'unknown';

export interface StarterProviderChoice {
  readonly id: InfraAdapterId;
  readonly packageName: string;
  readonly kind: 'compute' | 'runtime' | 'serverless' | 'service';
  readonly configVersion: number;
  readonly capabilities: readonly InfraCapability[];
  readonly dependencies: readonly InfraCapability[];
  readonly packageAvailability: StarterPackageAvailability;
}

export interface StarterProviderCapabilityGroup {
  readonly capability: InfraCapability;
  readonly providers: readonly StarterProviderChoice[];
}

export interface StarterRuntimeCompatibility {
  readonly runtime: InfraRuntimeProviderId;
  readonly compatibleComputeProviders: readonly InfraAdapterId[];
  readonly selectedComputeProvider?: InfraAdapterId;
  readonly compatible: boolean;
}

export interface StarterInfrastructureDiagnostic {
  readonly code:
    'missing-required-input' | 'unknown-provider' | 'invalid-infrastructure-configuration';
  readonly path: string;
  readonly message: string;
}

export interface StarterInfrastructurePlan {
  readonly mode: 'none' | 'configured' | 'incomplete';
  readonly providerGroups: readonly StarterProviderCapabilityGroup[];
  readonly packageDependencies: readonly string[];
  readonly runtimeCompatibility?: StarterRuntimeCompatibility;
  readonly configuration?: InfraEnvironmentSpec;
  readonly diagnostics: readonly StarterInfrastructureDiagnostic[];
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
