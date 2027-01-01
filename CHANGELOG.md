# @ankhorage/infra

## 7.11.4

### Patch Changes

- c5ab863: Resolve installed infrastructure adapters from the consumer project

## 7.11.3

### Patch Changes

- 86b1670: Resolve standalone app infrastructure projects from their root manifest identity and update Ankhorage dependencies.

## 7.11.2

### Patch Changes

- eaaa247: Update dependencies: `@ankhorage/utility`.

## 7.11.1

### Patch Changes

- c443319: Update dependencies: `@ankhorage/db-postgres`.

## 7.11.0

### Minor Changes

- 25fb079: Provision declared PostgreSQL collections for compute-bound Neon environments, such as a local Minikube environment, during `up` and `up --services-only`. The environment declares its connection string in `database.connection.credentials`; an environment with collections but without that reference now fails instead of skipping them.

## 7.10.1

### Patch Changes

- c8e10f9: Update dependencies: `@ankhorage/capability`, `@ankhorage/db-postgres`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.10.0

### Minor Changes

- b47a286: Add `up --services-only` (and `servicesOnly` on the lifecycle API): provision the selected services
  of an environment without compute, runtime or Worker deployment. Serverless environments also verify
  their declared collections; recorded hosting ownership is kept.

## 7.9.1

### Patch Changes

- d7dd524: Fix first-time serverless provisioning: services are reconciled before the Worker build and secrets
  are required. When hosting then fails, `up` still records the provisioned service ownership and
  outputs (`partial` on the failed result), so they can be used to build and a second `up` completes.

## 7.9.0

### Minor Changes

- 8c42e99: Provision declared data source collections during serverless `up`, after the database resource is reconciled and before the Worker is activated. Provisioning connects through the `DATABASE_URL` credential reference the Worker environment declares, so it addresses the same database as the Worker. Exactly one explicit PostgreSQL data source per Neon environment is supported; other configurations are rejected. Only verified `created` or `compatible` results are accepted; incompatible, unverified or unsupported provisioning stops `up` without changing existing schemas. Requires `@ankhorage/db-postgres` 0.3.0 or newer.

## 7.8.2

### Patch Changes

- 6c7cbe3: Update dependencies: `@ankhorage/contracts`.

## 7.8.1

### Patch Changes

- 96e1b3a: Update dependencies: `@ankhorage/contracts`.

## 7.8.0

### Minor Changes

- 61a8e7a: Add standalone validated infrastructure configuration materialization with published provider package identities.

## 7.7.1

### Patch Changes

- 47d826e: Update dependencies: `@ankhorage/contracts`.

## 7.7.0

### Minor Changes

- 3f0dc36: Add catalog-backed configuration planning for standalone interactive project starters.

## 7.6.1

### Patch Changes

- d0540d1: Update dependencies: `@ankhorage/contracts`.

## 7.6.0

### Minor Changes

- e986be4: Orchestrate compute-free serverless environments (`runtime.provider: 'workers'`): service adapters such as Neon reconcile first and expose their outputs to the serverless hosting adapter, which is validated, planned, deployed, observed and destroyed through the same validate, plan, generate, up, status, down and destroy operations. Serverless hosting reports suspension as unsupported rather than destroying it. Callers may pass `serverlessEntry` to locate the built Worker module.

## 7.5.3

### Patch Changes

- d6a8dea: Update dependencies: `@ankhorage/contracts`.

## 7.5.2

### Patch Changes

- f45fb43: update packages

## 7.5.1

### Patch Changes

- 3e85a08: Update the Supabase Infra adapters to their released cutover versions.

## 7.5.0

### Minor Changes

- bbcf5c4: Use the Contracts provider catalog to validate canonical EC2, S3, Supabase Vault, Cerbos, and HydraDB adapter packages.

## 7.4.1

### Patch Changes

- e227572: Consume the published HydraDB infrastructure adapter through the canonical provider catalog.

## 7.4.0

