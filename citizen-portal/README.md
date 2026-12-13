# Citizen Portal

The citizen frontend uses React and Vite. Its authentication, messages, and menu
API runs in the project's top-level `backend/` folder (`backend/src/citizen/`) with Express and PostgreSQL.

## Development

Install both sets of dependencies from the project root:

```sh
npm --prefix citizen-portal install
npm --prefix backend install
```

Configure `backend/.env` using `backend/.env.example`, and set up PostgreSQL as
described in [the backend README](../backend/README.md). Then run:

```sh
npm run dev:citizen
```

From inside `citizen-portal/`, `npm run dev` starts the same flow. It starts the
backend, waits for its health endpoint, and starts Vite. An already running
citizen backend is reused. Ctrl+C stops the processes started by this command.

API calls use `/api` on the frontend origin. Vite proxies them to the citizen
backend, including session cookies. The backend port comes from `PORT` or
`backend/.env`, defaulting to `5000`.

When managing the backend separately, use `npm run dev:frontend`. Copy the
frontend `.env.example` to `.env` if you need to change `API_PROXY_TARGET`.
For a deployed frontend with a separate API, set `VITE_API_BASE_URL` to the full
API URL, including `/api`, and configure the backend's allowed frontend origin.
Otherwise, configure your host to forward `/api` to the backend.

## Checks

```sh
npm --prefix citizen-portal test
npm --prefix citizen-portal run build
npm --prefix backend test
npm --prefix backend run test:integration
```

The backend integration suite requires PostgreSQL and rolls back its test data.
