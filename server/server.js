'use strict';
/* Sundargaan API: Google sign-in, auditions and judging.
   Plain Node 22.13+ with no npm packages. Data lives in one SQLite file plus an uploads folder.
   Settings come from environment variables (see .env.example and README.md). */
const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const env = process.env;
const PORT = +env.PORT || 8787;
const HOST = env.HOST || '127.0.0.1';                       // Caddy sits in front; never expose this port
const API_URL = (env.API_URL || 'http://localhost:' + PORT).replace(/\/$/, '');
const ORIGINS = (env.SITE_ORIGINS || 'http://localhost:8083').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
const GOOGLE_ID = env.GOOGLE_CLIENT_ID || '';
const GOOGLE_SECRET = env.GOOGLE_CLIENT_SECRET || '';
const JUDGES = new Set((env.JUDGES || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean));
const DATA = path.resolve(env.DATA_DIR || path.join(__dirname, 'data'));
const UPLOADS = path.join(DATA, 'uploads');
const SECURE = API_URL.startsWith('https://');
const MAX_UPLOAD = 25 * 1024 * 1024;
const SESSION_DAYS = 30;
const GENRES = ['Bhatiyali', 'Baul', 'Lokgeet', 'Bhawaiya', 'Lalon Geet', 'Palagaan', 'Sarigaan', 'Prakriti Geet', 'Kirtan', 'Jhumur', 'Other'];
const STATUSES = ['submitted', 'shortlisted', 'selected', 'declined'];
const TYPES = {
  'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac',
  'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/ogg': 'ogg', 'audio/webm': 'weba',
  'audio/amr': 'amr', 'audio/3gpp': '3gp', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/3gpp': '3gp'
};

// ---------------------------------------------------------------- database
fs.mkdirSync(UPLOADS, { recursive: true });
const db = new DatabaseSync(path.join(DATA, 'sundargaan.db'));
db.exec(`
  pragma journal_mode = wal;
  pragma foreign_keys = on;
  create table if not exists users (
    id text primary key, google_sub text unique not null, email text not null, name text, picture text,
    created_at text not null default (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')));
  create table if not exists sessions (
    hash text primary key, user_id text not null references users on delete cascade, expires integer not null);
  create table if not exists uploads (                      -- a recording sent before its application
    user_id text primary key references users on delete cascade, file text not null, type text not null);
  create table if not exists auditions (
    id text primary key, user_id text not null unique references users on delete cascade,
    created_at text not null default (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    name text not null, phone text not null, email text, district text, block text not null, panchayat text,
    village text, genre text not null, instruments text, years integer, story text,
    sample_url text, sample_file text, sample_type text,
    status text not null default 'submitted' check (status in ('submitted', 'shortlisted', 'selected', 'declined')));
  create table if not exists scores (
    audition_id text not null references auditions on delete cascade, judge_email text not null, judge_name text,
    score integer check (score between 1 and 10), decision text check (decision in ('yes', 'maybe', 'no')),
    note text, updated_at text not null, primary key (audition_id, judge_email));
`);
const q = sql => db.prepare(sql);

// ---------------------------------------------------------------- small helpers
const b64 = buf => buf.toString('base64url');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
class Fail extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const isJudge = u => !!u && JUDGES.has(String(u.email).toLowerCase());

function json(res, status, body, headers) {
  res.writeHead(status, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers));
  res.end(JSON.stringify(body));
}
function redirect(res, to, cookies) {
  res.writeHead(302, { Location: to, 'Cache-Control': 'no-store', 'Set-Cookie': cookies || [] });
  res.end();
}
function cookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  });
  return out;
}
function cookie(name, value, maxAge, where) {
  // The public site calls this API from a different origin.  A Lax cookie is
  // set after the OAuth redirect, but is then withheld from fetch('/me'), which
  // makes a successfully signed-in person look anonymous.  Cross-origin API
  // sessions require SameSite=None and, as required by browsers, Secure.
  return name + '=' + value + '; Path=' + (where || '/') + '; Max-Age=' + maxAge + '; HttpOnly; SameSite=' + (SECURE ? 'None' : 'Lax') + (SECURE ? '; Secure' : '');
}
function readJson(req, limit) {
  return new Promise((ok, fail) => {
    const parts = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > (limit || 20000)) { fail(new Fail(413, 'That is too long.')); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch (e) { fail(new Fail(400, 'Bad request.')); } });
    req.on('error', fail);
  });
}
const text = (v, max) => (typeof v === 'string' ? v.trim() : '').slice(0, max);
function safeNext(n) {
  try { const u = new URL(n); if (ORIGINS.includes(u.origin)) return u.href; } catch (e) {}
  return ORIGINS[0] + '/';
}
function clientIp(req) {
  return HOST === '127.0.0.1' ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress : req.socket.remoteAddress;
}