### Minor Changes

- cbfa74c: Resolve the selected HydraDB graph-database provider through the canonical service-adapter package boundary.

## 7.3.7

### Patch Changes

- 3db024f: Reject duplicate, missing, and cyclic workload dependencies before planning or reconciliation.

## 7.3.6

### Patch Changes

- 6d3a5fa: Update dependencies: `@ankhorage/contracts`, `@ankhorage/infra-local`.

## 7.3.5

### Patch Changes

- 7b0f5e3: Update dependencies: `@ankhorage/contracts`.

## 7.3.4

### Patch Changes

- d4d981c: Update dependencies: `@ankhorage/contracts`.

## 7.3.3

### Patch Changes

- 8f4b12b: Add canonical authored repository metadata for organization-wide tooling and documentation consumers.

## 7.3.2

### Patch Changes

- a8e9eb7: Update dependencies: `@ankhorage/contracts`, `@ankhorage/infra-local`, `@ankhorage/infra-minikube`.

## 7.3.1

### Patch Changes

- ff667a0: Update dependencies: `@ankhorage/contracts`.

## 7.3.0

### Minor Changes

- b182936: Validate declarative internal API-to-workload assignments before planning or infrastructure mutation.

## 7.2.12

### Patch Changes

- e2ec6f6: Update dependencies: `@ankhorage/contracts`, `@ankhorage/utility`.

## 7.2.11

### Patch Changes

- e31f9ae: Update dependencies: `@ankhorage/contracts`.

## 7.2.10

### Patch Changes

- 31ac9bf: Update dependencies: `@ankhorage/utility`.

## 7.2.9

### Patch Changes

- 949c64e: Update dependencies: `@ankhorage/ankh`.

## 7.2.8

### Patch Changes

- 1b64453: Update dependencies: `@ankhorage/capability`.

## 7.2.7

### Patch Changes

- 65db5b7: Update dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 7.2.6

### Patch Changes

- 6d94c68: Consume canonical Capability declarations and runtime mechanics from their released owning packages.

## 7.2.5

### Patch Changes

- e1f3c05: Update dependencies: `@ankhorage/ankh`.

## 7.2.4

### Patch Changes

- 125db23: Update dependencies: `@ankhorage/contracts`.

## 7.2.3

### Patch Changes

- 3a1da4d: Update dependencies: `@ankhorage/contracts`, `@ankhorage/local`, `@ankhorage/minikube`.

## 7.2.2

### Patch Changes

- 68fab88: Update dependencies: `@ankhorage/ankh`.

## 7.2.1

### Patch Changes

- d2fc7b8: Update dependencies: `@ankhorage/contracts`, `@ankhorage/local`, `@ankhorage/minikube`.

## 7.2.0

### Minor Changes

- d766993: feat(capabilities): publish canonical Infra lifecycle capability descriptors

## 7.1.107

### Patch Changes

- 73986ba: Update dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 7.1.106

### Patch Changes

- 997afdb: Update dependencies: `@ankhorage/contracts`, `@ankhorage/local`, `@ankhorage/minikube`.

## 7.1.105

### Patch Changes

- 6b6977b: Update dependencies: `@ankhorage/contracts`, `@ankhorage/local`, `@ankhorage/minikube`.

## 7.1.104

### Patch Changes

- 498660c: Update dependencies: `@ankhorage/utility`.

## 7.1.103

### Patch Changes

- 689cbbe: Update dependencies: `@ankhorage/contracts`.

## 7.1.102

### Patch Changes

- 4463924: Update dependencies: `@ankhorage/contracts`, `@ankhorage/local`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.101

### Patch Changes

- 6b5a760: Update dependencies: `@ankhorage/utility`.

## 7.1.100

### Patch Changes

- 59bb112: Update dependencies: `@ankhorage/ankh`.

## 7.1.99

### Patch Changes

- 43850a8: Update dependencies: `@ankhorage/contracts`, `@ankhorage/utility`, `@ankhorage/local`, `@ankhorage/minikube`.

