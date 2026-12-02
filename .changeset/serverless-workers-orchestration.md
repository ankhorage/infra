---
'@ankhorage/infra': minor
---

Orchestrate compute-free serverless environments (`runtime.provider: 'workers'`): service adapters such as Neon reconcile first and expose their outputs to the serverless hosting adapter, which is validated, planned, deployed, observed and destroyed through the same validate, plan, generate, up, status, down and destroy operations. Serverless hosting reports suspension as unsupported rather than destroying it. Callers may pass `serverlessEntry` to locate the built Worker module.