// Requests per IP per minute, so nobody can hammer sign-in or uploads
const hits = new Map();
function tooMany(req) {
  const ip = clientIp(req), now = Date.now(), h = hits.get(ip);
  if (!h || h.reset < now) { hits.set(ip, { n: 1, reset: now + 60000 }); return false; }
  return ++h.n > 120;
}
setInterval(() => {
  const now = Date.now();
  hits.forEach((h, ip) => { if (h.reset < now) hits.delete(ip); });
  q('delete from sessions where expires < ?').run(now);
  logins.forEach((l, s) => { if (l.exp < now) logins.delete(s); });
}, 60000).unref();

// ---------------------------------------------------------------- sessions
function currentUser(req) {
  const t = cookies(req).sg_session;
  if (!t || t.length > 100) return null;
  return q('select u.* from sessions s join users u on u.id = s.user_id where s.hash = ? and s.expires > ?').get(sha(t), Date.now()) || null;
}
function needUser(req) { const u = currentUser(req); if (!u) throw new Fail(401, 'Please sign in first.'); return u; }
function needJudge(req) { const u = needUser(req); if (!isJudge(u)) throw new Fail(403, 'This account is not on the judges list.'); return u; }

// ---------------------------------------------------------------- Google sign-in (OAuth code flow with PKCE)
const logins = new Map();                                   // state -> { verifier, next, exp }
const CALLBACK = API_URL + '/auth/google/callback';

function googleStart(req, res, url) {
  const next = safeNext(url.searchParams.get('next'));
  if (!GOOGLE_ID || !GOOGLE_SECRET) return redirect(res, next + (next.includes('#') ? '' : '#signin-off'));
  if (logins.size > 5000) throw new Fail(429, 'Too many sign-ins at once. Please try again in a minute.');
  const state = b64(crypto.randomBytes(24)), verifier = b64(crypto.randomBytes(32));
  logins.set(state, { verifier: verifier, next: next, exp: Date.now() + 600000 });
  const g = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  g.search = new URLSearchParams({
    client_id: GOOGLE_ID, redirect_uri: CALLBACK, response_type: 'code', scope: 'openid email profile',
    state: state, code_challenge: b64(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256',
    prompt: 'select_account'
  });
  redirect(res, g.href, [cookie('sg_state', state, 600, '/auth/google')]);
}

async function googleBack(req, res, url) {
  const state = url.searchParams.get('state') || '', code = url.searchParams.get('code');
  const login = logins.get(state); logins.delete(state);
  const clear = cookie('sg_state', '', 0, '/auth/google');
  // The state must match the one this browser was given, or someone else started this sign-in
  if (!login || login.exp < Date.now() || cookies(req).sg_state !== state || !code) {
    return redirect(res, (login ? login.next : ORIGINS[0] + '/').split('#')[0] + '#signin-failed', [clear]);
  }
  try {
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: code, client_id: GOOGLE_ID, client_secret: GOOGLE_SECRET, redirect_uri: CALLBACK, grant_type: 'authorization_code', code_verifier: login.verifier })
    });
    const tok = await r.json();
    if (!r.ok || !tok.id_token) throw new Error('token exchange: ' + (tok.error || r.status));
    // The ID token came straight from Google over HTTPS, so its claims are Google's; still check they are for us
    const c = JSON.parse(Buffer.from(tok.id_token.split('.')[1], 'base64url').toString('utf8'));
    if (c.aud !== GOOGLE_ID || !['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.exp * 1000 < Date.now()) throw new Error('bad id token');
    if (!c.email || c.email_verified !== true) throw new Error('email not verified');
    const old = q('select id from users where google_sub = ?').get(c.sub);
    const id = old ? old.id : crypto.randomUUID();
    q(`insert into users (id, google_sub, email, name, picture) values (?, ?, ?, ?, ?)
       on conflict (google_sub) do update set email = excluded.email, name = excluded.name, picture = excluded.picture`)
      .run(id, c.sub, c.email, text(c.name, 120) || null, text(c.picture, 500) || null);
    const token = b64(crypto.randomBytes(32));
    q('insert into sessions (hash, user_id, expires) values (?, ?, ?)').run(sha(token), id, Date.now() + SESSION_DAYS * 86400000);
    redirect(res, login.next, [clear, cookie('sg_session', token, SESSION_DAYS * 86400)]);
  } catch (e) {
    console.error('google sign-in failed:', e.message);
    redirect(res, login.next.split('#')[0] + '#signin-failed', [clear]);
  }
}

