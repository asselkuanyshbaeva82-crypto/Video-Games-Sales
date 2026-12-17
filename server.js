const path = require('path');
const crypto = require('crypto');
const express = require('express');
const Database = require('better-sqlite3');

const db = new Database(process.env.DB_PATH || path.join(__dirname, 'data', 'vgsales.db'));
db.pragma('foreign_keys = ON');
db.exec('CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT)');

const app = express();
app.use(require('compression')());
app.set('trust proxy', 1);
const YEAR_OK = "release_year BETWEEN 1980 AND 2016";
const LIFE_OK = "release_year <= 2016 AND NOT (platform = 'DS' AND release_year < 2004)";
const V = 'v_release_sales';
const num = (v, d) => (v !== undefined && v !== '' && Number.isFinite(+v) ? +v : d);
const all = (sql, ...p) => db.prepare(sql).all(...p);
const one = (sql, ...p) => db.prepare(sql).get(...p);
const getMeta = k => (one('SELECT value FROM app_meta WHERE key = ?', k) || {}).value;
const setMeta = (k, v) => v == null
  ? db.prepare('DELETE FROM app_meta WHERE key = ?').run(k)
  : db.prepare('INSERT INTO app_meta(key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(k, v);

// WHERE clause from the shared filters (year, genre, platform, publisher, q) plus fixed extra conditions.
function W(q, extra = [], extraParams = []) {
  const w = [...extra], p = [...extraParams];
  if (q.year && Number.isFinite(+q.year)) { w.push('release_year = ?'); p.push(+q.year); }
  if (q.genre) { w.push('genre = ?'); p.push(String(q.genre)); }
  if (q.platform) { w.push('platform = ?'); p.push(String(q.platform)); }
  if (q.publisher) { w.push('publisher = ?'); p.push(String(q.publisher)); }
  if (q.q) { w.push('(title LIKE ? OR publisher LIKE ?)'); p.push(`%${q.q}%`, `%${q.q}%`); }
  return { where: w.length ? 'WHERE ' + w.join(' AND ') : '', params: p };
}
const IN = list => `IN (${list.map(() => '?').join(',')})`;
const AGG = `COUNT(*) games, ROUND(SUM(global_sales),2) sales, ROUND(AVG(global_sales),3) avg,
  ROUND(SUM(na_sales),2) na, ROUND(SUM(eu_sales),2) eu, ROUND(SUM(jp_sales),2) jp, ROUND(SUM(other_sales),2) other`;

// ---------- accounts (email + password) ----------
// Users live in Turso (free cloud SQLite) when TURSO_DATABASE_URL is set; otherwise in a local file.
let U;
if (process.env.TURSO_DATABASE_URL) {
  const c = require('@libsql/client').createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
  const row = (r, i) => Object.fromEntries(r.columns.map((k, j) => [k, r.rows[i][j]]));
  U = {
    async get(sql, args = []) { const r = await c.execute({ sql, args }); return r.rows.length ? row(r, 0) : undefined; },
    async all(sql, args = []) { const r = await c.execute({ sql, args }); return r.rows.map((_, i) => row(r, i)); },
    async run(sql, args = []) { const r = await c.execute({ sql, args }); return { lastInsertRowid: Number(r.lastInsertRowid) }; },
  };
} else {
  const d = new Database(process.env.USERS_DB_PATH || path.join(path.dirname(process.env.DB_PATH || path.join(__dirname, 'data', 'x')), 'users.db'));
  U = { async get(sql, args = []) { return d.prepare(sql).get(...args); }, async all(sql, args = []) { return d.prepare(sql).all(...args); }, async run(sql, args = []) { return d.prepare(sql).run(...args); } };
}
const usersReady = U.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user', created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`).catch(e => { console.error('users DB error:', e.message); process.exit(1); });
const ah = fn => (req, res, next) => usersReady.then(() => fn(req, res, next)).catch(next);
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('hex');
const COOKIE = 'gs_session', TTL = 30 * 24 * 3600 * 1000;
function cookies(req) { return Object.fromEntries(String(req.headers.cookie || '').split(';').map(c => c.trim().split(/=(.*)/s).slice(0, 2)).filter(p => p[0])); }
async function sessionUser(req) {
  const [id, exp, sig] = String(cookies(req)[COOKIE] || '').split('.');
  if (!id || !exp || !sig || Date.now() > +exp) return null;
  const want = Buffer.from(sign(id + '.' + exp)), got = Buffer.from(sig);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  return await U.get('SELECT id, email, name, role, created, (hash != \'\') AS has_pw FROM users WHERE id = ?', [+id]) || null;
}
function setSession(req, res, id) {
  const exp = Date.now() + TTL, v = id + '.' + exp;
  res.append('Set-Cookie', `${COOKIE}=${v}.${sign(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${TTL / 1000}${req.secure ? '; Secure' : ''}`);
}
const tries = new Map();
function throttled(req) {
  const k = req.ip, now = Date.now(), a = (tries.get(k) || []).filter(t => now - t < 15 * 60 * 1000);
  a.push(now); tries.set(k, a); return a.length > 15;
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const pub = u => ({ id: u.id, email: u.email, name: u.name, role: u.role, created: u.created, has_pw: u.has_pw != null ? !!u.has_pw : !!u.hash });
const json = express.json({ limit: '10kb' });
app.get('/api/auth/me', ah(async (req, res) => { const u = await sessionUser(req); res.json({ user: u && pub(u) }); }));
app.post('/api/auth/register', json, ah(async (req, res) => {
  if (throttled(req)) return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
  const email = String(req.body.email || '').trim().toLowerCase(), pw = String(req.body.password || '');
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (pw.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  if (await U.get('SELECT 1 FROM users WHERE email = ?', [email])) return res.status(409).json({ error: 'An account with this email already exists.' });
  const salt = crypto.randomBytes(16).toString('hex'), first = (await U.get('SELECT COUNT(*) n FROM users')).n === 0;
  const name = (String(req.body.name || '').trim() || email.split('@')[0]).slice(0, 40);
  const id = (await U.run('INSERT INTO users (email, name, salt, hash, role) VALUES (?,?,?,?,?)', [email, name, salt, hashPw(pw, salt), first ? 'admin' : 'user'])).lastInsertRowid;
  setSession(req, res, id);
  res.json({ user: pub(await U.get('SELECT * FROM users WHERE id = ?', [id])) });
}));
app.post('/api/auth/login', json, ah(async (req, res) => {
  if (throttled(req)) return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
  const email = String(req.body.email || '').trim().toLowerCase(), pw = String(req.body.password || '');
  const u = await U.get('SELECT * FROM users WHERE email = ?', [email]);
  const ok = u && u.hash && crypto.timingSafeEqual(Buffer.from(hashPw(pw, u.salt)), Buffer.from(u.hash));
  if (!ok) return res.status(401).json({ error: u && !u.hash ? 'This account uses Google sign-in. Use the Google button.' : 'Incorrect email or password.' });
  setSession(req, res, u.id);
  res.json({ user: pub(u) });
}));
app.post('/api/auth/profile', json, ah(async (req, res) => {
  const u = await sessionUser(req); if (!u) return res.status(401).json({ error: 'Please sign in.' });
  const name = String(req.body.name || '').trim().slice(0, 40);
  if (!name) return res.status(400).json({ error: 'Name cannot be empty.' });
  await U.run('UPDATE users SET name = ? WHERE id = ?', [name, u.id]);
  res.json({ user: pub(await U.get('SELECT *, 1 AS dummy FROM users WHERE id = ?', [u.id])) });
}));
app.post('/api/auth/password', json, ah(async (req, res) => {
  const u = await sessionUser(req); if (!u) return res.status(401).json({ error: 'Please sign in.' });
  if (throttled(req)) return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
  const row = await U.get('SELECT * FROM users WHERE id = ?', [u.id]), cur = String(req.body.current || ''), pw = String(req.body.password || '');
  if (row.hash && !crypto.timingSafeEqual(Buffer.from(hashPw(cur, row.salt)), Buffer.from(row.hash))) return res.status(401).json({ error: 'Current password is incorrect.' });
  if (pw.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  const salt = crypto.randomBytes(16).toString('hex');
  await U.run('UPDATE users SET salt = ?, hash = ? WHERE id = ?', [salt, hashPw(pw, salt), u.id]);
  res.json({ ok: true });
}));
app.post('/api/auth/logout', (req, res) => { res.append('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`); res.json({ ok: true }); });

// ---------- Google sign-in ----------
const GID = process.env.GOOGLE_CLIENT_ID, GSEC = process.env.GOOGLE_CLIENT_SECRET;
const baseUrl = req => (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
async function newUser(email, name, salt, hash) {
  const first = (await U.get('SELECT COUNT(*) n FROM users')).n === 0;
  return (await U.run('INSERT INTO users (email, name, salt, hash, role) VALUES (?,?,?,?,?)', [email, name.slice(0, 40), salt, hash, first ? 'admin' : 'user'])).lastInsertRowid;
}
app.get('/api/auth/config', (_req, res) => res.json({ google: !!(GID && GSEC) }));

app.get('/api/auth/google', (req, res) => {
  if (!(GID && GSEC)) return res.redirect('/login?error=' + encodeURIComponent('Google sign-in is not configured.'));
  const state = crypto.randomBytes(16).toString('hex');
  res.append('Set-Cookie', `gs_oauth=${state}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600${req.secure ? '; Secure' : ''}`);
  res.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: GID, redirect_uri: baseUrl(req) + '/api/auth/google/callback',
    response_type: 'code', scope: 'openid email profile', state, prompt: 'select_account' }));
});
app.get('/api/auth/google/callback', ah(async (req, res) => {
  const fail = m => res.redirect('/login?error=' + encodeURIComponent(m));
  try {
    if (!req.query.code || !req.query.state || req.query.state !== cookies(req).gs_oauth) return fail('Google sign-in failed. Please try again.');
    const tr = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: String(req.query.code), client_id: GID, client_secret: GSEC, redirect_uri: baseUrl(req) + '/api/auth/google/callback', grant_type: 'authorization_code' }) });
    const tok = await tr.json();
    if (!tok.access_token) return fail('Google sign-in failed. Please try again.');
    const info = await (await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + tok.access_token } })).json();
    const email = String(info.email || '').toLowerCase();
    if (!email || info.email_verified === false) return fail('Your Google email is not verified.');
    let u = await U.get('SELECT * FROM users WHERE email = ?', [email]);
    const id = u ? u.id : await newUser(email, info.name || email.split('@')[0], '', '');
    res.append('Set-Cookie', 'gs_oauth=; Path=/; HttpOnly; Max-Age=0');
    setSession(req, res, id);
    res.redirect('/');
  } catch { fail('Google sign-in failed. Please try again.'); }
}));

