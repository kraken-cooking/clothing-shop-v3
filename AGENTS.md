# AGENTS.md

## Project Overview

This repository is a pnpm workspace for a clothing shop application.

- `apps/api`: NestJS API using TypeORM and PostgreSQL.
- `apps/admin`: React + TypeScript + Vite admin app.
- `apps/storefront`: React + TypeScript + Vite customer storefront.

Workspace packages are configured in `pnpm-workspace.yaml` with `apps/*` and `packages/*`.

## Tooling

- Package manager: `pnpm`
- Root package type: ESM (`"type": "module"`)
- API framework: NestJS
- Frontend framework: React with Vite
- Database: PostgreSQL via TypeORM

Install dependencies from the repository root:

```bash
pnpm install
```

## Running Locally

Run commands from the repository root unless noted otherwise.

```bash
pnpm admin:dev
pnpm storefront:dev
pnpm api:dev
```

Equivalent filtered commands:

```bash
pnpm --filter admin dev
pnpm --filter storefront dev
pnpm --filter api start:dev
```

The API listens on `process.env.PORT` or falls back to `3000`.

Vite chooses its normal dev server port for each frontend. If running both frontend apps at the same time, start them separately and use the ports printed by Vite.

## API Environment

`apps/api/.env` is loaded by Nest `ConfigModule`. Do not commit secrets or copy secret values into documentation.

Expected API variables:

```bash
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
JWT_SECRET=
SUPER_ADMIN_EMAIL=
SUPER_ADMIN_PASSWORD=
PORT=
```

`PORT` is optional. `JWT_SECRET` is required for admin auth token signing. When `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` are present, the API bootstraps that account as `super_admin`.

TypeORM is configured with `synchronize: true`, so local database schemas may be changed automatically when entities change. Be careful when pointing the app at shared or production-like databases.

## Validation Commands

API:

```bash
pnpm --filter api build
pnpm --filter api lint
pnpm --filter api test
pnpm --filter api test:e2e
```

Admin:

```bash
pnpm --filter admin build
pnpm --filter admin lint
```

Storefront:

```bash
pnpm --filter storefront build
pnpm --filter storefront lint
```

There are no root aggregate build, lint, or test scripts currently. Use filtered package commands.

## Code Notes

- API source lives under `apps/api/src`.
- API modules are registered in `apps/api/src/app.module.ts`.
- Keep management APIs under `api/admin/*` and guard them with `AdminAuthGuard`.
- Keep storefront/customer APIs under `api/*` and return public response shapes instead of raw admin entities.
- Admin catalog routes include `api/admin/categories`, `api/admin/banners`, `api/admin/products`, and `api/admin/orders`.
- Public storefront-facing routes include `api/categories`, `api/products`, `api/products/:id`, `api/banners/home`, `api/banners/category/:categoryId`, and `POST api/orders`.
- Public product responses should not expose admin-only fields such as `sku`, exact `stock`, `isActive`, or timestamps.
- Admin users use the `admin-user` table and UUID primary keys.
- Password handling uses `bcrypt`; auth token signing uses `jsonwebtoken`.
- Frontend entrypoints are `apps/admin/src/main.tsx` and `apps/storefront/src/main.tsx`.
- Both frontend apps currently contain Vite starter UI; expect shared patterns between them.

## Agent Workflow

- Prefer `rg` and `rg --files` for searching.
- Keep changes scoped to the relevant app or package.
- Do not overwrite local `.env` files or expose secret values.
- Do not rely on a database being available unless the task explicitly needs API runtime verification.
- Before changing shared workspace configuration, check all three app package scripts.
- If you add root scripts, keep existing filtered package commands working.