// ---------------------------------------------------------------- auditions
const forArtist = a => a && { status: a.status, phone: a.phone, name: a.name, created_at: a.created_at };
const forJudge = a => {
  const o = Object.assign({}, a);
  delete o.user_id; delete o.sample_file;
  o.has_sample = !!a.sample_file;
  return o;
};

function saveUpload(req, user) {
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  const ext = TYPES[type];
  if (!ext) throw new Fail(415, 'Please send an audio or video file (mp3, m4a, wav, ogg, mp4, mov or webm).');
  const len = +req.headers['content-length'] || 0;
  if (!len) throw new Fail(411, 'The recording is empty.');
  if (len > MAX_UPLOAD) throw new Fail(413, 'The recording must be under 25 MB. A shorter clip, or a link, works too.');
  if (q('select 1 from auditions where user_id = ?').get(user.id)) throw new Fail(409, 'You have already sent an audition.');
  const name = user.id + '-' + Date.now() + '.' + ext, file = path.join(UPLOADS, name);
  return new Promise((ok, fail) => {
    let n = 0, done = false;
    const out = fs.createWriteStream(file, { flags: 'wx' });
    const stop = e => { if (done) return; done = true; out.destroy(); fs.unlink(file, () => {}); fail(e); };
    req.on('data', c => { n += c.length; if (n > MAX_UPLOAD) { stop(new Fail(413, 'The recording must be under 25 MB.')); req.destroy(); } });
    req.on('aborted', () => stop(new Fail(400, 'The upload stopped. Please try again.')));
    req.on('error', stop); out.on('error', stop);
    out.on('finish', () => {
      if (done) return; done = true;
      const prev = q('select file from uploads where user_id = ?').get(user.id);
      if (prev) fs.unlink(path.join(UPLOADS, prev.file), () => {});
      q('insert into uploads (user_id, file, type) values (?, ?, ?) on conflict (user_id) do update set file = excluded.file, type = excluded.type').run(user.id, name, type);
      ok();
    });
    req.pipe(out);
  });
}

