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

The admin app proxies `/api` to `http://localhost:3000` in Vite development, so run the API alongside `pnpm admin:dev` for login and management workflows.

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
- Admin list routes return paginated responses with `items`, `total`, `page`, `limit`, and `totalPages`; accept `page`, `limit`, and optional `search`.
- Admin upload route is `POST api/admin/uploads` with multipart field `file`. It stores files under `apps/api/public/uploads` and serves them from `/uploads/:name`.
- Admin upload cleanup route is `POST api/admin/uploads/cleanup`. It moves unused files to `apps/api/public/archived` on the first run and deletes still-unused archived files on the next run.
- Public storefront-facing routes include `api/categories`, `api/products`, `api/products/:id`, `api/banners/home`, `api/banners/category/:categoryId`, and `POST api/orders`.
- Public product responses should not expose admin-only fields such as `sku`, exact `stock`, `isActive`, or timestamps.
- Admin users use the `admin-user` table and UUID primary keys.
- Password handling uses `bcrypt`; auth token signing uses `jsonwebtoken`.
- Frontend entrypoints are `apps/admin/src/main.tsx` and `apps/storefront/src/main.tsx`.
- The admin app is a working shop management console for guarded category, banner, product, and order workflows.
- Admin menu sections use distinct browser routes. Table/list pages stay at `/products`, `/categories`, `/banners`, and `/orders`; create/edit forms use `/add` and `/edit/:id` child paths.
- Admin routes are defined centrally in `apps/admin/src/app/routes/index.tsx` with React Router Data Router.
- Admin routed page files live in `features/<domain>/pages` using named files such as `products-page.tsx` and `product-form-page.tsx`; `pages/index.ts` is a barrel export only.
- Admin form/detail UI lives in `features/<domain>/components`, not inside route config files.
- The admin `/components` route is the UI consistency reference. Update it first when introducing or changing shared UI patterns.
- Admin shared shadcn primitives live in `apps/admin/src/shared/components/ui`; project-specific shared controls live in `apps/admin/src/shared/components/custom`.
- Admin feature pages should use the same shared controls shown in `/components`, including `Button`, `Input`, `Textarea`, `Select`, `Table`, `Badge`, `InputGroup`, and `ComboboxMultiple`.
- Admin forms use React Hook Form with Zod validation.
- Product rich text editing uses TipTap with formatting controls and image upload insertion.
- Delete actions stay in table rows and must show a confirmation modal before calling delete APIs.
- The admin UI stores the auth token in local storage under `clothing-shop-admin-token`.
- The storefront app currently contains Vite starter UI; replace it with customer-facing flows when implementing storefront work.

## Agent Workflow

- Prefer `rg` and `rg --files` for searching.
- Keep changes scoped to the relevant app or package.
- Do not overwrite local `.env` files or expose secret values.
- Do not rely on a database being available unless the task explicitly needs API runtime verification.
- Before changing shared workspace configuration, check all three app package scripts.
- If you add root scripts, keep existing filtered package commands working.