app.use('/api/auth', (err, _req, res, _next) => { console.error(err.message); res.status(500).json({ error: 'Server error. Please try again.' }); });

// ---------- read API (data never changes at runtime, so responses are cached) ----------
const cache = new Map();
let replayed = Promise.resolve(); // set below: resolves once journaled admin edits are re-applied
app.use('/api', (_req, _res, next) => replayed.then(() => next()));
app.use('/api', (req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/auth') || req.path.startsWith('/admin') || req.path === '/export.csv') return next();
  const key = req.originalUrl, hit = cache.get(key);
  res.set('Cache-Control', 'no-cache');
  if (hit) return res.type('json').send(hit);
  const send = res.json.bind(res);
  res.json = body => { const t = JSON.stringify(body); if (res.statusCode === 200 && cache.size < 800) cache.set(key, t); return res.type('json').send(t); };
  next();
});

// ---------- read API ----------
app.get('/api/status', (_req, res) => res.json({ records: one('SELECT COUNT(*) n FROM game_releases').n }));

app.get('/api/filters', (_req, res) => {
  const rows = all(`SELECT DISTINCT platform, genre, publisher, CASE WHEN ${YEAR_OK} THEN release_year END y FROM ${V}`);
  const uniq = (k, cmp) => [...new Set(rows.map(r => r[k]).filter(v => v != null))].sort(cmp);
  res.json({
    years: uniq('y', (a, b) => b - a),
    genres: uniq('genre'),
    platforms: uniq('platform'),
    publishers: uniq('publisher'),
  });
});