## 7.1.98

### Patch Changes

- 2595957: Update dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 7.1.97

### Patch Changes

- 494b7c5: Update dependencies: `@ankhorage/contracts`, `@ankhorage/local`, `@ankhorage/minikube`.

## 7.1.96

### Patch Changes

- 7a5e7a4: Update dependencies: `@ankhorage/contracts`, `@ankhorage/local`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.95

### Patch Changes

- 81d13b3: Update Renovate-managed workflows.

## 7.1.94

### Patch Changes

- d8599b3: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`.

## 7.1.93

### Patch Changes

- 48bafbe: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.92

### Patch Changes

- 0038e2b: Update Renovate-managed workflows.

## 7.1.91

### Patch Changes

- 7f0d5e2: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.90

### Patch Changes

- ac012bd: Update Renovate-managed workflows.

## 7.1.89

### Patch Changes

- 703c7f7: Update dependencies: `@ankhorage/utility`.

## 7.1.88

### Patch Changes

- 17a9b21: Update Renovate-managed workflows.

## 7.1.87

### Patch Changes

- d572b22: Update Renovate-managed workflows.
- cb8e8d5: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.86

### Patch Changes

- 155f565: Update Renovate-managed workflows.

## 7.1.85

### Patch Changes

- 6a7982a: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`.

## 7.1.84

### Patch Changes

- 0401de7: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.
- 9ff9551: Update Renovate-managed workflows.

## 7.1.83

### Patch Changes

- 63596c8: Update Renovate-managed workflows.

## 7.1.82

### Patch Changes

- d87bd5f: Update Renovate-managed workflows.
- fef8c17: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`.

## 7.1.81

### Patch Changes

- 011bec5: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.80

### Patch Changes

- 68f3e15: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.79

### Patch Changes

- eef42f4: Update Renovate-managed workflows.

## 7.1.78

### Patch Changes

- 9482dd7: Update Renovate-managed workflows.
- ac08664: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.77

### Patch Changes

- 04e3311: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.76

### Patch Changes

- 731a4ac: Update Renovate-managed workflows.

## 7.1.75

### Patch Changes

- d838de9: Update dependencies: `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.74

### Patch Changes

- 65a8ee7: Update Renovate-managed workflows.

## 7.1.73

### Patch Changes

- e555d38: Update dependencies: `@ankhorage/contracts`, `@ankhorage/utility`.

## 7.1.72

### Patch Changes

- 3610fa8: Update dependencies: `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.71

### Patch Changes

- cd5a7b0: Update Renovate-managed workflows.

## 7.1.70

### Patch Changes

- 60cf332: Update dependencies: `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.69

### Patch Changes

- e9e0532: Update Renovate-managed workflows.

## 7.1.68

### Patch Changes

- b4fae28: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.67

### Patch Changes

- 17237e9: Update Renovate-managed workflows.

## 7.1.66

### Patch Changes

- 2a79c40: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.65

### Patch Changes

- 1e3d8f8: Update Renovate-managed workflows.

## 7.1.64

### Patch Changes

- 2340be7: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.63

### Patch Changes

- cc86f0b: Update Renovate-managed workflows.

## 7.1.62

### Patch Changes

- 2a2a56d: Update dependencies: `@ankhorage/minikube`.

## 7.1.61

### Patch Changes

- d2acfdf: Update Renovate-managed workflows.

## 7.1.60

### Patch Changes

- 44f1b4e: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.59

### Patch Changes

- 8b55276: Update Renovate-managed workflows.

## 7.1.58

### Patch Changes

- e741ffe: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.57

### Patch Changes

- a6171f1: Update Renovate-managed workflows.

## 7.1.56

### Patch Changes

- 334d7c6: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.
- 4d459f8: Update Renovate-managed workflows.

## 7.1.55

### Patch Changes

- 0585689: Update Renovate-managed workflows.

## 7.1.54

