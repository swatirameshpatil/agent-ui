# VoyagerMinds Agent UI

React/TypeScript Platform Admin Overview for the VoyagerMinds Gateway.

## Run

```bash
npm install
npm run dev
```

The Vite development server proxies `/api` and `/health` to `http://127.0.0.1:8000`. Sign in with the Gateway `VOYAGER_GATEWAY_ADMIN_TOKEN`.

## Build and test

```bash
npm run build
npm test
```

The dashboard uses live Gateway APIs for policies, policy evaluations and policy gaps. Aggregate platform metrics, tenant health, runtime agent activity, intent deviation and event volume show unavailable states until corresponding backend platform APIs exist.