app.get('/api/summary', (req, res) => {
  const { where, params } = W(req.query);
  const yr = W(req.query, [YEAR_OK]);
  const t = one(`SELECT COUNT(*) games, ROUND(COALESCE(SUM(global_sales),0),2) sales,
                 COUNT(DISTINCT publisher) publishers, COUNT(DISTINCT platform) platforms FROM ${V} ${where}`, ...params);
  res.json({
    ...t,
    topGames: all(`SELECT title, platform, genre, publisher, global_sales FROM ${V} ${where} ORDER BY global_sales DESC, sales_rank LIMIT 10`, ...params),
    byYear: all(`SELECT release_year year, ROUND(SUM(global_sales),2) sales, COUNT(*) games FROM ${V} ${yr.where} GROUP BY release_year ORDER BY release_year`, ...yr.params),
    byGenre: all(`SELECT genre name, ROUND(SUM(global_sales),2) sales FROM ${V} ${where} GROUP BY genre ORDER BY sales DESC`, ...params),
    byPlatform: all(`SELECT platform name, ROUND(SUM(global_sales),2) sales FROM ${V} ${where} GROUP BY platform ORDER BY sales DESC LIMIT 10`, ...params),
  });
});

app.get('/api/genres', (req, res) => {
  const { where, params } = W(req.query);
  const rows = all(`SELECT genre name, ${AGG} FROM ${V} ${where} GROUP BY genre ORDER BY sales DESC`, ...params);
  const top = rows.slice(0, 5).map(r => r.name);
  let byYear = [];
  if (top.length) {
    const w = W(req.query, [YEAR_OK, `genre ${IN(top)}`], top);
    byYear = all(`SELECT release_year year, genre name, ROUND(SUM(global_sales),2) sales FROM ${V} ${w.where}
                  GROUP BY release_year, genre ORDER BY release_year`, ...w.params);
  }
  res.json({ rows, byYear });
});

