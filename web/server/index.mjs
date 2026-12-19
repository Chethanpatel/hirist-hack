// Candidate + application store: node:http + node:sqlite, no extra deps.
// Run: node server/index.mjs   (listens on :8787, Vite proxies /api here)
import http from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = Number(process.env.PORT ?? 8787)
const DB_PATH = process.env.DB_PATH ?? join(dirname(fileURLToPath(import.meta.url)), 'data', 'hirist.db')
mkdirSync(dirname(DB_PATH), { recursive: true })

const db = new DatabaseSync(DB_PATH)
db.exec(`
  CREATE TABLE IF NOT EXISTS candidates (
    id              TEXT PRIMARY KEY,
    conversation_id TEXT,
    name            TEXT,
    target_role     TEXT,
    experience      TEXT,
    city            TEXT,
    skills          TEXT,
    selected_job    TEXT,
    final_score     INTEGER,
    data            TEXT NOT NULL,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL UNIQUE,
    role       TEXT,
    city       TEXT,
    skills     TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS applications (
    id            TEXT PRIMARY KEY,
    user_id       TEXT NOT NULL REFERENCES users(id),
    session_id    TEXT,
    job_id        TEXT NOT NULL,
    job_title     TEXT NOT NULL,
    company       TEXT NOT NULL,
    location      TEXT,
    experience    TEXT,
    match_score   INTEGER,
    fit_score     INTEGER,
    step_scores   TEXT NOT NULL DEFAULT '[]',
    verdict       TEXT,
    status        TEXT NOT NULL DEFAULT 'applied',
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (user_id, job_id)
  );
`)

const STATUSES = ['applied', 'shortlisted', 'interview', 'offer', 'rejected']
const ID_RE = /^[A-Za-z0-9_-]{6,80}$/
const MAX_BODY = 2 * 1024 * 1024

// ---------- helpers ----------
const s = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : null)
const sOrEmpty = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const int = (v) => (v === null || v === undefined || v === '' ? null : Number.isFinite(Number(v)) ? Math.round(Math.min(100, Math.max(0, Number(v)))) : null)
const skillList = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim()).filter(Boolean).slice(0, 30) : [])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(body === undefined ? '' : JSON.stringify(body))
}

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) { reject(new HttpError(413, 'too large')); req.destroy() }
      else chunks.push(c)
    })
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')) }
      catch { reject(new HttpError(400, 'invalid json')) }
    })
    req.on('error', reject)
  })
}

const parseJson = (v, fallback) => { try { return JSON.parse(v ?? 'null') ?? fallback } catch { return fallback } }

function hydrateUser(row) {
  return row && { ...row, skills: parseJson(row.skills, []) }
}

function hydrateApp(row) {
  return row && { ...row, step_scores: parseJson(row.step_scores, []) }
}

// ---------- prepared statements ----------
const candUpsert = db.prepare(`
  INSERT INTO candidates (id, conversation_id, name, target_role, experience, city, skills, selected_job, final_score, data)
  VALUES (:id, :conversation_id, :name, :target_role, :experience, :city, :skills, :selected_job, :final_score, :data)
  ON CONFLICT(id) DO UPDATE SET
    conversation_id = excluded.conversation_id, name = excluded.name, target_role = excluded.target_role,
    experience = excluded.experience, city = excluded.city, skills = excluded.skills,
    selected_job = excluded.selected_job, final_score = excluded.final_score, data = excluded.data,
    updated_at = datetime('now')
`)
const candList = db.prepare(`
  SELECT id, conversation_id, name, target_role, experience, city, skills, selected_job, final_score, created_at, updated_at
  FROM candidates ORDER BY updated_at DESC LIMIT 200
`)
const candGet = db.prepare(`SELECT * FROM candidates WHERE id = ?`)
const candDel = db.prepare(`DELETE FROM candidates WHERE id = ?`)