### Patch Changes

- 98146d0: Update dependencies: `@ankhorage/utility`.

## 7.1.53

### Patch Changes

- b0441ac: Update Renovate-managed workflows.

## 7.1.52

### Patch Changes

- 9879cc9: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.51

### Patch Changes

- ae4d271: Update Renovate-managed workflows.

## 7.1.50

### Patch Changes

- bb45756: Update Renovate-managed workflows.

## 7.1.49

### Patch Changes

- 08d4cf7: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.48

### Patch Changes

- fb854e3: Update Renovate-managed workflows.

## 7.1.47

### Patch Changes

- b764888: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.46

### Patch Changes

- 40a895e: Update Renovate-managed workflows.

## 7.1.45

### Patch Changes

- ec83856: Update Renovate-managed workflows.

## 7.1.44

### Patch Changes

- ada83f2: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.43

### Patch Changes

- dbaf5dc: Update Renovate-managed workflows.

## 7.1.42

### Patch Changes

- af0a937: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.41

### Patch Changes

- 1bf7936: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.40

### Patch Changes

- 1a051c5: Update Renovate-managed workflows.

## 7.1.39

### Patch Changes

- 05a507f: Update dependencies: `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.38

### Patch Changes

- b916843: Update Renovate-managed workflows.

## 7.1.37

### Patch Changes

- 410f7e0: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`.

## 7.1.36

### Patch Changes

- eaaf902: Update dependencies: `@types/node`.
- 4a316cb: Update dependencies: `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.35

### Patch Changes

- efef582: Update Renovate-managed workflows.

## 7.1.34

### Patch Changes

- 566a806: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.33

### Patch Changes

- 08f2d6f: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`.

## 7.1.32

### Patch Changes

- 52377a5: Update Renovate-managed workflows.

## 7.1.31

### Patch Changes

- 6a14f11: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.30

### Patch Changes

- dd0b740: Update Renovate-managed workflows.

## 7.1.29

### Patch Changes

- 633d93a: Update dependencies: `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.
- 04bd9b9: Update Renovate-managed workflows.

## 7.1.28

### Patch Changes

- b64f636: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.27

### Patch Changes

- f824902: Update Renovate-managed workflows.

## 7.1.26

### Patch Changes

- a8c0b37: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.25

### Patch Changes

- 9470328: Update Renovate-managed workflows.

## 7.1.24

### Patch Changes

- fa2e011: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.23

### Patch Changes

- e192100: Update Renovate-managed workflows.

## 7.1.22

### Patch Changes

- 053fd0f: Update dependencies: `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/utility`.

## 7.1.21

### Patch Changes

- 7b73d11: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.
- 67aafb5: Update Renovate-managed workflows.

## 7.1.20

### Patch Changes

- 5136982: Update Renovate-managed workflows.

## 7.1.19

### Patch Changes

- b4c711c: Update dependencies: `@types/bun`, `@types/node`, `typescript`.

## 7.1.18

### Patch Changes

- db04d54: Update dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`.

## 7.1.17

### Patch Changes

- 87078dd: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.16

### Patch Changes

- 8cf627c: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/utility`.

## 7.1.15

### Patch Changes

- d77a686: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.14

### Patch Changes

- 3fce9df: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.13

### Patch Changes

- 4e66382: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.12

### Patch Changes

- ea3f682: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.11

### Patch Changes

- a60fdb0: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.10

### Patch Changes

- 6e793d2: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.9

### Patch Changes

- a75a8e1: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`, `@ankhorage/utility`.

## 7.1.8

### Patch Changes

