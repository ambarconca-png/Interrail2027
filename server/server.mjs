// Interrail 2027 – kleiner Server: liefert die App aus und speichert die
// Reisedaten in Postgres, damit alle Handys denselben Stand sehen.
//
// Umgebungsvariablen:
//   DATABASE_URL   postgres://user:pass@host:5432/db
//   APP_PASSWORD   gemeinsames Passwort für Ambar & Dällen
//   PUBLIC_DIR     Ordner mit index.html usw. (Standard: ../ relativ zu dieser Datei)
//   PORT           Standard 3000

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.resolve(process.env.PUBLIC_DIR || path.join(here, '..'));
const APP_PASSWORD = process.env.APP_PASSWORD || '';
const SECURE_COOKIE = process.env.NODE_ENV === 'production';
const SESSION_COOKIE = 'ir_session';
const SESSION_DAYS = 365;
const MAX_BODY = 2 * 1024 * 1024;

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL fehlt');
if (APP_PASSWORD.length < 8) throw new Error('APP_PASSWORD fehlt oder ist kürzer als 8 Zeichen');

const sql = postgres(process.env.DATABASE_URL, { max: 5, onnotice: () => {} });

async function migrate() {
  await sql`create table if not exists trip_state (
    id integer primary key,
    version integer not null,
    data jsonb,
    updated_at timestamptz not null default now()
  )`;
  await sql`create table if not exists sessions (
    token_hash text primary key,
    expires_at timestamptz not null
  )`;
  await sql`insert into trip_state (id, version, data) values (1, 0, null) on conflict do nothing`;
  await sql`delete from sessions where expires_at < now()`;
}

/* ---------- Hilfen ---------- */
const sha256 = (s) => createHash('sha256').update(s).digest();
const hashToken = (t) => sha256(t).toString('hex');

function send(res, status, body, headers = {}) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  res.writeHead(status, {
    'Content-Type': isJson ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(isJson ? JSON.stringify(body) : body);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw Object.assign(new Error('zu gross'), { status: 413 });
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch { throw Object.assign(new Error('ungültiges JSON'), { status: 400 }); }
}

function getCookie(req, name) {
  const m = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(name + '='));
  return m ? decodeURIComponent(m.slice(name.length + 1)) : '';
}

async function isLoggedIn(req) {
  const token = getCookie(req, SESSION_COOKIE);
  if (!token) return false;
  const rows = await sql`select 1 from sessions where token_hash = ${hashToken(token)} and expires_at > now()`;
  return rows.length > 0;
}

/* ---------- API ---------- */
let failedLogins = 0;

async function api(req, res, pathname) {
  if (pathname === '/api/login' && req.method === 'POST') {
    const { password } = await readJson(req);
    const ok = typeof password === 'string' && timingSafeEqual(sha256(password), sha256(APP_PASSWORD));
    if (!ok) {
      failedLogins++;
      await new Promise((r) => setTimeout(r, Math.min(1000 * failedLogins, 10000)));
      return send(res, 401, { error: 'Falsches Passwort' });
    }
    failedLogins = 0;
    const token = randomBytes(32).toString('base64url');
    await sql`insert into sessions (token_hash, expires_at)
      values (${hashToken(token)}, now() + ${SESSION_DAYS + ' days'}::interval)`;
    const cookie = [`${SESSION_COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax',
      `Max-Age=${SESSION_DAYS * 86400}`, SECURE_COOKIE && 'Secure'].filter(Boolean).join('; ');
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie });
  }

  if (pathname === '/api/logout' && req.method === 'POST') {
    const token = getCookie(req, SESSION_COOKIE);
    if (token) await sql`delete from sessions where token_hash = ${hashToken(token)}`;
    return send(res, 200, { ok: true }, { 'Set-Cookie': `${SESSION_COOKIE}=; Path=/; Max-Age=0` });
  }

  if (!(await isLoggedIn(req))) return send(res, 401, { error: 'Nicht angemeldet' });

  if (pathname === '/api/state' && req.method === 'GET') {
    const [row] = await sql`select version, data from trip_state where id = 1`;
    return send(res, 200, row);
  }

  if (pathname === '/api/state' && req.method === 'PUT') {
    const { baseVersion, data } = await readJson(req);
    if (!Number.isInteger(baseVersion) || !data || typeof data !== 'object' || Array.isArray(data)) {
      return send(res, 400, { error: 'baseVersion und data werden gebraucht' });
    }
    // Nur speichern, wenn niemand dazwischen gespeichert hat – sonst bekommt
    // das Handy den aktuellen Stand zurück, führt zusammen und versucht es erneut.
    const updated = await sql`update trip_state
      set data = ${sql.json(data)}, version = version + 1, updated_at = now()
      where id = 1 and version = ${baseVersion}
      returning version`;
    if (updated.length) return send(res, 200, { version: updated[0].version });
    const [row] = await sql`select version, data from trip_state where id = 1`;
    return send(res, 409, row);
  }

  return send(res, 404, { error: 'Unbekannt' });
}

/* ---------- Statische Dateien ---------- */
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json',
};
const PUBLIC_FILES = new Set(['/index.html', '/style.css', '/app.js', '/sw.js', '/manifest.webmanifest']);

async function serveStatic(req, res, pathname) {
  if (pathname === '/') pathname = '/index.html';
  if (!PUBLIC_FILES.has(pathname) && !/^\/icons\/[\w.-]+\.(png|svg)$/.test(pathname)) return send(res, 404, 'Nicht gefunden');
  try {
    const file = await fs.readFile(path.join(PUBLIC_DIR, pathname));
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(pathname)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : file);
  } catch {
    send(res, 404, 'Nicht gefunden');
  }
}

/* ---------- Start ---------- */
const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  try {
    if (pathname === '/healthz') return send(res, 200, 'ok');
    if (pathname.startsWith('/api/')) return await api(req, res, pathname);
    if (req.method === 'GET' || req.method === 'HEAD') return await serveStatic(req, res, pathname);
    send(res, 405, 'Methode nicht erlaubt');
  } catch (err) {
    if (!err.status) console.error(err);
    if (!res.headersSent) send(res, err.status || 500, { error: err.status ? err.message : 'Serverfehler' });
  }
});

await migrate();
server.listen(PORT, () => console.log(`Interrail 2027 läuft auf Port ${PORT}`));

const shutdown = () => server.close(() => sql.end().then(() => process.exit(0)));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