function newAudition(user, b) {
  if (q('select 1 from auditions where user_id = ?').get(user.id)) throw new Fail(409, 'You have already sent an audition.');
  const name = text(b.name, 120), phone = text(b.phone, 20).replace(/[\s()-]/g, ''), block = text(b.block, 80);
  const link = text(b.link, 500), years = b.years === null || b.years === '' || b.years === undefined ? null : Math.floor(+b.years);
  if (name.length < 2) throw new Fail(400, 'Please write your name.');
  if (!/^\+\d{10,15}$/.test(phone)) throw new Fail(400, 'Please give a WhatsApp number, like +91 98765 43210.');
  if (!block) throw new Fail(400, 'Please choose your block.');
  if (!GENRES.includes(b.genre)) throw new Fail(400, 'Please choose the kind of song you sing.');
  if (years !== null && !(years >= 0 && years <= 90)) throw new Fail(400, 'Years of singing should be between 0 and 90.');
  if (link && !/^https?:\/\/\S+$/.test(link)) throw new Fail(400, 'The link should start with https://');
  if (b.consent !== true) throw new Fail(400, 'Please tick the box to agree.');
  const up = q('select file, type from uploads where user_id = ?').get(user.id);
  if (!up && !link) throw new Fail(400, 'Please add a recording: a file, or a link to one.');
  const id = crypto.randomUUID();
  q(`insert into auditions (id, user_id, name, phone, email, district, block, panchayat, village, genre, instruments, years, story, sample_url, sample_file, sample_type)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, user.id, name, phone, user.email, text(b.district, 80) || null, block, text(b.panchayat, 80) || null,
    text(b.village, 120) || null, b.genre, text(b.instruments, 200) || null, years, text(b.story, 2000) || null,
    link || null, up ? up.file : null, up ? up.type : null);
  q('delete from uploads where user_id = ?').run(user.id);
  return q('select * from auditions where id = ?').get(id);
}

function sendFile(req, res, file, type) {
  let size;
  try { size = fs.statSync(file).size; } catch (e) { throw new Fail(404, 'The recording is missing.'); }
  let start = 0, end = size - 1, status = 200;
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (m && (m[1] || m[2])) {
    start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
    end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (start > end) { res.writeHead(416, { 'Content-Range': 'bytes */' + size }); return res.end(); }
    status = 206;
  }
  const h = {
    'Content-Type': type, 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', 'Content-Disposition': 'inline',
    'Cache-Control': 'private, no-store', 'Content-Security-Policy': "sandbox; default-src 'none'"
  };
  if (status === 206) h['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  res.writeHead(status, h);
  fs.createReadStream(file, { start: start, end: end }).pipe(res);
}

// ---------------------------------------------------------------- routes
async function route(req, res) {
  const url = new URL(req.url, API_URL);
  const p = url.pathname, m = req.method;
  const origin = req.headers.origin;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (origin && ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }
  if (m === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' });
    return res.end();
  }
  if (tooMany(req)) throw new Fail(429, 'Too many requests. Please wait a minute.');
  // Anything that changes data must come from the Sundargaan site itself
  if (m !== 'GET' && !ORIGINS.includes(origin)) throw new Fail(403, 'Not allowed.');

  if (m === 'GET' && p === '/health') return json(res, 200, { ok: true, google: !!(GOOGLE_ID && GOOGLE_SECRET) });
  if (m === 'GET' && p === '/auth/google') return googleStart(req, res, url);
  if (m === 'GET' && p === '/auth/google/callback') return googleBack(req, res, url);
  if (m === 'GET' && p === '/me') {
    const u = currentUser(req);
    return json(res, 200, { user: u && { name: u.name, email: u.email, picture: u.picture }, judge: isJudge(u) });
  }
  if (m === 'POST' && p === '/auth/logout') {
    const t = cookies(req).sg_session;
    if (t) q('delete from sessions where hash = ?').run(sha(t));
    return json(res, 200, { ok: true }, { 'Set-Cookie': cookie('sg_session', '', 0) });
  }

  // artists
  if (m === 'GET' && p === '/auditions/mine') {
    const u = needUser(req);
    return json(res, 200, { audition: forArtist(q('select * from auditions where user_id = ?').get(u.id)) || null });
  }
  if (m === 'PUT' && p === '/auditions/recording') { await saveUpload(req, needUser(req)); return json(res, 200, { ok: true }); }
  if (m === 'POST' && p === '/auditions') {
    const u = needUser(req);
    return json(res, 201, { audition: forArtist(newAudition(u, await readJson(req))) });
  }

  // judges
  if (m === 'GET' && p === '/judge/auditions') {
    needJudge(req);
    return json(res, 200, {
      auditions: q('select * from auditions order by created_at desc').all().map(forJudge),
      scores: q('select * from scores').all()
    });
  }
  let id = /^\/judge\/(?:scores|auditions|recording)\/([0-9a-f-]{36})$/.exec(p);
  id = id && id[1];
  if (id && m === 'PUT' && p.startsWith('/judge/scores/')) {
    const u = needJudge(req), b = await readJson(req);
    const score = Math.floor(+b.score), decision = ['yes', 'maybe', 'no'].includes(b.decision) ? b.decision : null;
    if (!(score >= 1 && score <= 10)) throw new Fail(400, 'Choose a score first.');
    if (!q('select 1 from auditions where id = ?').get(id)) throw new Fail(404, 'That application is gone.');
    q(`insert into scores (audition_id, judge_email, judge_name, score, decision, note, updated_at) values (?, ?, ?, ?, ?, ?, ?)
       on conflict (audition_id, judge_email) do update set judge_name = excluded.judge_name, score = excluded.score,
       decision = excluded.decision, note = excluded.note, updated_at = excluded.updated_at`)
      .run(id, u.email.toLowerCase(), u.name || u.email, score, decision, text(b.note, 1000) || null, new Date().toISOString());
    return json(res, 200, { ok: true });
  }
  if (id && m === 'PATCH' && p.startsWith('/judge/auditions/')) {
    needJudge(req);
    const b = await readJson(req);
    if (!STATUSES.includes(b.status)) throw new Fail(400, 'Unknown status.');
    if (!q('update auditions set status = ? where id = ?').run(b.status, id).changes) throw new Fail(404, 'That application is gone.');
    return json(res, 200, { ok: true });
  }
  if (id && m === 'GET' && p.startsWith('/judge/recording/')) {
    needJudge(req);
    const a = q('select sample_file, sample_type from auditions where id = ?').get(id);
    if (!a || !a.sample_file) throw new Fail(404, 'No recording.');
    return sendFile(req, res, path.join(UPLOADS, path.basename(a.sample_file)), a.sample_type);
  }
  throw new Fail(404, 'Not found.');
}

http.createServer((req, res) => {
  route(req, res).catch(e => {
    if (!e.status) console.error(e);
    if (res.headersSent) return res.destroy();
    json(res, e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.' });
  });
}).listen(PORT, HOST, () => {
  console.log('Sundargaan API on http://' + HOST + ':' + PORT + ' for ' + ORIGINS.join(', ') +
    (GOOGLE_ID ? '' : ' (Google sign-in is off: GOOGLE_CLIENT_ID is empty)') + ', judges: ' + JUDGES.size);
});
