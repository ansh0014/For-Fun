# Portfolio Live Presence — VS Code Extension

Minimal, zero-runtime-dependency TypeScript extension that pushes only your root workspace name and active `languageId` to your Go backend while VS Code is focused.

## Privacy Guarantees
- Never reads or sends file contents, raw file paths, or filenames.
- Automatically skips `.env*`, `*.pem`, `*.key`, `credentials*`, and untitled/output editors.
- Optional `livePresence.privateWorkspaces` blocklist and `livePresence.hideWorkspaceName` setting mask private repos as `"a private project"`.
- Fails silently to the `Live Presence` OutputChannel (never shows popups).

## Build & Install Locally

```powershell
cd D:\Downloads\Potfolio\For-Fun\Anshul\vscode-extension
npm install
npm run package
code --install-extension portfolio-live-presence-0.1.0.vsix
```

## Configure in VS Code User Settings (`Ctrl+,`)
Search for **Live Presence** and set:
- **Live Presence: Endpoint Url** → `http://127.0.0.1:8080/api/vscode/heartbeat` (or your Render URL `https://<your-app>.onrender.com/api/vscode/heartbeat`)
- **Live Presence: Api Secret** → matching `VSCODE_API_SECRET` from `backend/.env` / Render
- *(Optional)* **Live Presence: Private Workspaces** → any folder names you want masked