- 2f81194: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/minikube`.

## 7.1.7

### Patch Changes

- e844b0a: Document Infra usage from a runnable public example, keep Renovate configuration out of package documentation, and align the runtime dependency graph with current Contracts collection semantics.
- 91c1d71: Update Ankhorage dependencies: `@ankhorage/local`, `@ankhorage/minikube`, `@ankhorage/paradox`, `@ankhorage/supabase-vault`, `@ankhorage/supabase`, `@ankhorage/utility`.

## 7.1.6

### Patch Changes

- e3d03be: Update Ankhorage dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 7.1.5

### Patch Changes

- a859aea: Update Ankhorage dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 7.1.4

### Patch Changes

- 6f88db1: Update Ankhorage dependencies: `@ankhorage/ankh`, `@ankhorage/devtools`.

## 7.1.3

### Patch Changes

- 2da5618: Materialize public local Infra outputs that declare environment-variable names into the generated app `.env.local`, preserving unrelated entries while keeping secret outputs as references.

## 7.1.2

### Patch Changes

- e707284: Render standalone Infra help from the canonical provider manifest through the shared Ankh CLI help runtime.

## 7.1.1

### Patch Changes

- 7440682: Expose the project-scoped credential port constructor from `@ankhorage/infra/project` for downstream host composition without exposing credential storage details.

## 7.1.0

### Minor Changes

- afc7347: Persist provider-generated control-plane credential bundles inside Infra-owned project/environment state, reuse them across fresh processes, and remove them only with complete environment destruction.

## 7.0.0

### Major Changes

- 1778b96: Add provider-neutral service preparation before workload materialization and extend trusted control-plane credential hosts with optional lookup and explicit persistence so providers can prepare bootstrap state without runtime-specific coupling. Read-only lifecycle operations remain side-effect free.

## 6.0.0

### Major Changes

- 99a0dbd: Align Infra with Contracts 20 and add production S3 backup/recovery acceptance for the Supabase production slice.

## 5.1.6

### Patch Changes

- 57da4cf: Prove the released Hetzner, k3s, Supabase and R2 composition with independent object-storage ownership and privileged output isolation.

## 5.1.5

### Patch Changes

- 7da18cd: Make project Infra destroy idempotent when no stored ownership state exists, avoiding provider resolution for never-provisioned or already-destroyed environments.

## 5.1.4

### Patch Changes

- 3a4d8a3: Consume the current Infra networking TLS contract while proving the released k3s production HTTPS integration in the Hetzner composition acceptance baseline.

## 5.1.3

### Patch Changes

- 246e468: Retain compute targets and compute ownership when runtime-owned resources survive `infra destroy`, so production persistence is not orphaned by underlying host deletion. Production composition validation now runs against k3s 0.3.1+ and Kubernetes 0.7.3+, including current workload-template materialization.

## 5.1.2

### Patch Changes

- 343eefe: Prove in the real local Minikube acceptance that reconciliation prunes stale Infra-owned resources without deleting unrelated Kubernetes resources.

## 5.1.1

### Patch Changes

- 0771f29: Add reproducible local Minikube + Supabase Phase 8 parity acceptance against the released provider-neutral adapters and runtime fixes.

## 5.1.0

### Minor Changes

- 51a60f2: Expose a typed project lifecycle that applies the canonical Infra use cases while preserving environment-scoped state and generated artifact ownership.

## 5.0.0

### Major Changes

- 11216db: Replace the embedded Minikube implementation and application-specific deployment helpers with a provider-neutral typed environment lifecycle.

  Infra now resolves the published compute, runtime, database/auth/storage, authorization and secret-store packages selected by the canonical manifest. It exposes `validate`, `plan`, `generate`, `up`, `status`, `outputs`, `down` and `destroy` through both the standalone executable and the Ankh provider. Environment-scoped state records exact ownership and secret references, while destroy requires exact project/environment confirmation and explicit confirmation for persistent deletion.

  Consumers must migrate from removed Minikube, OAuth, port-forward, reset and app-serving APIs to the canonical manifest plus the eight lifecycle commands. Project tooling should use the renamed async owner APIs from `@ankhorage/infra/project`, such as `resolveInfraProjectAsync`, `readStoredInfraStateAsync` and `writeInfraGeneratedArtifactsAsync`.

## 4.1.12

### Patch Changes

- af1d003: Update Ankhorage dependencies: `@ankhorage/contracts`.
- a67796e: Update Ankhorage dependencies: `@ankhorage/supabase-vault`.
- 64bbf27: Update Ankhorage dependencies: `@ankhorage/supabase-vault`.

## 4.1.11

### Patch Changes

- aa85aff: Update Ankhorage dependencies: `@ankhorage/supabase-vault`.

## 4.1.10

### Patch Changes

- fb11cb2: Update Ankhorage dependencies: `@ankhorage/supabase-vault`.

## 4.1.9

### Patch Changes

- 427552a: Update Ankhorage dependencies: `@ankhorage/contracts`.

## 4.1.8

### Patch Changes

- 1952e2e: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/supabase-vault`.

