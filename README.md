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