const userByEmail = db.prepare(`SELECT * FROM users WHERE email = ?`)
const userById = db.prepare(`SELECT * FROM users WHERE id = ?`)
const userInsert = db.prepare(`INSERT INTO users (id, name, email, role, city, skills) VALUES (?, ?, ?, ?, ?, ?)`)
const userUpdate = db.prepare(`UPDATE users SET name = ?, role = ?, city = ?, skills = ? WHERE id = ?`)

const appByUserJob = db.prepare(`SELECT * FROM applications WHERE user_id = ? AND job_id = ?`)
const appInsert = db.prepare(`
  INSERT INTO applications (id, user_id, session_id, job_id, job_title, company, location, experience, match_score, fit_score, step_scores, verdict)
  VALUES (:id, :user_id, :session_id, :job_id, :job_title, :company, :location, :experience, :match_score, :fit_score, :step_scores, :verdict)
`)
const appUpdateFit = db.prepare(`
  UPDATE applications SET session_id = COALESCE(:session_id, session_id), fit_score = COALESCE(:fit_score, fit_score),
    step_scores = :step_scores, verdict = COALESCE(:verdict, verdict), updated_at = datetime('now')
  WHERE id = :id
`)
const appGet = db.prepare(`SELECT * FROM applications WHERE id = ?`)
const appStatus = db.prepare(`UPDATE applications SET status = ?, updated_at = datetime('now') WHERE id = ?`)
const appsByUser = db.prepare(`SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC`)
const appsAll = db.prepare(`
  SELECT a.*, u.name AS candidate_name, u.email AS candidate_email, u.role AS candidate_role, u.city AS candidate_city
  FROM applications a JOIN users u ON u.id = a.user_id
  ORDER BY a.created_at DESC LIMIT 500
`)

