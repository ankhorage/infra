---
'@ankhorage/infra': minor
---

Provision declared data source collections during serverless `up`, after the database resource is reconciled and before the Worker is activated. Provisioning connects through the `DATABASE_URL` credential reference the Worker environment declares, so it addresses the same database as the Worker. Exactly one explicit PostgreSQL data source per Neon environment is supported; other configurations are rejected. Only verified `created` or `compatible` results are accepted; incompatible, unverified or unsupported provisioning stops `up` without changing existing schemas. Requires `@ankhorage/db-postgres` 0.3.0 or newer.
