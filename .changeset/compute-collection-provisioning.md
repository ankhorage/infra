---
'@ankhorage/infra': minor
---

Provision declared PostgreSQL collections for compute-bound Neon environments, such as a local Minikube environment, during `up` and `up --services-only`. The environment declares its connection string in `database.connection.credentials`; an environment with collections but without that reference now fails instead of skipping them.
