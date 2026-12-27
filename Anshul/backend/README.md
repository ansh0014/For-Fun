# Portfolio Live Presence Backend (Go)

Zero-dependency Go HTTP + SSE server for live Spotify status (20s cache + OAuth2 refresh) and VS Code heartbeats, with optional Upstash Redis REST persistence for Render.

## Local Setup (Get Your `SPOTIFY_REFRESH_TOKEN`)

1. Copy `.env.example` to `.env` and fill in `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `AUTH_ADMIN_SECRET`.
2. In the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), add Redirect URI:
   `http://127.0.0.1:8080/auth/spotify/callback`
3. Start the server:
   ```bash
   cd backend
   go run .
   ```
4. Open in your browser:
   `http://127.0.0.1:8080/auth/spotify?secret=<YOUR_AUTH_ADMIN_SECRET>`
5. Approve access — the callback page prints `SPOTIFY_REFRESH_TOKEN=...`. Paste it into `.env` and Render.

## Deploy on Render

- **Service Type:** Web Service (Go)
- **Root Directory:** `Anshul/backend` (or `backend` if repo root is `Anshul`)
- **Build Command:** `go build -o server .`
- **Start Command:** `./server`
- **Health Check Path:** `/healthz`
- **Environment Variables:** `ALLOWED_ORIGIN`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`, `SPOTIFY_REDIRECT_URI`, `AUTH_ADMIN_SECRET`, `VSCODE_API_SECRET`, and optionally `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`.
