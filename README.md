<div align="center">

<img src="presentation/2-demo-video/cover.jpg" alt="hirist voice" width="100%" />

# hirist voice

**Talk for three minutes. Get hired on real skills.**

A voice-first screening and matching layer for [hirist](https://www.hirist.com). Candidates speak instead of uploading a résumé, get matched to a handful of live hirist jobs, prove themselves in a short voice screen, and apply with a verified Fit Score.

![React](https://img.shields.io/badge/React-19-0c0d10?style=flat-square&logo=react&logoColor=fa4716)
![Vite](https://img.shields.io/badge/Vite-8-0c0d10?style=flat-square&logo=vite&logoColor=fa4716)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-0c0d10?style=flat-square&logo=tailwindcss&logoColor=fa4716)
![ElevenLabs](https://img.shields.io/badge/ElevenLabs-voice%20agent-0c0d10?style=flat-square&logoColor=fa4716)
![hirist MCP](https://img.shields.io/badge/hirist-MCP-fa4716?style=flat-square)
![Node](https://img.shields.io/badge/Node-24-0c0d10?style=flat-square&logo=nodedotjs&logoColor=fa4716)

Built at **hirist techground** · Bengaluru · December 2026

[Pitch deck](docs/pitch/index.html) · [Deck PDF](docs/pitch/hirist-voice-pitch.pdf) · [Demo video](presentation/2-demo-video/hirist-voice-demo.mp4) · [Architecture](presentation/3-architecture/architecture.html)

</div>

---

## The problem, from both sides

Numbers below come from hirist's own data, pulled through the hirist MCP.

| | |
|---|---|
| **1.4M** applications from **100K** candidates | about **14 applications per candidate** |
| **2,376** applications on a single job | **1,662** jobs drew 100+ applications |
| **~82%** of applications stay at "Applied" | they are never opened |
| **~1 in 64** applications gets shortlisted | |

**Job seekers** apply to 100 roles and hear nothing back.
**Recruiters** get stacks of AI-polished résumés that all read the same. The résumé has stopped being evidence.

## The idea

Replace the résumé with a conversation. You can't AI-write a live conversation.

| Step | What happens |
|---|---|
| **01 · Say it** | *"Java engineer, three years, Bangalore, 25 LPA plus."* No upload, no form. |
| **02 · Match** | The agent searches **live hirist jobs** through the hirist MCP and ranks them by skills, experience, city and salary. Five real jobs, not five hundred. It never invents a job. |
| **03 · Prove it** | Pick a job by voice or tap. A voice interviewer asks about your project, then three technical questions for that role. Every answer is scored. |
| **04 · Apply** | One tap sends the application, Fit Score and transcript to hirist. Recruiters rank by evidence, and you watch your status change. |

<p align="center">
  <img src="presentation/2-demo-video/hirist-voice-demo.gif" alt="hirist voice demo" width="90%" />
</p>

<table>
  <tr>
    <td width="33%"><img src="presentation/screenshots/jobs.png" alt="Shortlist" /><br/><sub><b>Real jobs, match scores</b></sub></td>
    <td width="33%"><img src="presentation/screenshots/screen.png" alt="Screen" /><br/><sub><b>Live voice screen</b></sub></td>
    <td width="33%"><img src="presentation/screenshots/score.png" alt="Fit Score" /><br/><sub><b>Verified Fit Score</b></sub></td>
  </tr>
</table>

## Pitch deck

Three slides in the hirist theme. Open [`docs/pitch/index.html`](docs/pitch/index.html) in a browser (arrow keys or click to move, `f` for fullscreen), or use the [PDF](docs/pitch/hirist-voice-pitch.pdf).

<table>
  <tr>
    <td width="33%"><img src="docs/pitch/slides/slide-1.jpg" alt="Slide 1: the problem" /></td>
    <td width="33%"><img src="docs/pitch/slides/slide-2.jpg" alt="Slide 2: the product" /></td>
    <td width="33%"><img src="docs/pitch/slides/slide-3.jpg" alt="Slide 3: why it wins" /></td>
  </tr>
  <tr>
    <td><sub><b>01 · The problem</b></sub></td>
    <td><sub><b>02 · hirist voice</b></sub></td>
    <td><sub><b>03 · Why this wins</b></sub></td>
  </tr>
</table>

## What's built

- **Live job search.** The server proxies hirist's `search_jobs` over MCP, so the hirist token never reaches the browser. Results are ranked with spread-out match scores.
- **Voice agent.** An ElevenLabs Conversational AI agent drives the flow through client tools: `saveCandidateProfile`, `searchJobs`, `selectJob`, `recordScore`, `showScorecard`.
- **Scores at every step.** Profile, shortlist, project, drill and the final Fit Score, plus a live transcript log.
- **Candidate accounts.** Sign in with email, apply with one tap, and track every application under *My applications*.
- **hirist console.** A password-protected admin view of all applications and screening sessions, ranked by score, with status changes (shortlisted, interview, offer, rejected) that the candidate sees within seconds.
- **No invented data.** If hirist search is not configured or fails, the app and the agent say so.

### Roadmap

- Voice-only apply: *"apply to number two"*, with no keyboard at all
- Recruiter-side ranking with hirist `match_candidates_to_job`
- Sharper, role-specific questions from the full job description via `get_job`
- Funnel per job (applications, views, shortlists), so candidates know where they stand

## Architecture

```
 Candidate (voice)
        │  WebRTC
        ▼
 ElevenLabs agent ──client tools──▶ React app (Vite · Tailwind)
                                        │  /api
                                        ▼
                                  Node 24 server ──MCP──▶ hirist (live jobs)
                                        │
                                        ▼
                                  SQLite (users · applications · sessions)
```

| Layer | Stack |
|---|---|
| Frontend | React 19, Vite 8, Tailwind v4, `@elevenlabs/react` |
| Voice | ElevenLabs Conversational AI with client tools |
| Jobs data | hirist MCP (`search_jobs`), proxied server-side |
| Backend | Node 24 `node:http` and `node:sqlite`, no extra dependencies |
| Deploy | Render Blueprint, one web service and a persistent disk |

More detail in [`presentation/3-architecture/architecture.html`](presentation/3-architecture/architecture.html).

## Run locally

```bash
cd web
npm install
cp .env.example .env
npm run dev          # API on :8787, app on :5173
```

Set these in `web/.env`:

| Variable | What it is |
|---|---|
| `VITE_ELEVENLABS_AGENT_ID` | The ElevenLabs agent ID |
| `HIRIST_MCP_AUTH` | The hirist MCP token, including the `Bearer ` prefix |
| `ADMIN_PASSWORD` | Optional locally. Locks the Console and Sessions tabs. |

| URL | View |
|---|---|
| `http://localhost:5173` | Interview |
| `#applications` | My applications |
| `#console` | hirist console (applications) |
| `#sessions` | Screening sessions |
| `?demo=jobs` · `?demo=screen` · `?demo=score` | Preview UI states without voice |

`web/.env` is git-ignored. Keys and tokens never go in the repo.

## Deploy (Render)

One web service serves the UI and the API, with a persistent disk for SQLite.

1. On render.com, choose **New → Blueprint** and select this repo. Render reads `render.yaml`.
2. Set the three secrets above in the Render dashboard.
3. Deploy. The health check is `/api/health`.

To run the production build locally: `cd web && npm run build && npm start` (port 8787).

---

<div align="center">

**Skip the PDF. Show what you can actually do.**

<sub>Built for hirist techground 2026 · Data via the hirist MCP. Names of people and companies in the dataset are fictional.</sub>

</div>
