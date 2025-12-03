# Auth MFE

Authentication microfrontend that issues and consumes JWTs through the auth backend (`backend/auth-backend`). Exposed to the main host via module federation and reachable at `/auth`.

Default backend URL (dev): `http://localhost:4005` (configurable via `AUTH_API_BASE_URL`).
