# Auth Backend

Lightweight Express API that issues JWTs for the auth microfrontend (`apps/auth`).

## Scripts

- `pnpm dev` – start with nodemon on port 4005 (default).
- `pnpm start` – start with node.

## Environment

- `PORT` (default `4005`)
- `JWT_SECRET` (default `dev-secret`)
- `JWT_TTL` (default `1h`)
