# hirist voice pitch: speaker notes

For the full spoken pitch, see ../pitch-transcript.md.

1. **cover**: Hi, we built hirist voice. The idea is simple: you never upload a resume or touch a job filter. You talk, and you leave with a score a recruiter can use.

2. **problem**: Two people, one broken loop. Job seekers don’t know which jobs fit, so they apply to a hundred and hope. Platforms like hirist get thousands of applications per role, and today almost every resume is written by AI, so screening by hand doesn’t scale. Both sides are drowning, and the PDF is the reason.

3. **solution**: You don’t upload anything; you just talk. It does three things. It finds the few jobs that truly fit you, live from the hirist MCP. It screens you out loud on that job’s real skills, and you can’t paste a ChatGPT answer into a conversation. And it scores you, so recruiters can rank candidates in seconds by skills that were shown, not written.

4. **shortlist**: The agent calls a search tool. Our server asks hirist’s live search, and we rank the real results, so the agent can only talk about jobs that exist. You can apply straight from a card.

5. **screen**: Once you pick a job, the agent reads its core skills and asks about a recent project, then runs a short technical drill. Scores fill in along the top as you answer.

6. **score**: At the end you get a Fit Score with a one-line verdict, strengths and gaps. Right under it: Apply with my Fit Score. The recruiter gets the score and every step score with the application.

7. **apply**: The first time you tap Apply, it asks for your name and email, and that’s your profile. No password. From then on, applying is one tap.

8. **console**: For the hirist team: one table of every application, with match and Fit Scores, filters by status, and a status dropdown. Change it here, and the candidate sees it immediately.

9. **track**: No more waiting in the dark. My applications shows every job you applied to, your scores, and a live status: applied, shortlisted, interview, offer.

10. **why**: For the job seeker: a handful of jobs that fit, one conversation, and proof of skill they carry to every application. For hirist: candidates arrive pre-screened and ranked by real ability. Less time reading AI-written resumes, more time talking to the right people. Tech rebuilt banking, shopping, travel and food. We think hiring starts with a conversation, not a PDF.

11. **stack**: Under the hood: an ElevenLabs voice agent does the talking and scoring. When it needs jobs, our small server calls the hirist MCP with a token that never reaches the browser. The React app shows each step, and a small database keeps profiles, applications and sessions.

12. **close**: It’s live, it runs on the hirist MCP and an ElevenLabs voice agent, and you can try it at our table. hirist voice: the right jobs for candidates, real skills for recruiters. If you liked it, you know where to vote.