## 4.1.7

### Patch Changes

- 6670cb5: Update Ankhorage dependencies: `@ankhorage/contracts`.

## 4.1.6

### Patch Changes

- 2734478: Update Ankhorage dependencies: `@ankhorage/contracts`.

## 4.1.5

### Patch Changes

- ec1f351: Update Ankhorage dependencies: `@ankhorage/supabase-vault`.

## 4.1.4

### Patch Changes

- ed2b643: Update Ankhorage dependencies: `@ankhorage/contracts`, `@ankhorage/paradox`, `@ankhorage/supabase-vault`.

## 4.1.3

### Patch Changes

- 9cb5d75: Require generated app-image builds to execute the app-installed Expo CLI and fail before export when dependencies are missing.

## 4.1.2

### Patch Changes

- b25415f: Emit Minikube README and Kong templates in their canonical generated format.

## 4.1.1

### Patch Changes

- 591cecb: Derive Minikube app runtime resources and canonical forward groups from enabled app deployment targets, reconcile obsolete Web runtime resources and owned forwards during native-only upgrades, and retry transient post-restart forwarding failures so native apps can recover provider endpoints without a nonexistent app Service.

## 4.1.0

### Minor Changes

- 66ef9aa: Add a provider-aware runtime port-forward lifecycle and export `ensureProjectInfrastructureRuntime` from `@ankhorage/infra/project`.

## 4.0.0

### Major Changes

- 82e969e: Align infrastructure generation with canonical `infra.apis[]`, remove generated-API database projection and public generator exports, treat external APIs as infrastructure no-ops, and report internal API provisioning as unsupported in Phase 1.

## 3.3.0

### Minor Changes

- 716f678: Derive Supabase OAuth redirect allowlists from canonical app deployment targets, using enabled Web state and stable Android/iOS schemes instead of a separate native redirect environment variable.

## 3.2.0

### Minor Changes

- f4ffc4b: Expose canonical project inspection, filtered generated runtime-environment access, and trusted project database URL resolution through `@ankhorage/infra/project`.

## 3.1.1

### Patch Changes

- f38e50b: Delegate project `AppManifest` structural validation to the canonical parser published by `@ankhorage/contracts` and remove Infra's duplicate manifest guard implementation.

## 3.1.0

### Minor Changes

- 2e90e4a: Expose the canonical project and lifecycle application-service boundary through `@ankhorage/infra/project`, including project reconciliation, lifecycle execution, and generated port-forward endpoint resolution for trusted consumers such as Studio.

## 3.0.0

### Major Changes

- e4549c9: Consume the canonical Contracts 6 module manifest boundary and require `infra.modules` instead of the removed legacy `infra.plugins` field.

## 2.0.1

### Patch Changes

- 6ff65a4: Keep Supabase Auth runtime environment assignments declarative across OAuth reconciliation so repeated Minikube Infra Up runs can safely reapply the generated deployment.

## 2.0.0

### Major Changes

- a4dda40: Consume the canonical generated API desired-state contract, generate deterministic Supabase/Postgres database artifacts, and remove the obsolete generated API handler/OpenAPI artifact surface.

## 1.1.0

### Minor Changes

