# Todo App

Simple web server that outputs "Server started in port NNNN" on startup using the `PORT` environment variable (default `3000`).

## Run with Kubernetes
```bash
kubectl create deployment todo-app-dep --image=lucasswier/todo-app:1.2
