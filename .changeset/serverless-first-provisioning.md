---
'@ankhorage/infra': patch
---

Fix first-time serverless provisioning: services are reconciled before the Worker build and secrets
are required. When hosting then fails, `up` still records the provisioned service ownership and
outputs (`partial` on the failed result), so they can be used to build and a second `up` completes.
