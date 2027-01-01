# Public API

## createEnvironmentInfraCredentialPort

Kind: `function`
Module: `src/features/environment-lifecycle/adapters/outbound/createEnvironmentInfraCredentialPort.ts`
Source: `src/features/environment-lifecycle/adapters/outbound/createEnvironmentInfraCredentialPort.ts:11:1`

Resolve execution-only control-plane credentials from exact-name or prefixed environment data.

### Signatures

- `(environment: Readonly<Record<string, string | undefined>>) => import("@ankhorage/contracts").InfraCredentialPort`
  - environment: `Readonly<Record<string, string | undefined>>`
  - returns: `import("@ankhorage/contracts").InfraCredentialPort`

## createEnvironmentInfraSecretPort

Kind: `function`
Module: `src/features/environment-lifecycle/adapters/outbound/createEnvironmentInfraSecretPort.ts`
Source: `src/features/environment-lifecycle/adapters/outbound/createEnvironmentInfraSecretPort.ts:7:1`

Resolve explicitly addressed secret values from environment data without serializing them.

### Signatures

- `(environment: Readonly<Record<string, string | undefined>>) => { resolveAsync(reference: import("@ankhorage/contracts").InfraSecretReference): Promise<import("@ankhorage/contracts").InfraResult<string>>; }`
  - environment: `Readonly<Record<string, string | undefined>>`
  - returns: `{ resolveAsync(reference: import("@ankhorage/contracts").InfraSecretReference): Promise<import("@ankhorage/contracts").InfraResult<string>>; }`

## createNodeInfraAdapterPackageResolver

Kind: `function`
Module: `src/features/environment-lifecycle/adapters/outbound/createNodeInfraAdapterPackageResolver.ts`
Source: `src/features/environment-lifecycle/adapters/outbound/createNodeInfraAdapterPackageResolver.ts:8:1`

Load catalog-selected adapters from the consumer project's installed packages.

### Signatures

- `(projectPath?: string) => InfraAdapterPackageResolver`
  - projectPath: `string` (optional)
  - returns: `InfraAdapterPackageResolver`

## destroyInfraEnvironmentAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/destroyInfraEnvironmentAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/destroyInfraEnvironmentAsync.ts:18:1`

Destroy exact owned resources in reverse dependency order behind explicit scope confirmation.

### Signatures

- `(request: InfraDestroyOperationRequest, dependencies: InfraOrchestrationDependencies) => Promise<InfraDestroyOperationResult>`
  - dependencies: `InfraOrchestrationDependencies`
  - request: `InfraDestroyOperationRequest`
  - returns: `Promise<InfraDestroyOperationResult>`

## downInfraEnvironmentAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/downInfraEnvironmentAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/downInfraEnvironmentAsync.ts:18:1`

Reversibly suspend services and runtime while retaining compute and persistent data.

### Signatures

- `(request: InfraOperationRequest, dependencies: InfraOrchestrationDependencies) => Promise<InfraDownOperationResult>`
  - dependencies: `InfraOrchestrationDependencies`
  - request: `InfraOperationRequest`
  - returns: `Promise<InfraDownOperationResult>`

## generateInfraEnvironmentAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/generateInfraEnvironmentAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/generateInfraEnvironmentAsync.ts:18:1`

Generate deterministic review artifacts without mutating local or remote infrastructure.

### Signatures

- `(request: InfraOperationRequest, dependencies: InfraOrchestrationDependencies) => Promise<InfraGenerateOperationResult>`
  - dependencies: `InfraOrchestrationDependencies`
  - request: `InfraOperationRequest`
  - returns: `Promise<InfraGenerateOperationResult>`

## getInfraEnvironmentOutputs

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/getInfraEnvironmentOutputs.ts`
Source: `src/features/environment-lifecycle/application/use-cases/getInfraEnvironmentOutputs.ts:8:1`

Return only safe serialized public outputs and secret references from the canonical ledger.

### Signatures

- `(request: InfraOperationRequest) => InfraOutputsOperationResult`
  - request: `InfraOperationRequest`
  - returns: `InfraOutputsOperationResult`

## InfraAdapterPackageModule

Kind: `type`
Module: `src/features/environment-lifecycle/application/ports/outbound/infraAdapterPackage.ts`
Source: `src/features/environment-lifecycle/application/ports/outbound/infraAdapterPackage.ts:7:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| createInfraAdapter | property | `() => unknown` | yes |  |
| infraAdapterDescriptor | property | `InfraAdapterDescriptor` | yes |  |

## InfraAdapterPackageResolver

Kind: `type`
Module: `src/features/environment-lifecycle/application/ports/outbound/infraAdapterPackage.ts`
Source: `src/features/environment-lifecycle/application/ports/outbound/infraAdapterPackage.ts:3:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| loadAsync | method | `(packageName: string) => Promise<unknown>` | yes |  |

## InfraDestroyOperationRequest

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:100:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| confirmation | property | `{ readonly environment: AppEnvironmentId; readonly projectId: string; }` | yes |  |
| dataSources | property | `DataSourceRegistry \| undefined` | no |  |
| environment | property | `string \| undefined` | no |  |
| manifest | property | `InfraManifest` | yes |  |
| persistence | property | `{ readonly confirmedResources: readonly import("@ankhorage/contracts").InfraResourceIdentity[]; readonly policy: "delete"; } \| { readonly policy: "retain"; }` | yes |  |
| previous | property | `InfraLedger \| undefined` | no |  |
| previousDesired | property | `InfraEnvironmentSpec \| undefined` | no |  |
| projectId | property | `string` | yes |  |
| serverlessEntry | property | `string \| undefined` | no |  |
| servicesOnly | property | `boolean \| undefined` | no |  |
| signal | property | `AbortSignal \| undefined` | no |  |

## InfraDestroyOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:159:1`

## InfraDestroyResult

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:154:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| environment | property | `"local" \| "preview" \| "production"` | yes |  |
| ledger | property | `InfraLedger \| null` | yes |  |

## InfraDownOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:152:1`

## InfraDownResult

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:147:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| environment | property | `"local" \| "preview" \| "production"` | yes |  |
| ledger | property | `InfraLedger` | yes |  |

## InfraGenerateOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:136:1`

## InfraGenerateResult

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:130:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| artifacts | property | `readonly InfraGeneratedArtifact[]` | yes |  |
| environment | property | `"local" \| "preview" \| "production"` | yes |  |
| ledger | property | `InfraLedger` | yes |  |

