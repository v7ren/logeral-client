# Deployment domains (v7ren.com)

This project uses **three domains** that map to three services/ports:

| Port | Domain | Service |
|------|--------|---------|
| **3000** | **https://v7ren.com** | User frontend (main app using logeral-auth) |
| **3001** | **https://3001.v7ren.com** | logeral backend (Flask auth server) |
| **3002** | **https://3002.v7ren.com** | logeral dashboard (platform UI) |

Use these when configuring:

- **NEXT_PUBLIC_AUTH_BASE_URL** (user app): `https://3001.v7ren.com`
- **FRONTEND_URL** (backend .env): `https://v7ren.com` (user app) for OAuth redirects
- **LOGERAL_BACKEND_URL** / **NEXT_PUBLIC_LOGERAL_BACKEND_URL** (dashboard): `https://3001.v7ren.com`
- **Google OAuth callback** (hosted): `https://3001.v7ren.com/auth/oauth/google/callback`
- **CORS**: backend allows `https://v7ren.com`, `https://3001.v7ren.com`, `https://3002.v7ren.com`

For local development, use `http://localhost:3000`, `http://localhost:3001`, and `http://localhost:3002` and set the corresponding env vars in `.env.local` or `.env`.
