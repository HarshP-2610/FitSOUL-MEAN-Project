# Website: Overview & API locations

## What this project is (short)
- **Frontend:** Angular (TypeScript) web application (client-side + some SSR support).
- **Backend:** Node.js + Express written in **TypeScript** (server code lives in the `src/` tree).
- **Database:** MongoDB using **Mongoose** models.

## Languages & key libraries
- TypeScript (used throughout frontend and backend)
- Angular (client framework)
- Express (server)
- Mongoose (MongoDB ODM)
- bcryptjs (password hashing)

## Where the APIs are implemented (server-side)
- Main server and all API routes: `src/server.ts`
  - Public endpoints: `/api/register`, `/api/login`, `/api/profile`, `/api/change-password`, `/api/plans`, `/api/contact`, `/api/health`
  - Admin endpoints (require `x-admin-password` header): `/api/admin/stats`, `/api/admin/users`, `/api/admin/plans`, `/api/admin/contacts`, etc.
- Server models: `src/server/models/*` (e.g., `user.model.ts`, `plan.model.ts`, `contact.model.ts`)

## Where the APIs are called (client-side)
- `src/app/services/auth.service.ts` — calls `/api/login`, `/api/profile`, `/api/change-password` (handles login, profile updates).
- `src/app/services/plans.service.ts` — calls `/api/plans` (public plans listing) and admin plan endpoints when needed.
- `src/app/services/admin.service.ts` — calls admin endpoints (e.g., `/api/admin/stats`, `/api/admin/users`, `/api/admin/plans`, `/api/admin/contacts`) and attaches the `x-admin-password` header (development only).
- `src/app/pages/register/register.component.ts` — sends POST to `/api/register` to create a user.

## Dev proxy & local server
- Development proxy: `proxy.conf.json` maps `/api` → `http://localhost:4000` (so client-side requests to `/api/*` are proxied to the backend during development).
- Server default port: looks for `PORT` env var; defaults to `4000` if unset.
- Environment variables used: `MONGO_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (see `src/server.ts`).

## Notes & quick tips
- This project is TypeScript end-to-end — both client and server are TS files.
- Admin access in the sample app is intentionally simplified (static admin password via `x-admin-password`) — **do not** rely on this for production.
- If you need to find where an endpoint is implemented or consumed, search for the path (e.g., `/api/plans`) or for `HttpClient` imports in `src/app/services`.

---
If you'd like, I can add example cURL requests for the most common endpoints or expand this file with a short diagram of client ↔ server calls. 