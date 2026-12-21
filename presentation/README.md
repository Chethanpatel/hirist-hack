# hirist voice: presentation kit

Everything for the hirist techground pitch, in one folder. Matches the `feature/applications` branch: live hirist job search, one-tap Apply, My applications and the hirist console.

## Suggested run order (about 5 minutes)

0. **Read `pitch-transcript.md`**: the full spoken pitch (job seekers and recruiters), with demo cues and backup lines.
1. **Deck, slides 1–3** (both sides of the problem, what we built). Open `1-pitch-deck/hirist-voice-pitch.pdf` or `.pptx`. The PowerPoint has the speaker notes.
2. **Demo film, 1:55** (fits the 2-minute submission limit). Play `2-demo-video/hirist-voice-demo.mp4`. It has narration and captions, so it works with or without sound.
3. **Live demo.** Run the app (see below), tap **Start voice**, say a role, pick a number, answer, then tap **Apply with my Fit Score**. Open **Console** and move the application to *shortlisted*, then show **My applications**.
4. **Deck, slides 10–12** (why it matters, what it runs on, close). Slides 4–9 repeat the demo screens, for when there is no live demo.
5. **Q&A:** open `3-architecture/architecture.html` for how it works.

If the room is loud, tap a job card instead of saying its number.

## What's in here

| Folder | What | Open with |
| --- | --- | --- |
| `1-pitch-deck/` | 12-slide pitch: `hirist-voice-pitch.pdf`, `hirist-voice-pitch.pptx` (with notes), `slides/` as PNGs, `speaker-notes.md` | Any PDF viewer, PowerPoint, Keynote or Google Slides |
| `2-demo-video/` | `hirist-voice-demo.mp4` (1080p, 1:55, narration and music), `cover.png` and `cover.jpg`, and `index.html`, a watch page with chapters and the script | Any video player; the watch page in a browser |
| `3-architecture/` | `architecture.html`: diagram, six client tools, features, API routes, run steps | A browser |
| `4-plain-guide/` | `index.html`: the product explained for non-technical people | A browser |
| `pitch-transcript.md` | The 3-minute pitch script: problem from both sides, live demo cues, why it matters, close, Q&A backups | Any text viewer |
| `screenshots/` | Sharp (2880×1800) screenshots of every screen: home, shortlist, live screen, scorecard, apply, sign in, My applications, console | Any image viewer |

## Online copies

These are private to the owner until shared from each page on claude.ai. The deck page can also export to PowerPoint, PDF or Google Slides.

- Pitch deck: https://claude.ai/artifact/RauGAMm3JgBXyqsC3DHsUY
- Demo film watch page: https://claude.ai/artifact/LSm3spRjWK2dimeKDkrb8o
- Architecture: https://claude.ai/artifact/CW23gYd1Qz7zC1szxVKPzV
- Plain-language guide: https://claude.ai/artifact/BgUqvctXa9qCvCEVd2uSvA

## Run the app for the live demo

```bash
cd web
npm install
cp .env.example .env   # set VITE_ELEVENLABS_AGENT_ID and HIRIST_MCP_AUTH
npm run dev            # API on :8787, app on :5173
```

Then open http://localhost:5173. `?demo=jobs`, `?demo=screen` and `?demo=score` jump to a screen without voice.

## Notes

- Screenshots, slides and the film use the app's demo mode with fictional sample data (Asha, Lumen Commerce and the rest). Each one is labelled "sample data". A live session shows real hirist jobs.
- The film's voices are macOS computer voices. For the ElevenLabs prize, consider re-recording the narration with an ElevenLabs voice.