app.get('/api/platforms', (req, res) => {
  const q = { ...req.query }; delete q.platform;
  const { where, params } = W(q);
  const rows = all(`SELECT platform name, manufacturer, MIN(CASE WHEN ${LIFE_OK} THEN release_year END) first, MAX(CASE WHEN ${LIFE_OK} THEN release_year END) last, ${AGG}
                    FROM ${V} ${where} GROUP BY platform ORDER BY sales DESC`, ...params);
  const names = rows.map(r => r.name);
  let compare = String(req.query.compare || '').split(',').filter(x => names.includes(x)).slice(0, 4);
  if (!compare.length) compare = names.slice(0, 4);
  let trend = [];
  if (compare.length) {
    const w = W(q, [YEAR_OK, `platform ${IN(compare)}`], compare);
    trend = all(`SELECT release_year year, platform name, ROUND(SUM(global_sales),2) sales FROM ${V} ${w.where}
                 GROUP BY release_year, platform ORDER BY release_year`, ...w.params);
  }
  res.json({ rows, compare, trend });
});

app.get('/api/publishers', (req, res) => {
  const q = { ...req.query }; delete q.publisher;
  const { where, params } = W(q, ['publisher IS NOT NULL']);
  const rows = all(`WITH f AS (SELECT * FROM ${V} ${where}),
      r AS (SELECT publisher, title, ROW_NUMBER() OVER (PARTITION BY publisher ORDER BY global_sales DESC, sales_rank) rn FROM f)
    SELECT f.publisher name, COUNT(*) games, ROUND(SUM(f.global_sales),2) sales, ROUND(AVG(f.global_sales),3) avg, MAX(r.title) top
    FROM f JOIN r ON r.publisher = f.publisher AND r.rn = 1
    GROUP BY f.publisher ORDER BY sales DESC`, ...params);
  const nw = W(q, ['publisher IS NULL']);
  const unknown = one(`SELECT COUNT(*) games, ROUND(COALESCE(SUM(global_sales),0),2) sales FROM ${V} ${nw.where}`, ...nw.params);
  res.json({ rows, unknown });
});

