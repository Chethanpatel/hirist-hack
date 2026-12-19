// Minimal candidate store: node:http + node:sqlite, no extra deps.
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
`)

const upsert = db.prepare(`
  INSERT INTO candidates (id, conversation_id, name, target_role, experience, city, skills, selected_job, final_score, data)
  VALUES (:id, :conversation_id, :name, :target_role, :experience, :city, :skills, :selected_job, :final_score, :data)
  ON CONFLICT(id) DO UPDATE SET
    conversation_id = excluded.conversation_id, name = excluded.name, target_role = excluded.target_role,
    experience = excluded.experience, city = excluded.city, skills = excluded.skills,
    selected_job = excluded.selected_job, final_score = excluded.final_score, data = excluded.data,
    updated_at = datetime('now')
`)
const listStmt = db.prepare(`
  SELECT id, conversation_id, name, target_role, experience, city, skills, selected_job, final_score, created_at, updated_at
  FROM candidates ORDER BY updated_at DESC LIMIT 200
`)
const getStmt = db.prepare(`SELECT * FROM candidates WHERE id = ?`)
const delStmt = db.prepare(`DELETE FROM candidates WHERE id = ?`)

const MAX_BODY = 2 * 1024 * 1024
const ID_RE = /^[A-Za-z0-9_-]{6,80}$/

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(body === undefined ? '' : JSON.stringify(body))
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) { reject(new Error('too large')); req.destroy() }
      else chunks.push(c)
    })
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')) } catch (e) { reject(e) }
    })
    req.on('error', reject)
  })
}

const s = (v, max = 200) => (typeof v === 'string' ? v.slice(0, max) : null)
const hydrate = (row) => row && { ...row, skills: JSON.parse(row.skills ?? '[]'), data: row.data ? JSON.parse(row.data) : undefined }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const parts = url.pathname.split('/').filter(Boolean) // ['api','candidates',id?]
  try {
    if (parts[0] !== 'api') return send(res, 404, { error: 'not found' })
    if (parts[1] === 'health') return send(res, 200, { ok: true })
    if (parts[1] !== 'candidates') return send(res, 404, { error: 'not found' })

    const id = parts[2]
    if (!id && req.method === 'GET') return send(res, 200, listStmt.all().map(hydrate))
    if (!id || !ID_RE.test(id)) return send(res, 400, { error: 'bad id' })

    if (req.method === 'GET') {
      const row = getStmt.get(id)
      return row ? send(res, 200, hydrate(row)) : send(res, 404, { error: 'not found' })
    }
    if (req.method === 'PUT') {
      const body = await readJson(req)
      const p = body.profile ?? {}
      const score = Number(body.scorecard?.score)
      upsert.run({
        id,
        conversation_id: s(body.conversationId),
        name: s(p.name),
        target_role: s(p.role),
        experience: s(p.experience),
        city: s(p.city),
        skills: JSON.stringify(Array.isArray(p.skills) ? p.skills.filter((x) => typeof x === 'string').slice(0, 30) : []),
        selected_job: s(body.selectedJob ? `${body.selectedJob.title} · ${body.selectedJob.company}` : null, 300),
        final_score: Number.isFinite(score) ? Math.round(score) : null,
        data: JSON.stringify(body),
      })
      return send(res, 200, { ok: true, id })
    }
    if (req.method === 'DELETE') {
      delStmt.run(id)
      return send(res, 204)
    }
    send(res, 405, { error: 'method not allowed' })
  } catch (err) {
    console.error(err)
    send(res, 400, { error: 'bad request' })
  }
})

server.listen(PORT, '127.0.0.1', () => console.log(`hirist api on http://127.0.0.1:${PORT}  (db: ${DB_PATH})`))
