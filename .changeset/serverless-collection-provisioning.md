---
'@ankhorage/infra': minor
---

Provision declared data source collections during serverless `up`, after the database resource is reconciled and before the Worker is activated. Only verified `created` or `compatible` results are accepted; incompatible, unverified or unsupported provisioning stops `up` without changing existing schemas.
