# hirist-hack

Voice-first job shortlister built at hirist techground. Speak your preferences, get live hirist jobs, pick one by voice, run a short technical screen, and get a hirist Fit Score.

## Run locally

```bash
cd web
npm install
cp .env.example .env          # then set VITE_ELEVENLABS_AGENT_ID
npm run dev                   # starts the candidate API (:8787) and the app (:5173)
```

- `http://localhost:5173`: interview
- `http://localhost:5173/#candidates`: stored candidates (SQLite, `web/server/data/`)
- `?demo=jobs|screen|score`: preview UI states without voice

Secrets live only in `web/.env` (git-ignored). The hirist MCP server and its auth token are attached to the ElevenLabs agent in the ElevenLabs dashboard, not in this repo.

## Deploy (Render)

One web service serves the UI and the API, with a persistent disk for the SQLite database.

1. Push this branch, then on render.com: **New → Blueprint** and select this repo. It reads `render.yaml`.
2. Set these secrets in the Render dashboard (they are not in git):
   - `VITE_ELEVENLABS_AGENT_ID`: the agent ID
   - `HIRIST_MCP_AUTH`: the hirist token, with the `Bearer ` prefix
   - `ADMIN_PASSWORD`: the password for the hirist Console and Sessions tabs
3. Deploy. Health check: `/api/health`.

Locally: `cd web && npm run build && npm start` runs the production build on port 8787.