## InfraOperationRequest

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:85:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| dataSources | property | `DataSourceRegistry \| undefined` | no |  |
| environment | property | `string \| undefined` | no |  |
| manifest | property | `InfraManifest` | yes |  |
| previous | property | `InfraLedger \| undefined` | no |  |
| previousDesired | property | `InfraEnvironmentSpec \| undefined` | no |  |
| projectId | property | `string` | yes |  |
| serverlessEntry | property | `string \| undefined` | no |  |
| servicesOnly | property | `boolean \| undefined` | no |  |
| signal | property | `AbortSignal \| undefined` | no |  |

## InfraOrchestrationDependencies

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:79:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| adapterResolver | property | `InfraAdapterPackageResolver` | yes |  |
| credentials | property | `import("@ankhorage/contracts").InfraCredentialPort` | yes |  |
| secrets | property | `{ resolveAsync(reference: import("@ankhorage/contracts").InfraSecretReference): Promise<InfraResult<string>>; }` | yes |  |

## InfraOutputsOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:145:1`

## InfraOutputsResult

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:140:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| environment | property | `"local" \| "preview" \| "production"` | yes |  |
| outputs | property | `readonly InfraOutput[]` | yes |  |

## InfraPlanOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:128:1`

## InfraStatusOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:138:1`

## InfraStoredState

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:65:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| desired | property | `InfraEnvironmentSpec` | yes |  |
| ledger | property | `InfraLedger` | yes |  |
| schemaVersion | property | `1` | yes |  |

## InfraUpOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:121:1`

## InfraUpRequest

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:111:1`

## InfraUpResult

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:113:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| environment | property | `"local" \| "preview" \| "production"` | yes |  |
| ledger | property | `InfraLedger` | yes |  |
| outputs | property | `readonly InfraOutput[]` | yes |  |
| resources | property | `readonly InfraOwnedResource[]` | yes |  |
| targets | property | `readonly InfraComputeTarget[]` | yes |  |

## InfraValidateOperationResult

Kind: `unknown`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:109:1`

## InfraValidateResult

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:105:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| environment | property | `"local" \| "preview" \| "production"` | yes |  |

## InfraWorkloadApiAssignment