- bd82fe0: Add canonical environment-aware Auth redirect configuration and reconcile Minikube GoTrue callback settings through a forced, bounded deployment rollout.

## 1.0.6

### Patch Changes

- 296d006: update SUPABASE-VAULT

## 1.0.5

### Patch Changes

- f566fef: Update SUPABASE-VAULT

## 1.0.4

### Patch Changes

- 434d4da: Clear the Expo/Metro export cache before building generated Minikube app images so rotated browser-safe Supabase credentials replace stale values in the client bundle.

## 1.0.3

### Patch Changes

- 9ab757e: Prevent generated Supabase migration lifecycles from waiting indefinitely on blocked CLI telemetry, and report visible migration progress.

## 1.0.2

### Patch Changes

- aba801b: Preserve the browser-visible forwarded origin when generated app nginx redirects canonical static routes such as `/products` to `/products/`.

## 1.0.1

### Patch Changes

- efa43ed: Write generated Supabase browser env values into the app `.env.local` during Minikube Infra
  Up so local Expo auth clients receive the gateway URL and anon key.

## 1.0.0

### Major Changes

- 04b6470: Rebuild generated Minikube infrastructure around one app-owned Minikube profile per app slug.

  Generated local infra now uses namespace `app` for the app runtime and namespace `supabase` for Kubernetes-owned Supabase workloads. Host-owned Supabase Compose startup, `supabase-local-env.sh`, shared `minikube` profile fallbacks, and `supabase migration up --local` runtime ownership have been removed. Generated lifecycle scripts now use slug-scoped `up`, `down`, `reset`, `destroy`, `status`, and managed port-forward flows.

## 0.4.2

### Patch Changes

- 53c8e75: Make generated disabled Supabase profile verification safe when local generated profile state has
  never existed.

## 0.4.1

### Patch Changes

- f48b53f: Preserve app-specific Supabase local project identity while keeping the canonical Minikube workdir.

## 0.4.0

### Minor Changes

- dd7c668: Compose the canonical secret-store adapter from `infra.secretStore.provider`, generate the released Supabase Vault migration through the existing local Supabase lifecycle, and validate OAuth credential references before infrastructure generation.

## 0.3.7

### Patch Changes

- 1f86a8e: Finalize the generated API handler promise normalization so the package passes CI and generated apps remain compatible with `@typescript-eslint/require-await`.

## 0.3.6

### Patch Changes

- 89eb7cf: Generate in-memory API store methods with explicit `Promise.resolve(...)` returns instead of unnecessary `async`, so generated apps pass `@typescript-eslint/require-await`.

## 0.3.5

### Patch Changes

- ad6fd70: Support authentication manifests without authorization, resolve auth routes from the canonical `infra.auth.flow`, and keep Cerbos generation compatible with manifests that omit infra context.

## 0.3.4

### Patch Changes

- 13d1a02: Publish Infra against `@ankhorage/contracts` 2.0.0 so downstream consumers use the optional authorization contract consistently.

## 0.3.3

### Patch Changes

- 77be403: Make generated local Supabase profile schema deterministic by separating immutable migrations from generated reconciliation, applying profile desired state during local startup, and verifying the live database schema.

## 0.3.2

### Patch Changes

- f407622: Move the standalone infrastructure CLI and its tests under the canonical `src/cli/` package boundary while preserving the published `ankhorage-infra` binary.

## 0.3.1

### Patch Changes

- 997af24: Release package command entry changes.

## 0.3.0

### Minor Changes

- 0952c75: Add executable Ankh infra provider metadata, standalone CLI, and shared command dispatch.

## 0.2.1

### Patch Changes

- 9839fba: Update CONTRACTS & update docs

## 0.2.0

### Minor Changes

- 6abebe9: Generate Supabase profile table metadata and migrations from `manifest.infra.auth.profile`.

## 0.1.0

### Minor Changes

- a8dfa6b: Generate infrastructure artifacts from API definitions.
