# DevOps with Kubernetes

## Part 1 - 2
- **1.1 - 2.10:** completed

## Part 3
- **Exercise 3.1:** [Pingpong GKE LoadBalancer](https://github.com/CaptainClipper/devops-with-kubernetes/tree/3.1/ping_pong)

- **Exercise 3.2:** [Back to Ingress on GKE](https://github.com/CaptainClipper/devops-with-kubernetes/tree/3.2/log_output)

## Exercise 3.9: DBaaS (Google Cloud SQL) vs DIY (Self-hosted Postgres in GKE)

| Aspect | DBaaS (Google Cloud SQL) | DIY (Postgres in GKE + PVC) |
| :--- | :--- | :--- |
| **Initialization effort** | Low. Provisioned via Google Cloud Console or a few `gcloud` commands. Networking/auth still need configuration. | Moderate to high. Requires writing StatefulSet/Deployment, Service, PVC, ConfigMap/Secret manifests and tuning storage. |
| **Costs** | Higher baseline cost (dedicated managed VM + storage + optional HA). You pay extra for management overhead. | Lower at small scale since Postgres shares existing GKE node resources; you mainly pay for the persistent disk (PVC). |
| **Maintenance** | Minimal. Google handles OS patching, minor version upgrades, replication, failover, and monitoring. | High. You are responsible for image updates, security patches, scaling, crash recovery, and tuning Postgres. |
| **Backups** | Built-in automated daily backups, point-in-time recovery (PITR), and one-click restore via Console/CLI. | Manual setup required (e.g., CronJob running `pg_dump` to Cloud Storage), plus manual restore testing and retention policies. |
| **Portability & Control** | Lower portability (slight GCP vendor lock-in), limited low-level OS/extension customization. | High portability across any Kubernetes cluster/cloud and full control over Postgres configuration and extensions. |
