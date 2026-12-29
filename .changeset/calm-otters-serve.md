---
'@ankhorage/infra': minor
---

Add `up --services-only` (and `servicesOnly` on the lifecycle API): provision the selected services
of an environment without compute, runtime or Worker deployment. Serverless environments also verify
their declared collections; recorded hosting ownership is kept.