Kind: `type`
Module: `src/types/infraWorkloadApiComposition.ts`
Source: `src/types/infraWorkloadApiComposition.ts:2:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| apiId | property | `string` | yes |  |
| workloadId | property | `string` | yes |  |

## materializeStarterInfrastructureAsync

Kind: `function`
Module: `src/features/starter-infrastructure/adapters/outbound/materializeStarterInfrastructureAsync.ts`
Source: `src/features/starter-infrastructure/adapters/outbound/materializeStarterInfrastructureAsync.ts:17:1`

Materialize one validated standalone Infra manifest without provisioning or installing providers.

### Signatures

- `(input: MaterializeStarterInfrastructureInput) => Promise<StarterInfrastructureMaterialization>`
  - input: `MaterializeStarterInfrastructureInput`
  - returns: `Promise<StarterInfrastructureMaterialization>`

## MaterializeStarterInfrastructureInput

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:71:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| availablePackages | property | `readonly string[] \| undefined` | no |  |
| environment | property | `{ readonly deployment?: { readonly compute?: { readonly provider?: "local" \| undefined; readonly workingDirectory?: string \| undefined; } \| undefined; readonly runtime?: { readonly provider?: "minikube" \| undefined; readonly cpus?: number \| undefined; readonly driver?: "docker" \| "podman" \| undefined; readonly memoryMiB?: number \| undefined; readonly profile?: string \| undefined; } \| undefined; } \| { readonly compute?: { readonly provider?: "local" \| undefined; readonly workingDirectory?: string \| undefined; } \| { readonly provider?: "hetzner" \| undefined; readonly location?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly image?: string \| undefined; readonly serverType?: string \| undefined; readonly ssh?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; } \| { readonly provider?: "ec2" \| undefined; readonly ami?: string \| undefined; readonly architecture?: "arm64" \| "x86_64" \| undefined; readonly instanceType?: string \| undefined; readonly region?: string \| undefined; readonly securityGroupIds?: readonly string[] \| undefined; readonly ssh?: { readonly authorizedCidrs?: readonly string[] \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly hostKeyFingerprint?: string \| undefined; readonly keyName?: string \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; readonly subnetId?: string \| undefined; readonly vpcId?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly iamInstanceProfile?: string \| undefined; readonly rootVolume?: { readonly deleteOnTermination?: boolean \| undefined; readonly iops?: number \| undefined; readonly sizeGiB?: number \| undefined; readonly throughputMiBps?: number \| undefined; readonly type?: "gp2" \| "gp3" \| "io1" \| "io2" \| undefined; } \| undefined; readonly tags?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly runtime?: { readonly provider?: "k3s" \| undefined; readonly topology?: { readonly agents?: number \| undefined; readonly servers?: number \| undefined; } \| undefined; readonly version?: string \| undefined; } \| undefined; } \| { readonly compute?: { readonly provider?: "local" \| undefined; readonly workingDirectory?: string \| undefined; } \| { readonly provider?: "hetzner" \| undefined; readonly location?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly image?: string \| undefined; readonly serverType?: string \| undefined; readonly ssh?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; } \| { readonly provider?: "ec2" \| undefined; readonly ami?: string \| undefined; readonly architecture?: "arm64" \| "x86_64" \| undefined; readonly instanceType?: string \| undefined; readonly region?: string \| undefined; readonly securityGroupIds?: readonly string[] \| undefined; readonly ssh?: { readonly authorizedCidrs?: readonly string[] \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly hostKeyFingerprint?: string \| undefined; readonly keyName?: string \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; readonly subnetId?: string \| undefined; readonly vpcId?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly iamInstanceProfile?: string \| undefined; readonly rootVolume?: { readonly deleteOnTermination?: boolean \| undefined; readonly iops?: number \| undefined; readonly sizeGiB?: number \| undefined; readonly throughputMiBps?: number \| undefined; readonly type?: "gp2" \| "gp3" \| "io1" \| "io2" \| undefined; } \| undefined; readonly tags?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly runtime?: { readonly provider?: "docker-compose" \| undefined; readonly projectName?: string \| undefined; } \| undefined; } \| { readonly runtime?: { readonly provider?: "workers" \| undefined; readonly apiRoutes?: readonly string[] \| undefined; readonly assets?: { readonly directory?: string \| undefined; } \| undefined; readonly compatibilityDate?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly accountId?: string \| undefined; readonly crons?: readonly string[] \| undefined; readonly domain?: string \| undefined; readonly name?: string \| undefined; readonly secrets?: { readonly [x: string]: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| undefined; readonly vars?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly compute?: undefined \| undefined; } \| undefined; readonly auth?: { readonly provider?: "supabase" \| undefined; readonly flow?: { readonly postSignInRoute?: string \| undefined; readonly signInRoute?: string \| undefined; readonly forgotPasswordRoute?: string \| undefined; readonly otpRoute?: string \| undefined; readonly signOutRoute?: string \| undefined; readonly signUpRoute?: string \| undefined; readonly unauthorizedRoute?: string \| undefined; } \| undefined; readonly oauth?: { readonly callbackRoute?: string \| undefined; readonly enabled?: boolean \| undefined; readonly providers?: readonly { readonly id?: "apple" \| "azure" \| "bitbucket" \| "discord" \| "facebook" \| "figma" \| "github" \| "gitlab" \| "google" \| "kakao" \| "keycloak" \| "linkedin" \| "notion" \| "slack" \| "spotify" \| "twitch" \| "twitter" \| "workos" \| "zoom" \| { readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| undefined; readonly credentialsRef?: import("@ankhorage/contracts").SecretRef \| undefined; readonly enabled?: boolean \| undefined; readonly icon?: { readonly name?: string \| undefined; readonly provider?: string \| undefined; readonly source?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| { readonly source?: { readonly mediaId?: string \| undefined; } \| undefined; readonly name?: never \| undefined; readonly provider?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| undefined; readonly label?: string \| undefined; readonly queryParams?: { readonly [x: string]: string \| undefined; } \| undefined; readonly scopes?: readonly string[] \| undefined; }[] \| undefined; } \| undefined; readonly profile?: { readonly fields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "avatarUrl")[] \| undefined; readonly createStrategy?: import("@ankhorage/contracts").AuthProfileCreateStrategy \| undefined; readonly primaryKey?: import("@ankhorage/contracts").AuthProfilePrimaryKeyStrategy \| undefined; readonly table?: string \| undefined; readonly updateStrategy?: import("@ankhorage/contracts").AuthProfileUpdateStrategy \| undefined; } \| undefined; readonly scope?: import("@ankhorage/contracts").AuthScope \| undefined; readonly signIn?: { readonly identifiers?: readonly ("email" \| "username" \| "phone")[] \| undefined; } \| undefined; readonly signUp?: { readonly requiredFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly optionalFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly signUpPolicy?: import("@ankhorage/contracts").AuthSignUpPolicy \| undefined; } \| undefined; } \| { readonly provider?: "neon" \| undefined; readonly flow?: { readonly postSignInRoute?: string \| undefined; readonly signInRoute?: string \| undefined; readonly forgotPasswordRoute?: string \| undefined; readonly otpRoute?: string \| undefined; readonly signOutRoute?: string \| undefined; readonly signUpRoute?: string \| undefined; readonly unauthorizedRoute?: string \| undefined; } \| undefined; readonly oauth?: { readonly callbackRoute?: string \| undefined; readonly enabled?: boolean \| undefined; readonly providers?: readonly { readonly id?: "apple" \| "azure" \| "bitbucket" \| "discord" \| "facebook" \| "figma" \| "github" \| "gitlab" \| "google" \| "kakao" \| "keycloak" \| "linkedin" \| "notion" \| "slack" \| "spotify" \| "twitch" \| "twitter" \| "workos" \| "zoom" \| { readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| undefined; readonly credentialsRef?: import("@ankhorage/contracts").SecretRef \| undefined; readonly enabled?: boolean \| undefined; readonly icon?: { readonly name?: string \| undefined; readonly provider?: string \| undefined; readonly source?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| { readonly source?: { readonly mediaId?: string \| undefined; } \| undefined; readonly name?: never \| undefined; readonly provider?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| undefined; readonly label?: string \| undefined; readonly queryParams?: { readonly [x: string]: string \| undefined; } \| undefined; readonly scopes?: readonly string[] \| undefined; }[] \| undefined; } \| undefined; readonly profile?: { readonly fields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "avatarUrl")[] \| undefined; readonly createStrategy?: import("@ankhorage/contracts").AuthProfileCreateStrategy \| undefined; readonly primaryKey?: import("@ankhorage/contracts").AuthProfilePrimaryKeyStrategy \| undefined; readonly table?: string \| undefined; readonly updateStrategy?: import("@ankhorage/contracts").AuthProfileUpdateStrategy \| undefined; } \| undefined; readonly scope?: import("@ankhorage/contracts").AuthScope \| undefined; readonly signIn?: { readonly identifiers?: readonly ("email" \| "username" \| "phone")[] \| undefined; } \| undefined; readonly signUp?: { readonly requiredFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly optionalFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly signUpPolicy?: import("@ankhorage/contracts").AuthSignUpPolicy \| undefined; } \| undefined; } \| { readonly provider?: "cognito" \| undefined; readonly clientId?: string \| undefined; readonly region?: string \| undefined; readonly userPoolId?: string \| undefined; readonly hostedDomain?: string \| undefined; readonly providers?: { readonly [x: string]: string \| undefined; } \| undefined; readonly redirectUris?: readonly string[] \| undefined; readonly scopes?: readonly string[] \| undefined; readonly flow?: { readonly postSignInRoute?: string \| undefined; readonly signInRoute?: string \| undefined; readonly forgotPasswordRoute?: string \| undefined; readonly otpRoute?: string \| undefined; readonly signOutRoute?: string \| undefined; readonly signUpRoute?: string \| undefined; readonly unauthorizedRoute?: string \| undefined; } \| undefined; readonly profile?: { readonly fields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "avatarUrl")[] \| undefined; readonly createStrategy?: import("@ankhorage/contracts").AuthProfileCreateStrategy \| undefined; readonly primaryKey?: import("@ankhorage/contracts").AuthProfilePrimaryKeyStrategy \| undefined; readonly table?: string \| undefined; readonly updateStrategy?: import("@ankhorage/contracts").AuthProfileUpdateStrategy \| undefined; } \| undefined; readonly scope?: import("@ankhorage/contracts").AuthScope \| undefined; readonly signIn?: { readonly identifiers?: readonly ("email" \| "username" \| "phone")[] \| undefined; } \| undefined; readonly signUp?: { readonly requiredFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly optionalFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly signUpPolicy?: import("@ankhorage/contracts").AuthSignUpPolicy \| undefined; } \| undefined; } \| undefined; readonly authz?: { readonly provider?: "cerbos" \| undefined; readonly kind?: "ABAC" \| "RBAC" \| undefined; readonly policies?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly database?: { readonly provider?: "supabase" \| undefined; readonly backup?: { readonly mode?: "scheduled" \| undefined; readonly target?: { readonly bucket?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; readonly region?: string \| undefined; readonly forcePathStyle?: boolean \| undefined; } \| undefined; readonly intervalHours?: number \| undefined; } \| undefined; readonly tier?: "dev" \| "prod" \| undefined; } \| { readonly provider?: "neon" \| undefined; readonly project?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly name?: string \| undefined; readonly regionId?: string \| undefined; } \| undefined; readonly branch?: { readonly name?: string \| undefined; } \| undefined; readonly connection?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| undefined; readonly database?: { readonly name?: string \| undefined; } \| undefined; readonly role?: { readonly name?: string \| undefined; } \| undefined; } \| undefined; readonly graphDatabase?: { readonly provider?: "neo4j" \| undefined; readonly credentials?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; } \| { readonly provider?: "neptune" \| undefined; readonly credentials?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; } \| { readonly provider?: "hydradb" \| undefined; readonly credentials?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; readonly cypherEngine?: "datafusion" \| undefined; readonly mutationAtomicity?: "statement" \| undefined; } \| undefined; readonly mail?: { readonly transport?: "capture" \| undefined; } \| { readonly credentials?: { readonly password?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly username?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; } \| undefined; readonly encryption?: "implicit-tls" \| "starttls" \| undefined; readonly host?: string \| undefined; readonly port?: number \| undefined; readonly sender?: { readonly address?: string \| undefined; readonly name?: string \| undefined; } \| undefined; readonly transport?: "smtp" \| undefined; } \| undefined; readonly networking?: { readonly domain?: string \| undefined; readonly publicBaseUrl?: string \| undefined; readonly tls?: { readonly contactEmail?: string \| undefined; readonly mode?: "acme-http-01" \| undefined; } \| undefined; } \| undefined; readonly objectStorage?: { readonly provider?: "supabase" \| undefined; readonly backend?: { readonly bucket?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; readonly region?: string \| undefined; readonly forcePathStyle?: boolean \| undefined; } \| undefined; readonly buckets?: { readonly [x: string]: true \| undefined; } \| undefined; } \| { readonly provider?: "r2" \| undefined; readonly accountId?: string \| undefined; readonly buckets?: { readonly [x: string]: true \| undefined; } \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly provider?: "s3" \| undefined; readonly bucket?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly region?: string \| undefined; } \| undefined; readonly requestBudget?: { readonly limit?: number \| undefined; readonly minIntervalMs?: number \| undefined; readonly timeoutMs?: number \| undefined; readonly windowMs?: number \| undefined; } \| undefined; readonly secretStore?: { readonly provider?: "supabase-vault" \| undefined; readonly schema?: string \| undefined; } \| undefined; readonly workloads?: { readonly [x: string]: { readonly artifact?: { readonly image?: string \| undefined; readonly kind?: "image" \| undefined; } \| undefined; readonly id?: string \| undefined; readonly apis?: { readonly apiIds?: { readonly [x: string]: true \| undefined; } \| undefined; } \| undefined; readonly args?: readonly string[] \| undefined; readonly command?: readonly string[] \| undefined; readonly dependsOn?: { readonly [x: string]: true \| undefined; } \| undefined; readonly environment?: { readonly [x: string]: { readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; } \| { readonly kind?: "template" \| undefined; readonly segments?: readonly ({ readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; })[] \| undefined; } \| undefined; } \| undefined; readonly exposure?: "internal" \| "public" \| undefined; readonly files?: { readonly [x: string]: { readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; } \| { readonly kind?: "template" \| undefined; readonly segments?: readonly ({ readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; })[] \| undefined; } \| undefined; } \| undefined; readonly health?: { readonly failureThreshold?: number \| undefined; readonly intervalSeconds?: number \| undefined; readonly timeoutSeconds?: number \| undefined; readonly command?: readonly string[] \| undefined; readonly kind?: "command" \| undefined; } \| { readonly failureThreshold?: number \| undefined; readonly intervalSeconds?: number \| undefined; readonly timeoutSeconds?: number \| undefined; readonly kind?: "http" \| undefined; readonly path?: string \| undefined; readonly port?: number \| undefined; } \| { readonly failureThreshold?: number \| undefined; readonly intervalSeconds?: number \| undefined; readonly timeoutSeconds?: number \| undefined; readonly kind?: "tcp" \| undefined; readonly port?: number \| undefined; } \| undefined; readonly persistence?: { readonly [x: string]: { readonly id?: string \| undefined; readonly mountPath?: string \| undefined; readonly retention?: "retain" \| "delete-on-destroy" \| undefined; readonly sizeGiB?: number \| undefined; readonly seed?: "image" \| undefined; } \| undefined; } \| undefined; readonly ports?: { readonly [x: string]: { readonly port?: number \| undefined; readonly protocol?: "tcp" \| "udp" \| undefined; readonly publishedPort?: number \| undefined; } \| undefined; } \| undefined; readonly replicas?: number \| undefined; readonly resources?: { readonly cpuMillis?: number \| undefined; readonly memoryMiB?: number \| undefined; } \| undefined; } \| undefined; } \| undefined; } \| undefined` | no |  |
| resolvePackageVersionAsync | property | `ResolveStarterPackageVersionAsync \| undefined` | no |  |
| targetDirectory | property | `string` | yes |  |

## orderInfraPlanActions

Kind: `function`
Module: `src/features/environment-lifecycle/domain/orderInfraPlanActions.ts`
Source: `src/features/environment-lifecycle/domain/orderInfraPlanActions.ts:8:1`

Order plan actions dependency-first and reject duplicate owners or dependency cycles.

### Signatures

- `(actions: readonly InfraPlanAction[]) => InfraResult<readonly InfraPlanAction[]>`
  - actions: `readonly InfraPlanAction[]`
  - returns: `InfraResult<readonly InfraPlanAction[]>`

## planInfraEnvironmentAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/planInfraEnvironmentAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/planInfraEnvironmentAsync.ts:16:1`

Aggregate a side-effect-free dependency-ordered plan from all selected adapters.

### Signatures

- `(request: InfraOperationRequest, dependencies: InfraOrchestrationDependencies) => Promise<InfraPlanOperationResult>`
  - dependencies: `InfraOrchestrationDependencies`
  - request: `InfraOperationRequest`
  - returns: `Promise<InfraPlanOperationResult>`

## planStarterInfrastructure

Kind: `function`
Module: `src/features/starter-infrastructure/domain/planStarterInfrastructure.ts`
Source: `src/features/starter-infrastructure/domain/planStarterInfrastructure.ts:22:1`

Plan catalog-backed starter infrastructure without loading adapters or inferring provider values.

### Signatures

- `(input?: StarterInfrastructureInput) => StarterInfrastructurePlan`
  - input: `StarterInfrastructureInput` (optional)
  - returns: `StarterInfrastructurePlan`

## PreparedInfraOperation

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:71:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| adapters | property | `ResolvedInfraAdapters` | yes |  |
| compute | property | `InfraComputeSnapshot` | yes |  |
| context | property | `InfraExecutionContext` | yes |  |
| environment | property | `ResolvedInfraEnvironment<ComputeInfraEnvironmentSpec>` | yes |  |
| runtimeDesired | property | `InfraRuntimeDesiredState<"minikube" \| "k3s" \| "docker-compose">` | yes |  |

## ResolvedInfraAdapters

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:54:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| compute | property | `InfraComputeAdapter<import("@ankhorage/contracts").InfraComputeProviderId>` | yes |  |
| runtime | property | `InfraRuntimeAdapter<"minikube" \| "k3s" \| "docker-compose">` | yes |  |
| services | property | `readonly InfraServiceAdapter[]` | yes |  |

## ResolvedInfraEnvironment

Kind: `type`
Module: `src/types/infraOrchestration.ts`
Source: `src/types/infraOrchestration.ts:39:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| desired | property | `Desired` | yes |  |
| id | property | `"local" \| "preview" \| "production"` | yes |  |
| manifest | property | `InfraManifest` | yes |  |

## resolveInfraAdaptersAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/resolveInfraAdaptersAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/resolveInfraAdaptersAsync.ts:24:1`

Resolve exactly the selected provider packages and validate their public adapter boundaries.

### Signatures

- `(environment: InfraEnvironmentSpec, resolver: InfraAdapterPackageResolver) => Promise<InfraResult<ResolvedInfraAdapters>>`
  - environment: `InfraEnvironmentSpec`
  - resolver: `InfraAdapterPackageResolver`
  - returns: `Promise<InfraResult<ResolvedInfraAdapters>>`

## resolveInfraEnvironment

Kind: `function`
Module: `src/features/environment-lifecycle/domain/resolveInfraEnvironment.ts`
Source: `src/features/environment-lifecycle/domain/resolveInfraEnvironment.ts:10:1`

Resolve one explicitly configured environment while keeping local as the only safe default.

### Signatures

- `(request: InfraEnvironmentResolutionRequest) => InfraResult<ResolvedInfraEnvironment<import("@ankhorage/contracts").InfraEnvironmentSpec>>`
  - request: `InfraEnvironmentResolutionRequest`
  - returns: `InfraResult<ResolvedInfraEnvironment<import("@ankhorage/contracts").InfraEnvironmentSpec>>`

## resolveInfraWorkloadApiComposition

Kind: `function`
Module: `src/features/environment-lifecycle/domain/resolveInfraWorkloadApiComposition.ts`
Source: `src/features/environment-lifecycle/domain/resolveInfraWorkloadApiComposition.ts:11:1`

Resolve internal API declarations to exactly one declared workload without selecting HTTP transport.

### Signatures

- `(manifest: InfraManifest, workloads: readonly InfraWorkloadSpec[]) => InfraResult<readonly InfraWorkloadApiAssignment[]>`
  - manifest: `InfraManifest`
  - workloads: `readonly InfraWorkloadSpec[]`
  - returns: `InfraResult<readonly InfraWorkloadApiAssignment[]>`

## ResolveStarterPackageVersionAsync

Kind: `unknown`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:68:1`

## StarterInfrastructureDiagnostic

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:45:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| code | property | `"invalid-infrastructure-configuration" \| "missing-required-input" \| "unknown-provider"` | yes |  |
| message | property | `string` | yes |  |
| path | property | `string` | yes |  |

## StarterInfrastructureInput

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:14:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| availablePackages | property | `readonly string[] \| undefined` | no |  |
| environment | property | `{ readonly deployment?: { readonly compute?: { readonly provider?: "local" \| undefined; readonly workingDirectory?: string \| undefined; } \| undefined; readonly runtime?: { readonly provider?: "minikube" \| undefined; readonly cpus?: number \| undefined; readonly driver?: "docker" \| "podman" \| undefined; readonly memoryMiB?: number \| undefined; readonly profile?: string \| undefined; } \| undefined; } \| { readonly compute?: { readonly provider?: "local" \| undefined; readonly workingDirectory?: string \| undefined; } \| { readonly provider?: "hetzner" \| undefined; readonly location?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly image?: string \| undefined; readonly serverType?: string \| undefined; readonly ssh?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; } \| { readonly provider?: "ec2" \| undefined; readonly ami?: string \| undefined; readonly architecture?: "arm64" \| "x86_64" \| undefined; readonly instanceType?: string \| undefined; readonly region?: string \| undefined; readonly securityGroupIds?: readonly string[] \| undefined; readonly ssh?: { readonly authorizedCidrs?: readonly string[] \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly hostKeyFingerprint?: string \| undefined; readonly keyName?: string \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; readonly subnetId?: string \| undefined; readonly vpcId?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly iamInstanceProfile?: string \| undefined; readonly rootVolume?: { readonly deleteOnTermination?: boolean \| undefined; readonly iops?: number \| undefined; readonly sizeGiB?: number \| undefined; readonly throughputMiBps?: number \| undefined; readonly type?: "gp2" \| "gp3" \| "io1" \| "io2" \| undefined; } \| undefined; readonly tags?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly runtime?: { readonly provider?: "k3s" \| undefined; readonly topology?: { readonly agents?: number \| undefined; readonly servers?: number \| undefined; } \| undefined; readonly version?: string \| undefined; } \| undefined; } \| { readonly compute?: { readonly provider?: "local" \| undefined; readonly workingDirectory?: string \| undefined; } \| { readonly provider?: "hetzner" \| undefined; readonly location?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly image?: string \| undefined; readonly serverType?: string \| undefined; readonly ssh?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; } \| { readonly provider?: "ec2" \| undefined; readonly ami?: string \| undefined; readonly architecture?: "arm64" \| "x86_64" \| undefined; readonly instanceType?: string \| undefined; readonly region?: string \| undefined; readonly securityGroupIds?: readonly string[] \| undefined; readonly ssh?: { readonly authorizedCidrs?: readonly string[] \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly hostKeyFingerprint?: string \| undefined; readonly keyName?: string \| undefined; readonly port?: number \| undefined; readonly user?: string \| undefined; } \| undefined; readonly subnetId?: string \| undefined; readonly vpcId?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly iamInstanceProfile?: string \| undefined; readonly rootVolume?: { readonly deleteOnTermination?: boolean \| undefined; readonly iops?: number \| undefined; readonly sizeGiB?: number \| undefined; readonly throughputMiBps?: number \| undefined; readonly type?: "gp2" \| "gp3" \| "io1" \| "io2" \| undefined; } \| undefined; readonly tags?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly runtime?: { readonly provider?: "docker-compose" \| undefined; readonly projectName?: string \| undefined; } \| undefined; } \| { readonly runtime?: { readonly provider?: "workers" \| undefined; readonly apiRoutes?: readonly string[] \| undefined; readonly assets?: { readonly directory?: string \| undefined; } \| undefined; readonly compatibilityDate?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly accountId?: string \| undefined; readonly crons?: readonly string[] \| undefined; readonly domain?: string \| undefined; readonly name?: string \| undefined; readonly secrets?: { readonly [x: string]: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| undefined; readonly vars?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly compute?: undefined \| undefined; } \| undefined; readonly auth?: { readonly provider?: "supabase" \| undefined; readonly flow?: { readonly postSignInRoute?: string \| undefined; readonly signInRoute?: string \| undefined; readonly forgotPasswordRoute?: string \| undefined; readonly otpRoute?: string \| undefined; readonly signOutRoute?: string \| undefined; readonly signUpRoute?: string \| undefined; readonly unauthorizedRoute?: string \| undefined; } \| undefined; readonly oauth?: { readonly callbackRoute?: string \| undefined; readonly enabled?: boolean \| undefined; readonly providers?: readonly { readonly id?: "apple" \| "azure" \| "bitbucket" \| "discord" \| "facebook" \| "figma" \| "github" \| "gitlab" \| "google" \| "kakao" \| "keycloak" \| "linkedin" \| "notion" \| "slack" \| "spotify" \| "twitch" \| "twitter" \| "workos" \| "zoom" \| { readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| undefined; readonly credentialsRef?: import("@ankhorage/contracts").SecretRef \| undefined; readonly enabled?: boolean \| undefined; readonly icon?: { readonly name?: string \| undefined; readonly provider?: string \| undefined; readonly source?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| { readonly source?: { readonly mediaId?: string \| undefined; } \| undefined; readonly name?: never \| undefined; readonly provider?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| undefined; readonly label?: string \| undefined; readonly queryParams?: { readonly [x: string]: string \| undefined; } \| undefined; readonly scopes?: readonly string[] \| undefined; }[] \| undefined; } \| undefined; readonly profile?: { readonly fields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "avatarUrl")[] \| undefined; readonly createStrategy?: import("@ankhorage/contracts").AuthProfileCreateStrategy \| undefined; readonly primaryKey?: import("@ankhorage/contracts").AuthProfilePrimaryKeyStrategy \| undefined; readonly table?: string \| undefined; readonly updateStrategy?: import("@ankhorage/contracts").AuthProfileUpdateStrategy \| undefined; } \| undefined; readonly scope?: import("@ankhorage/contracts").AuthScope \| undefined; readonly signIn?: { readonly identifiers?: readonly ("email" \| "username" \| "phone")[] \| undefined; } \| undefined; readonly signUp?: { readonly requiredFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly optionalFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly signUpPolicy?: import("@ankhorage/contracts").AuthSignUpPolicy \| undefined; } \| undefined; } \| { readonly provider?: "neon" \| undefined; readonly flow?: { readonly postSignInRoute?: string \| undefined; readonly signInRoute?: string \| undefined; readonly forgotPasswordRoute?: string \| undefined; readonly otpRoute?: string \| undefined; readonly signOutRoute?: string \| undefined; readonly signUpRoute?: string \| undefined; readonly unauthorizedRoute?: string \| undefined; } \| undefined; readonly oauth?: { readonly callbackRoute?: string \| undefined; readonly enabled?: boolean \| undefined; readonly providers?: readonly { readonly id?: "apple" \| "azure" \| "bitbucket" \| "discord" \| "facebook" \| "figma" \| "github" \| "gitlab" \| "google" \| "kakao" \| "keycloak" \| "linkedin" \| "notion" \| "slack" \| "spotify" \| "twitch" \| "twitter" \| "workos" \| "zoom" \| { readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| undefined; readonly credentialsRef?: import("@ankhorage/contracts").SecretRef \| undefined; readonly enabled?: boolean \| undefined; readonly icon?: { readonly name?: string \| undefined; readonly provider?: string \| undefined; readonly source?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| { readonly source?: { readonly mediaId?: string \| undefined; } \| undefined; readonly name?: never \| undefined; readonly provider?: never \| undefined; readonly color?: string \| undefined; readonly size?: number \| string \| undefined; } \| undefined; readonly label?: string \| undefined; readonly queryParams?: { readonly [x: string]: string \| undefined; } \| undefined; readonly scopes?: readonly string[] \| undefined; }[] \| undefined; } \| undefined; readonly profile?: { readonly fields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "avatarUrl")[] \| undefined; readonly createStrategy?: import("@ankhorage/contracts").AuthProfileCreateStrategy \| undefined; readonly primaryKey?: import("@ankhorage/contracts").AuthProfilePrimaryKeyStrategy \| undefined; readonly table?: string \| undefined; readonly updateStrategy?: import("@ankhorage/contracts").AuthProfileUpdateStrategy \| undefined; } \| undefined; readonly scope?: import("@ankhorage/contracts").AuthScope \| undefined; readonly signIn?: { readonly identifiers?: readonly ("email" \| "username" \| "phone")[] \| undefined; } \| undefined; readonly signUp?: { readonly requiredFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly optionalFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly signUpPolicy?: import("@ankhorage/contracts").AuthSignUpPolicy \| undefined; } \| undefined; } \| { readonly provider?: "cognito" \| undefined; readonly clientId?: string \| undefined; readonly region?: string \| undefined; readonly userPoolId?: string \| undefined; readonly hostedDomain?: string \| undefined; readonly providers?: { readonly [x: string]: string \| undefined; } \| undefined; readonly redirectUris?: readonly string[] \| undefined; readonly scopes?: readonly string[] \| undefined; readonly flow?: { readonly postSignInRoute?: string \| undefined; readonly signInRoute?: string \| undefined; readonly forgotPasswordRoute?: string \| undefined; readonly otpRoute?: string \| undefined; readonly signOutRoute?: string \| undefined; readonly signUpRoute?: string \| undefined; readonly unauthorizedRoute?: string \| undefined; } \| undefined; readonly profile?: { readonly fields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "avatarUrl")[] \| undefined; readonly createStrategy?: import("@ankhorage/contracts").AuthProfileCreateStrategy \| undefined; readonly primaryKey?: import("@ankhorage/contracts").AuthProfilePrimaryKeyStrategy \| undefined; readonly table?: string \| undefined; readonly updateStrategy?: import("@ankhorage/contracts").AuthProfileUpdateStrategy \| undefined; } \| undefined; readonly scope?: import("@ankhorage/contracts").AuthScope \| undefined; readonly signIn?: { readonly identifiers?: readonly ("email" \| "username" \| "phone")[] \| undefined; } \| undefined; readonly signUp?: { readonly requiredFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly optionalFields?: readonly ({ readonly [x: number]: string \| undefined; readonly toString?: {} \| undefined; readonly charAt?: {} \| undefined; readonly charCodeAt?: {} \| undefined; readonly concat?: {} \| undefined; readonly indexOf?: {} \| undefined; readonly lastIndexOf?: {} \| undefined; readonly localeCompare?: {} \| undefined; readonly match?: {} \| undefined; readonly replace?: {} \| undefined; readonly search?: {} \| undefined; readonly slice?: {} \| undefined; readonly split?: {} \| undefined; readonly substring?: {} \| undefined; readonly toLowerCase?: {} \| undefined; readonly toLocaleLowerCase?: {} \| undefined; readonly toUpperCase?: {} \| undefined; readonly toLocaleUpperCase?: {} \| undefined; readonly trim?: {} \| undefined; readonly length?: number \| undefined; readonly substr?: {} \| undefined; readonly valueOf?: {} \| undefined; readonly codePointAt?: {} \| undefined; readonly includes?: {} \| undefined; readonly endsWith?: {} \| undefined; readonly normalize?: {} \| undefined; readonly repeat?: {} \| undefined; readonly startsWith?: {} \| undefined; readonly anchor?: {} \| undefined; readonly big?: {} \| undefined; readonly blink?: {} \| undefined; readonly bold?: {} \| undefined; readonly fixed?: {} \| undefined; readonly fontcolor?: {} \| undefined; readonly fontsize?: {} \| undefined; readonly italics?: {} \| undefined; readonly link?: {} \| undefined; readonly small?: {} \| undefined; readonly strike?: {} \| undefined; readonly sub?: {} \| undefined; readonly sup?: {} \| undefined; readonly padStart?: {} \| undefined; readonly padEnd?: {} \| undefined; readonly trimEnd?: {} \| undefined; readonly trimStart?: {} \| undefined; readonly trimLeft?: {} \| undefined; readonly trimRight?: {} \| undefined; readonly matchAll?: {} \| undefined; readonly replaceAll?: {} \| undefined; readonly at?: {} \| undefined; readonly [Symbol.iterator]?: {} \| undefined; } \| "email" \| "username" \| "phone" \| "firstName" \| "lastName" \| "displayName" \| "password")[] \| undefined; readonly signUpPolicy?: import("@ankhorage/contracts").AuthSignUpPolicy \| undefined; } \| undefined; } \| undefined; readonly authz?: { readonly provider?: "cerbos" \| undefined; readonly kind?: "ABAC" \| "RBAC" \| undefined; readonly policies?: { readonly [x: string]: string \| undefined; } \| undefined; } \| undefined; readonly database?: { readonly provider?: "supabase" \| undefined; readonly backup?: { readonly mode?: "scheduled" \| undefined; readonly target?: { readonly bucket?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; readonly region?: string \| undefined; readonly forcePathStyle?: boolean \| undefined; } \| undefined; readonly intervalHours?: number \| undefined; } \| undefined; readonly tier?: "dev" \| "prod" \| undefined; } \| { readonly provider?: "neon" \| undefined; readonly project?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly name?: string \| undefined; readonly regionId?: string \| undefined; } \| undefined; readonly branch?: { readonly name?: string \| undefined; } \| undefined; readonly connection?: { readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| undefined; readonly database?: { readonly name?: string \| undefined; } \| undefined; readonly role?: { readonly name?: string \| undefined; } \| undefined; } \| undefined; readonly graphDatabase?: { readonly provider?: "neo4j" \| undefined; readonly credentials?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; } \| { readonly provider?: "neptune" \| undefined; readonly credentials?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; } \| { readonly provider?: "hydradb" \| undefined; readonly credentials?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; readonly cypherEngine?: "datafusion" \| undefined; readonly mutationAtomicity?: "statement" \| undefined; } \| undefined; readonly mail?: { readonly transport?: "capture" \| undefined; } \| { readonly credentials?: { readonly password?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; readonly username?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; } \| undefined; readonly encryption?: "implicit-tls" \| "starttls" \| undefined; readonly host?: string \| undefined; readonly port?: number \| undefined; readonly sender?: { readonly address?: string \| undefined; readonly name?: string \| undefined; } \| undefined; readonly transport?: "smtp" \| undefined; } \| undefined; readonly networking?: { readonly domain?: string \| undefined; readonly publicBaseUrl?: string \| undefined; readonly tls?: { readonly contactEmail?: string \| undefined; readonly mode?: "acme-http-01" \| undefined; } \| undefined; } \| undefined; readonly objectStorage?: { readonly provider?: "supabase" \| undefined; readonly backend?: { readonly bucket?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly endpoint?: string \| undefined; readonly region?: string \| undefined; readonly forcePathStyle?: boolean \| undefined; } \| undefined; readonly buckets?: { readonly [x: string]: true \| undefined; } \| undefined; } \| { readonly provider?: "r2" \| undefined; readonly accountId?: string \| undefined; readonly buckets?: { readonly [x: string]: true \| undefined; } \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly provider?: "s3" \| undefined; readonly bucket?: string \| undefined; readonly credentials?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; readonly region?: string \| undefined; } \| undefined; readonly requestBudget?: { readonly limit?: number \| undefined; readonly minIntervalMs?: number \| undefined; readonly timeoutMs?: number \| undefined; readonly windowMs?: number \| undefined; } \| undefined; readonly secretStore?: { readonly provider?: "supabase-vault" \| undefined; readonly schema?: string \| undefined; } \| undefined; readonly workloads?: { readonly [x: string]: { readonly artifact?: { readonly image?: string \| undefined; readonly kind?: "image" \| undefined; } \| undefined; readonly id?: string \| undefined; readonly apis?: { readonly apiIds?: { readonly [x: string]: true \| undefined; } \| undefined; } \| undefined; readonly args?: readonly string[] \| undefined; readonly command?: readonly string[] \| undefined; readonly dependsOn?: { readonly [x: string]: true \| undefined; } \| undefined; readonly environment?: { readonly [x: string]: { readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; } \| { readonly kind?: "template" \| undefined; readonly segments?: readonly ({ readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; })[] \| undefined; } \| undefined; } \| undefined; readonly exposure?: "internal" \| "public" \| undefined; readonly files?: { readonly [x: string]: { readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; } \| { readonly kind?: "template" \| undefined; readonly segments?: readonly ({ readonly key?: string \| undefined; readonly kind?: "credential" \| undefined; readonly reference?: { readonly name?: string \| undefined; readonly source?: "control-plane" \| undefined; } \| undefined; } \| { readonly kind?: "literal" \| undefined; readonly value?: string \| undefined; } \| { readonly kind?: "output" \| undefined; readonly output?: string \| undefined; readonly resourceId?: string \| undefined; } \| { readonly kind?: "secret" \| undefined; readonly reference?: { readonly environment?: "local" \| "preview" \| "production" \| undefined; readonly key?: string \| undefined; readonly projectId?: string \| undefined; readonly ref?: string \| undefined; readonly source?: "secret-store" \| undefined; } \| undefined; })[] \| undefined; } \| undefined; } \| undefined; readonly health?: { readonly failureThreshold?: number \| undefined; readonly intervalSeconds?: number \| undefined; readonly timeoutSeconds?: number \| undefined; readonly command?: readonly string[] \| undefined; readonly kind?: "command" \| undefined; } \| { readonly failureThreshold?: number \| undefined; readonly intervalSeconds?: number \| undefined; readonly timeoutSeconds?: number \| undefined; readonly kind?: "http" \| undefined; readonly path?: string \| undefined; readonly port?: number \| undefined; } \| { readonly failureThreshold?: number \| undefined; readonly intervalSeconds?: number \| undefined; readonly timeoutSeconds?: number \| undefined; readonly kind?: "tcp" \| undefined; readonly port?: number \| undefined; } \| undefined; readonly persistence?: { readonly [x: string]: { readonly id?: string \| undefined; readonly mountPath?: string \| undefined; readonly retention?: "retain" \| "delete-on-destroy" \| undefined; readonly sizeGiB?: number \| undefined; readonly seed?: "image" \| undefined; } \| undefined; } \| undefined; readonly ports?: { readonly [x: string]: { readonly port?: number \| undefined; readonly protocol?: "tcp" \| "udp" \| undefined; readonly publishedPort?: number \| undefined; } \| undefined; } \| undefined; readonly replicas?: number \| undefined; readonly resources?: { readonly cpuMillis?: number \| undefined; readonly memoryMiB?: number \| undefined; } \| undefined; } \| undefined; } \| undefined; } \| undefined` | no |  |

## StarterInfrastructureMaterialization

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:77:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| files | property | `readonly string[]` | yes |  |
| packageDependencies | property | `readonly StarterProviderPackageIdentity[]` | yes |  |

## StarterInfrastructurePlan

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:52:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| configuration | property | `InfraEnvironmentSpec \| undefined` | no |  |
| diagnostics | property | `readonly StarterInfrastructureDiagnostic[]` | yes |  |
| mode | property | `"none" \| "configured" \| "incomplete"` | yes |  |
| packageDependencies | property | `readonly string[]` | yes |  |
| providerGroups | property | `readonly StarterProviderCapabilityGroup[]` | yes |  |
| runtimeCompatibility | property | `StarterRuntimeCompatibility \| undefined` | no |  |

## StarterPackageAvailability

Kind: `unknown`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:21:1`

## StarterProviderCapabilityGroup

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:33:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| capability | property | `"compute" \| "runtime" \| "workloads" \| "networking" \| "serverless" \| "database" \| "auth" \| "objectStorage" \| "graphDatabase" \| "authz" \| "secretStore"` | yes |  |
| providers | property | `readonly StarterProviderChoice[]` | yes |  |

## StarterProviderChoice

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:23:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| capabilities | property | `readonly ("compute" \| "runtime" \| "workloads" \| "networking" \| "serverless" \| "database" \| "auth" \| "objectStorage" \| "graphDatabase" \| "authz" \| "secretStore")[]` | yes |  |
| configVersion | property | `number` | yes |  |
| dependencies | property | `readonly ("compute" \| "runtime" \| "workloads" \| "networking" \| "serverless" \| "database" \| "auth" \| "objectStorage" \| "graphDatabase" \| "authz" \| "secretStore")[]` | yes |  |
| id | property | `"local" \| "hetzner" \| "ec2" \| "minikube" \| "k3s" \| "docker-compose" \| "workers" \| "supabase" \| "neon" \| "neo4j" \| "neptune" \| "hydradb" \| "cerbos" \| "r2" \| "s3" \| "supabase-vault"` | yes |  |
| kind | property | `"compute" \| "runtime" \| "serverless" \| "service"` | yes |  |
| packageAvailability | property | `StarterPackageAvailability` | yes |  |
| packageName | property | `string` | yes |  |

## StarterProviderPackageIdentity

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:62:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| name | property | `string` | yes |  |
| version | property | `string` | yes |  |

## StarterRuntimeCompatibility

Kind: `type`
Module: `src/types/starterInfrastructure.ts`
Source: `src/types/starterInfrastructure.ts:38:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| compatible | property | `boolean` | yes |  |
| compatibleComputeProviders | property | `readonly ("local" \| "hetzner" \| "ec2" \| "minikube" \| "k3s" \| "docker-compose" \| "workers" \| "supabase" \| "neon" \| "neo4j" \| "neptune" \| "hydradb" \| "cerbos" \| "r2" \| "s3" \| "supabase-vault")[]` | yes |  |
| runtime | property | `"minikube" \| "k3s" \| "docker-compose"` | yes |  |
| selectedComputeProvider | property | `"local" \| "hetzner" \| "ec2" \| "minikube" \| "k3s" \| "docker-compose" \| "workers" \| "supabase" \| "neon" \| "neo4j" \| "neptune" \| "hydradb" \| "cerbos" \| "r2" \| "s3" \| "supabase-vault" \| undefined` | no |  |

## statusInfraEnvironmentAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/statusInfraEnvironmentAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/statusInfraEnvironmentAsync.ts:16:1`

Aggregate provider-neutral compute, runtime and service status.

### Signatures

- `(request: InfraOperationRequest, dependencies: InfraOrchestrationDependencies) => Promise<InfraStatusOperationResult>`
  - dependencies: `InfraOrchestrationDependencies`
  - request: `InfraOperationRequest`
  - returns: `Promise<InfraStatusOperationResult>`

## upInfraEnvironmentAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/upInfraEnvironmentAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/upInfraEnvironmentAsync.ts:35:1`

Validate and reconcile compute, service preparation, workloads, runtime and services in order,
then verify declared collections. A failed verification still returns the reconciled state so
its ownership can be recorded.

### Signatures

- `(request: import("../../../../index.js").InfraOperationRequest, dependencies: InfraOrchestrationDependencies) => Promise<InfraUpOperationResult>`
  - dependencies: `InfraOrchestrationDependencies`
  - request: `import("../../../../index.js").InfraOperationRequest`
  - returns: `Promise<InfraUpOperationResult>`

## validateInfraEnvironmentAsync

Kind: `function`
Module: `src/features/environment-lifecycle/application/use-cases/validateInfraEnvironmentAsync.ts`
Source: `src/features/environment-lifecycle/application/use-cases/validateInfraEnvironmentAsync.ts:12:1`

Validate one environment and every selected adapter without mutating infrastructure.

### Signatures

- `(request: InfraOperationRequest, dependencies: InfraOrchestrationDependencies) => Promise<InfraValidateOperationResult>`
  - dependencies: `InfraOrchestrationDependencies`
  - request: `InfraOperationRequest`
  - returns: `Promise<InfraValidateOperationResult>`
