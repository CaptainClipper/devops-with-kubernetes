# Log output

Generates a random UUID on startup and outputs it with a timestamp every 5 seconds.

## Run with Kubernetes
```bash
kubectl create deployment log-output-dep --image=lucasswier/log-output:1.1