// ---------- routes ----------
async function route(req, res, parts, url) {
  const [root, resource, id, sub] = parts // api / resource / id / sub
  if (root !== 'api') throw new HttpError(404, 'not found')
  if (resource === 'health') return send(res, 200, { ok: true })

  // Candidate sessions (interview transcripts + scores)
  if (resource === 'candidates') {
    if (!id && req.method === 'GET') return send(res, 200, candList.all().map((r) => ({ ...r, skills: parseJson(r.skills, []) })))
    if (!id || !ID_RE.test(id)) throw new HttpError(400, 'bad id')
    if (req.method === 'GET') {
      const row = candGet.get(id)
      if (!row) throw new HttpError(404, 'not found')
      return send(res, 200, { ...row, skills: parseJson(row.skills, []), data: parseJson(row.data, {}) })
    }
    if (req.method === 'PUT') {
      const body = await readJson(req)
      const p = body.profile ?? {}
      candUpsert.run({
        id,
        conversation_id: s(body.conversationId),
        name: s(p.name),
        target_role: s(p.role),
        experience: s(p.experience),
        city: s(p.city),
        skills: JSON.stringify(skillList(p.skills)),
        selected_job: s(body.selectedJob ? `${body.selectedJob.title} · ${body.selectedJob.company}` : null, 300),
        final_score: int(body.scorecard?.score),
        data: JSON.stringify(body),
      })
      return send(res, 200, { ok: true, id })
    }
    if (req.method === 'DELETE') { candDel.run(id); return send(res, 204) }
    throw new HttpError(405, 'method not allowed')
  }

  // Candidate accounts: sign up / update profile by email (no password for the demo).
  if (resource === 'users') {
    if (req.method === 'POST' && !id) {
      const body = await readJson(req)
      const name = s(body.name, 80)
      const email = s(body.email, 120)?.toLowerCase()
      if (!name) throw new HttpError(400, 'name is required')
      if (!email || !EMAIL_RE.test(email)) throw new HttpError(400, 'a valid email is required')
      const skills = JSON.stringify(skillList(body.skills))
      const existing = userByEmail.get(email)
      if (existing) {
        // Re-submitting the same email updates the profile; blank fields keep their old values.
        const keepSkills = skillList(body.skills).length ? skills : existing.skills
        userUpdate.run(
          name,
          s(body.role, 120) || existing.role,
          s(body.city, 120) || existing.city,
          keepSkills,
          existing.id,
        )
        return send(res, 200, hydrateUser(userById.get(existing.id)))
      }
      const newId = crypto.randomUUID().replace(/-/g, '')
      userInsert.run(newId, name, email, s(body.role, 120), s(body.city, 120), skills)
      return send(res, 201, hydrateUser(userById.get(newId)))
    }
    if (!id || !ID_RE.test(id)) throw new HttpError(400, 'bad id')
    const user = userById.get(id)
    if (!user) throw new HttpError(404, 'user not found')
    if (sub === 'applications' && req.method === 'GET') {
      return send(res, 200, appsByUser.all(id).map(hydrateApp))
    }
    if (req.method === 'GET') return send(res, 200, hydrateUser(user))
    throw new HttpError(405, 'method not allowed')
  }

  // Applications. POST = apply (one per user per job; repeat apply just refreshes fit score).
  if (resource === 'applications') {
    if (req.method === 'GET' && !id) {
      const status = url.searchParams.get('status')
      const rows = appsAll.all().map(hydrateApp)
      return send(res, 200, status && STATUSES.includes(status) ? rows.filter((r) => r.status === status) : rows)
    }
    if (req.method === 'POST' && !id) {
      const body = await readJson(req)
      const userId = s(body.userId, 80)
      const job = body.job ?? {}
      if (!userId || !userById.get(userId)) throw new HttpError(400, 'sign in before applying')
      const jobId = s(job.id, 80)
      if (!jobId) throw new HttpError(400, 'job id is required')
      const stepScores = Array.isArray(body.stepScores) ? body.stepScores.slice(0, 10) : []
      const fit = int(body.fitScore)
      const verdict = s(body.verdict, 300)
      const sessionId = s(body.sessionId, 80)
      const prior = appByUserJob.get(userId, jobId)
      if (prior) {
        appUpdateFit.run({
          id: prior.id,
          session_id: sessionId,
          fit_score: fit,
          step_scores: JSON.stringify(stepScores.length ? stepScores : parseJson(prior.step_scores, [])),
          verdict,
        })
        return send(res, 200, hydrateApp(appGet.get(prior.id)))
      }
      const newId = crypto.randomUUID().replace(/-/g, '')
      appInsert.run({
        id: newId,
        user_id: userId,
        session_id: sessionId,
        job_id: jobId,
        job_title: s(job.title, 200) ?? 'Untitled role',
        company: s(job.company, 120) ?? 'Unknown company',
        location: s(job.location, 120),
        experience: s(job.experience, 60),
        match_score: int(job.matchScore),
        fit_score: fit,
        step_scores: JSON.stringify(stepScores),
        verdict,
      })
      return send(res, 201, hydrateApp(appGet.get(newId)))
    }
    if (!id || !ID_RE.test(id)) throw new HttpError(400, 'bad id')
    if (req.method === 'PATCH') {
      const body = await readJson(req)
      if (!STATUSES.includes(body.status)) throw new HttpError(400, `status must be one of ${STATUSES.join(', ')}`)
      if (!appGet.get(id)) throw new HttpError(404, 'application not found')
      appStatus.run(body.status, id)
      return send(res, 200, hydrateApp(appGet.get(id)))
    }
    if (req.method === 'GET') {
      const row = appGet.get(id)
      return row ? send(res, 200, hydrateApp(row)) : send(res, 404, { error: 'not found' })
    }
    throw new HttpError(405, 'method not allowed')
  }

  throw new HttpError(404, 'not found')
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const parts = url.pathname.split('/').filter(Boolean)
  try {
    await route(req, res, parts, url)
  } catch (err) {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message })
    console.error(err)
    send(res, 400, { error: 'bad request' })
  }
})

server.listen(PORT, '127.0.0.1', () => console.log(`hirist api on http://127.0.0.1:${PORT}  (db: ${DB_PATH})`))