const RCOL = { NA: 'na_sales', EU: 'eu_sales', JP: 'jp_sales', Other: 'other_sales' };
app.get('/api/regions', (req, res) => {
  const region = RCOL[req.query.region] ? req.query.region : 'NA';
  const col = RCOL[region];
  const { where, params } = W(req.query);
  const yr = W(req.query, [YEAR_OK]);
  const totals = one(`SELECT ROUND(COALESCE(SUM(na_sales),0),2) NA, ROUND(COALESCE(SUM(eu_sales),0),2) EU,
                      ROUND(COALESCE(SUM(jp_sales),0),2) JP, ROUND(COALESCE(SUM(other_sales),0),2) Other FROM ${V} ${where}`, ...params);
  const top = (dim, n) => all(`SELECT ${dim} name, ROUND(SUM(${col}),2) sales FROM ${V} ${where} GROUP BY ${dim} ORDER BY sales DESC LIMIT ${n}`, ...params);
  res.json({
    region, totals,
    topGenres: top('genre', 8), topPlatforms: top('platform', 8),
    byYear: all(`SELECT release_year year, ROUND(SUM(na_sales),2) NA, ROUND(SUM(eu_sales),2) EU, ROUND(SUM(jp_sales),2) JP,
                 ROUND(SUM(other_sales),2) Other FROM ${V} ${yr.where} GROUP BY release_year ORDER BY release_year`, ...yr.params),
  });
});

const SORT = { rank: 'sales_rank', title: 'title', platform: 'platform', year: 'release_year', genre: 'genre', publisher: 'publisher',
  na: 'na_sales', eu: 'eu_sales', jp: 'jp_sales', other: 'other_sales', global: 'global_sales' };
const GCOLS = `release_id id, sales_rank rank, title, platform, release_year year, genre, publisher,
  na_sales na, eu_sales eu, jp_sales jp, other_sales other, global_sales global`;
function gamesQuery(q) {
  const { where, params } = W(q);
  return { where, params, order: `ORDER BY ${SORT[q.sort] || 'sales_rank'} ${q.dir === 'desc' ? 'DESC' : 'ASC'}, sales_rank ASC` };
}

app.get('/api/games', (req, res) => {
  const g = gamesQuery(req.query);
  const limit = Math.min(Math.max(num(req.query.limit, 25), 1), 100);
  const page = Math.max(num(req.query.page, 1), 1);
  const total = one(`SELECT COUNT(*) n FROM ${V} ${g.where}`, ...g.params).n;
  const rows = all(`SELECT ${GCOLS} FROM ${V} ${g.where} ${g.order} LIMIT ? OFFSET ?`, ...g.params, limit, (page - 1) * limit);
  res.json({ total, page, pages: Math.ceil(total / limit), rows });
});

