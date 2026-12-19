# Hackathon Context & Build Skill: hirist techground

## 1. Event Context
- **Event:** hirist techground (Bengaluru) — 1-day hackathon.
- **Core Theme:** Tech rebuilt banking, shopping, travel, and food, yet getting hired still means a PDF resume, a job portal, and waiting. Build what replaces it.
- **Hard Deadline:** 6:00 PM IST ("LLMs down, whatever state it's in"). Pitches at 6:15 PM.
- **Judging:** NO jury. The 100 developers/builders in the room vote. **Working beats pretty.** A live, bug-free voice demo on stage wins.
- **Prizes Targeted:** ₹50,000 Best Overall (room vote) + Best ElevenLabs Build (3 months ElevenLabs Scale).
- **Available Tools:** hirist MCP server, ElevenLabs Creator (Conversational AI / Agents), $50 Divyam.ai credits.

## 2. What We Are Building (100% Audio-First Job Shortlister & Live Screener)
A single-page React + Vite + Tailwind web app where a candidate never touches a PDF or job portal filter:
1. **Voice Preference Prompt:** User speaks naturally (e.g., *"Data Scientist, 5+ years, product-based only, Python, classical ML, recommendation systems"*).
2. **Pull Top 5 Live Jobs:** The ElevenLabs agent calls the **hirist MCP** to fetch the top 5 matching live jobs and triggers a client tool to display them as 5 clean cards on screen.
3. **Select via Audio (with Click Fallback):** User says *"Let's do number 2"* (or clicks card #2 if the room is loud). The agent highlights that job and reads its core required skills.
4. **Project & Skill Check (Live Q&A):** The agent asks the candidate about a recent project relevant to the JD's skills, then runs a crisp 2–3 question technical drill.
5. **hirist Fit Score:** When the drill ends, the agent triggers a client tool to render a **hirist Match Scorecard (0–100)** with strengths, gaps, and a "Verified — Skip the PDF" badge.

## 3. Technical Implementation Skill (`@elevenlabs/react` v1+)
- **Package:** `npm install @elevenlabs/react`
- **CRITICAL v1+ Requirement:** Wrap the app in `<ConversationProvider>` — `useConversation`, `useConversationControls`, `useConversationStatus`, and `useConversationClientTool` all require a `<ConversationProvider>` ancestor.
- **Client Tools (UI Sync):** Register 3 client tools so the ElevenLabs agent updates the React UI in real time:
  1. `showJobs({ jobs: Array<{ id, title, company, location, experience, skills }> })` -> Renders the 5 job cards.
  2. `selectJob({ jobId: string })` -> Highlights the selected job card and switches UI to "Live Technical Screen" mode.
  3. `showScorecard({ score: number, verdict: string, strengths: string[], gaps: string[] })` -> Displays the final hirist Fit Score screen.
- **Silent Click Fallback:** Allow clicking any of the 5 job cards to call `sendUserMessage("I want to select job number X: [Title]")` so noisy hackathon rooms never break the demo.
- **MCP Integration:** The hirist MCP server is attached directly inside the ElevenLabs Agent dashboard (Workspace MCP enabled -> SSE or Streamable HTTP). No custom backend is needed unless we want a simple Express/FastAPI proxy.
- **UI Rules:** Dark mode, high contrast (readable on a projector), big Start/Stop Voice button, live speaking/listening indicator (`useConversationMode`), and zero unnecessary auth/login screens.

## 4. Coding Rules for This Session
- Optimize for speed and zero runtime crashes over perfection.
- Keep everything in clean, modular React components with TypeScript.
- Include a "Demo Mode / Mock Trigger" button hidden in the corner so we can test the UI states without burning voice minutes.