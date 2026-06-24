---
name: api-integration
description: Start local backend API and frontend dev apps, verify API/UI integration with Chrome DevTools MCP after backend or UI changes, collect useful failure logs, and always stop local development servers afterward. Use when Codex needs to confirm that API changes, frontend changes, admin UI flows, storefront flows, browser network calls, or route contracts integrate correctly in this local pnpm/Nest/Vite workspace.
---

# API Integration

## Workflow

Use this skill after changing API routes, authentication, API response shapes, frontend data fetching, admin screens, storefront screens, or checkout/order flows.

1. Read the project setup first. Prefer `AGENTS.md`, root `package.json`, package scripts, and app env files. Do not print secret values.
2. Run static validation before launching servers when scripts exist, such as API build/lint/test and frontend build/lint.
3. Start the backend and frontend apps with `scripts/run-local-integration.sh` from the repository root.
4. Verify the relevant API endpoints and UI pages. Prefer Chrome DevTools MCP for browser checks, using the script probes plus task-specific API calls or test commands needed for the changed behavior.
5. On success, report what was verified and confirm that all local dev servers were stopped.
6. On failure, stop the servers first, then report the failing API/UI surface, status codes or browser errors, and where logs were written.

Never leave local dev servers running after the check completes. If cleanup fails or a port remains occupied, tell the user exactly which port/process still needs attention.

## Helper Script

Run from the repository root:

```bash
.codex/skills/api-integration/scripts/run-local-integration.sh
```

Default commands assume this repository shape:

```bash
pnpm --filter api start:dev
pnpm --filter admin dev -- --host 127.0.0.1 --port 5173 --strictPort
pnpm --filter storefront dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Override commands or probe URLs when a project differs:

```bash
API_CMD="pnpm api:dev" \
ADMIN_CMD="pnpm admin:dev -- --host 127.0.0.1 --port 5173 --strictPort" \
STOREFRONT_CMD="pnpm storefront:dev -- --host 127.0.0.1 --port 5174 --strictPort" \
API_HEALTH_URL="http://127.0.0.1:3000/api/health" \
ADMIN_URL="http://127.0.0.1:5173" \
STOREFRONT_URL="http://127.0.0.1:5174" \
VERIFY_COMMAND="pnpm --filter admin build" \
.codex/skills/api-integration/scripts/run-local-integration.sh
```

`VERIFY_COMMAND` is optional and runs only after all default probes are reachable.

## Chrome DevTools MCP Checks

After the helper script reports that API, admin, and storefront are reachable, use Chrome DevTools MCP to verify real browser integration:

1. Open the affected frontend URL, usually `http://127.0.0.1:5173` for admin or `http://127.0.0.1:5174` for storefront.
2. Inspect Console for runtime errors, failed imports, CORS errors, auth errors, and uncaught promise failures.
3. Inspect Network requests that hit `/api/*` and `/api/admin/*`; confirm method, URL, status, request payload, response shape, and auth headers match the code change.
4. Exercise the relevant UI flow, then re-check Network and Console after each user action.
5. Capture the exact failing request URL, status, response body summary, and console message when integration is broken.

If Chrome DevTools MCP is unavailable in the current environment, use the best available browser automation or `curl` checks, then explicitly report that DevTools MCP could not be used.

## Integration Checks

Check the specific contract touched by the task, not just server startup. Examples:

- API route change: call the new public and admin endpoints and confirm response status, shape, and auth behavior.
- Admin auth change: verify unauthenticated admin routes reject access, login succeeds with configured admin credentials, and authorized requests succeed.
- Public API change: verify public `/api/*` responses expose only storefront-safe fields.
- UI change: open the affected admin or storefront page, watch console/network errors, and confirm it renders data from the API.
- Order or checkout change: submit a test payload against the public order route and verify admin order management can read/update it.

## Failure Reporting

If integration does not work, include:

- Which server or probe failed.
- The API route or UI page affected.
- The likely mismatch between frontend expectations and API behavior.
- The log directory printed by the script.
- Whether all dev server processes were stopped.