app.get('/api/export.csv', (req, res) => {
  const g = gamesQuery(req.query);
  const rows = all(`SELECT ${GCOLS} FROM ${V} ${g.where} ${g.order}`, ...g.params);
  const cell = v => {
    if (v == null) return '';
    const s = String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map(r => [r.rank, r.title, r.platform, r.year, r.genre, r.publisher, r.na, r.eu, r.jp, r.other, r.global].map(cell).join(','));
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="vgsales-export.csv"');
  res.send('﻿Rank,Name,Platform,Year,Genre,Publisher,NA_Sales,EU_Sales,JP_Sales,Other_Sales,Global_Sales\n' + lines.join('\n'));
});

app.get('/api/about', (_req, res) => {
  const records = one('SELECT COUNT(*) n FROM game_releases').n;
  res.json({
    records, attributes: 11,
    tables: ['manufacturers', 'platforms', 'genres', 'publishers', 'games', 'game_releases', 'regions', 'regional_sales'].map(t => [t, one(`SELECT COUNT(*) n FROM ${t}`).n]),
    missingYears: one('SELECT COUNT(*) n FROM game_releases WHERE release_year IS NULL').n,
    missingPublishers: one('SELECT COUNT(*) n FROM game_releases WHERE publisher_id IS NULL').n,
    file: getMeta('file') || (records ? 'vgsales.db (bundled database)' : 'not imported yet'),
  });
});

// ---------- admin: add / edit / delete game records (administrators only) ----------
app.use('/api/admin', ah(async (req, res, next) => {
  const u = await sessionUser(req);
  if (!u) return res.status(401).json({ error: 'Please sign in.' });
  if (u.role !== 'admin') return res.status(403).json({ error: 'Administrators only.' });
  next();
}));
const REGIONS = [['NA', 'na'], ['EU', 'eu'], ['JP', 'jp'], ['Other', 'other']];
function cleanRelease(b) {
  const title = String(b.title || '').trim().slice(0, 200);
  if (!title) throw Object.assign(new Error('Title is required.'), { code: 400 });
  const genre = one('SELECT genre_id FROM genres WHERE name = ?', String(b.genre || ''));
  if (!genre) throw Object.assign(new Error('Choose a genre.'), { code: 400 });
  const platform = one('SELECT platform_id FROM platforms WHERE code = ?', String(b.platform || ''));
  if (!platform) throw Object.assign(new Error('Choose a platform.'), { code: 400 });
  const publisher = String(b.publisher || '').trim().slice(0, 100) || null;
  let year = null;
  if (b.year !== '' && b.year != null) { year = Math.trunc(+b.year); if (!(year >= 1970 && year <= 2030)) throw Object.assign(new Error('Year must be between 1970 and 2030 (or empty).'), { code: 400 }); }
  const sales = {};
  for (const [, k] of REGIONS) {
    const v = b[k] === '' || b[k] == null ? 0 : +b[k];
    if (!Number.isFinite(v) || v < 0 || v > 1000) throw Object.assign(new Error('Sales must be numbers from 0 to 1000 (millions).'), { code: 400 });
    sales[k] = Math.round(v * 100) / 100;
  }
  return { title, genre_id: genre.genre_id, platform_id: platform.platform_id, publisher, year, sales };
}
const saveRelease = db.transaction((c, id) => {
  const game = one('SELECT game_id FROM games WHERE title = ? AND genre_id = ?', c.title, c.genre_id)
    || { game_id: db.prepare('INSERT INTO games (title, genre_id) VALUES (?,?)').run(c.title, c.genre_id).lastInsertRowid };
  let pub = null;
  if (c.publisher) pub = (one('SELECT publisher_id FROM publishers WHERE name = ?', c.publisher) || { publisher_id: db.prepare('INSERT INTO publishers (name) VALUES (?)').run(c.publisher).lastInsertRowid }).publisher_id;
  if (id == null) {
    id = db.prepare('INSERT INTO game_releases (game_id, platform_id, publisher_id, release_year, sales_rank) VALUES (?,?,?,?,?)')
      .run(game.game_id, c.platform_id, pub, c.year, one('SELECT COALESCE(MAX(sales_rank),0)+1 n FROM game_releases').n).lastInsertRowid;
  } else {
    if (!one('SELECT 1 x FROM game_releases WHERE release_id = ?', id)) throw Object.assign(new Error('Record not found.'), { code: 404 });
    db.prepare('UPDATE game_releases SET game_id=?, platform_id=?, publisher_id=?, release_year=? WHERE release_id=?').run(game.game_id, c.platform_id, pub, c.year, id);
  }
  for (const [code, k] of REGIONS)
    db.prepare('INSERT OR REPLACE INTO regional_sales (release_id, region_id, sales_millions) VALUES (?, (SELECT region_id FROM regions WHERE code = ?), ?)').run(id, code, c.sales[k]);
  db.prepare('DELETE FROM games WHERE game_id NOT IN (SELECT game_id FROM game_releases)').run();
  db.prepare('DELETE FROM publishers WHERE publisher_id NOT IN (SELECT publisher_id FROM game_releases WHERE publisher_id IS NOT NULL)').run();
  return id;
});
const adminSend = async (res, run) => {
  try { const { out, op } = run(); cache.clear(); await logOp(op); res.json(out); }
  catch (e) {
    if (e.code === 400 || e.code === 404) return res.status(e.code).json({ error: e.message });
    if (String(e.code).startsWith('SQLITE_CONSTRAINT')) return res.status(409).json({ error: 'This game already exists for that platform and year.' });
    console.error(e.message); res.status(500).json({ error: 'Server error.' });
  }
};
app.get('/api/admin/releases', (req, res) => {
  const page = Math.max(1, num(req.query.page, 1)), per = 15, q = String(req.query.q || '').trim();
  const where = q ? 'WHERE title LIKE ? OR publisher LIKE ?' : '', p = q ? [`%${q}%`, `%${q}%`] : [];
  res.json({ persistent: !!process.env.TURSO_DATABASE_URL, total: one(`SELECT COUNT(*) n FROM ${V} ${where}`, ...p).n, page, per,
    rows: all(`SELECT release_id id, sales_rank, title, genre, platform, publisher, release_year year, na_sales na, eu_sales eu, jp_sales jp, other_sales other, global_sales FROM ${V} ${where} ORDER BY release_id DESC LIMIT ? OFFSET ?`, ...p, per, (page - 1) * per) });
});
app.post('/api/admin/releases', json, (req, res) => adminSend(res, () => { const c = cleanRelease(req.body); return { out: { id: saveRelease(c) }, op: { t: 'save', c, id: null } }; }));
app.put('/api/admin/releases/:id', json, (req, res) => adminSend(res, () => { const c = cleanRelease(req.body), id = +req.params.id; return { out: { id: saveRelease(c, id) }, op: { t: 'save', c, id } }; }));
const deleteRelease = db.transaction(id => {
  if (!one('SELECT 1 x FROM game_releases WHERE release_id = ?', id)) throw Object.assign(new Error('Record not found.'), { code: 404 });
  db.prepare('DELETE FROM regional_sales WHERE release_id = ?').run(id);
  db.prepare('DELETE FROM game_releases WHERE release_id = ?').run(id);
  db.prepare('DELETE FROM games WHERE game_id NOT IN (SELECT game_id FROM game_releases)').run();
  db.prepare('DELETE FROM publishers WHERE publisher_id NOT IN (SELECT publisher_id FROM game_releases WHERE publisher_id IS NOT NULL)').run();
});
app.delete('/api/admin/releases/:id', (req, res) => adminSend(res, () => { const id = +req.params.id; deleteRelease(id); return { out: { ok: true }, op: { t: 'del', id } }; }));

// Admin edits are journaled in the users database (Turso keeps it across restarts) and replayed onto the bundled
// data at startup, so they survive redeploys even though vgsales.db itself is reset by the host.
const setApplied = n => db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('admin_applied', ?)").run(String(n));
async function logOp(op) {
  try { const r = await U.run('INSERT INTO admin_ops (op) VALUES (?)', [JSON.stringify(op)]); setApplied(r.lastInsertRowid); }
  catch (e) { console.error('could not journal admin edit:', e.message); }
}
replayed = usersReady.then(async () => {
  try {
    await U.run('CREATE TABLE IF NOT EXISTS admin_ops (id INTEGER PRIMARY KEY AUTOINCREMENT, op TEXT NOT NULL)');
    const last = +(one("SELECT value FROM app_meta WHERE key = 'admin_applied'") || {}).value || 0;
    const ops = await U.all('SELECT id, op FROM admin_ops WHERE id > ? ORDER BY id', [last]);
    for (const o of ops) {
      try { const op = JSON.parse(o.op); if (op.t === 'save') saveRelease(op.c, op.id ?? null); else if (op.t === 'del') deleteRelease(op.id); }
      catch (e) { console.error('skipped admin edit', o.id, e.message); }
    }
    if (ops.length) { setApplied(ops[ops.length - 1].id); cache.clear(); console.log(`replayed ${ops.length} admin edit(s)`); }
  } catch (e) { console.error('admin journal unavailable:', e.message); }
});

// ---------- static frontend ----------
app.get('/vendor/chart.js', (_req, res) => res.sendFile(path.join(__dirname, 'node_modules', 'chart.js', 'dist', 'chart.umd.js'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '2m' }));
app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`GameScope: http://localhost:${PORT}`);
  // warm the cache with the default (unfiltered) views so the first visitor is fast
  for (const p of ['status', 'filters', 'summary', 'genres', 'platforms', 'publishers', 'regions', 'games?page=1']) fetch(`http://127.0.0.1:${PORT}/api/${p}`).catch(() => {});
  // keep the free Render instance awake (it sleeps after ~15 min without traffic)
  if (process.env.RENDER_EXTERNAL_URL) setInterval(() => fetch(process.env.RENDER_EXTERNAL_URL + '/api/status').catch(() => {}), 10 * 60 * 1000);
});
