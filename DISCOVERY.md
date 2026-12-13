# M7.2 Repository Discovery

## Current frontend architecture

The repository was empty and had no existing frontend framework or design system. This implementation uses React 19, TypeScript, Vite, Recharts and Lucide icons.

## Available backend data

- Platform policies: `GET /api/v1/policies`
- Policy evaluations: `GET /api/v1/policy-evaluations`
- Policy evaluation detail: `GET /api/v1/policy-evaluations/{evaluation_id}`
- Policy gaps: `GET /api/v1/policy-gaps`

All are protected by the existing Gateway bootstrap administrator credential.

## Missing dashboard capabilities

The backend does not provide:

- Platform tenant list or platform tenant totals.
- Platform-wide agent aggregate counts.
- Active execution metrics.
- Open detection metrics.
- Intent or behaviour deviation metrics and thresholds.
- Platform security posture health score.
- Platform agent activity time series.
- Tenant health/activity table data.
- Event aggregation grouped by registered agent.
- Platform-wide severity/recent violation API with tenant and agent names.

## Authentication

The existing Gateway uses `VOYAGER_GATEWAY_ADMIN_TOKEN` for platform administration. The UI stores the credential only in `sessionStorage` and sends it as a Bearer token. The credential is not persisted to local storage or written to source code.

## Assets

No VoyagerMinds logo asset was present in `agent-ui` or sibling workspace asset directories. The UI uses a neutral shield mark and the supplied brand tagline text. It does not substitute an unrelated logo.
