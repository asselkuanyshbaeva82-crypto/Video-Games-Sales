const path = require('path');
const express = require('express');
const Database = require('better-sqlite3');

const db = new Database(process.env.DB_PATH || path.join(__dirname, 'data', 'vgsales.db'));
db.pragma('foreign_keys = ON');
const app = express();
const V = 'v_release_sales';
const num = (v, d) => (Number.isFinite(+v) && v !== '' ? +v : d);
const all = (sql, ...p) => db.prepare(sql).all(...p);
const one = (sql, ...p) => db.prepare(sql).get(...p);

// ---------- filters shared by the games list ----------
function gamesWhere(q) {
  const w = [], p = [];
  if (q.q) { w.push('title LIKE ?'); p.push(`%${q.q}%`); }
  for (const [key, col] of [['platform', 'platform'], ['genre', 'genre'], ['publisher', 'publisher']])
    if (q[key]) { w.push(`${col} = ?`); p.push(q[key]); }
  if (q.year) { w.push('release_year = ?'); p.push(+q.year); }
  return { where: w.length ? 'WHERE ' + w.join(' AND ') : '', params: p };
}

app.get('/api/summary', (_req, res) => {
  const t = one(`SELECT COUNT(*) games, ROUND(SUM(global_sales),2) sales,
                 COUNT(DISTINCT publisher) publishers, COUNT(DISTINCT platform) platforms FROM ${V}`);
  res.json({
    ...t,
    topGames: all(`SELECT title, platform, genre, global_sales FROM ${V} ORDER BY global_sales DESC LIMIT 10`),
    byYear: all(`SELECT release_year year, ROUND(SUM(global_sales),2) sales, COUNT(*) games
                 FROM ${V} WHERE release_year IS NOT NULL GROUP BY release_year ORDER BY release_year`),
    byGenre: all(`SELECT genre name, ROUND(SUM(global_sales),2) sales FROM ${V} GROUP BY genre ORDER BY sales DESC`),
    byPlatform: all(`SELECT platform name, ROUND(SUM(global_sales),2) sales FROM ${V} GROUP BY platform ORDER BY sales DESC LIMIT 10`),
  });
});

app.get('/api/filters', (_req, res) => res.json({
  platforms: all('SELECT code name FROM platforms ORDER BY code').map(r => r.name),
  genres: all('SELECT name FROM genres ORDER BY name').map(r => r.name),
  publishers: all('SELECT name FROM publishers ORDER BY name').map(r => r.name),
  years: all(`SELECT DISTINCT release_year y FROM ${V} WHERE release_year IS NOT NULL ORDER BY y DESC`).map(r => r.y),
}));

app.get('/api/games', (req, res) => {
  const cols = { rank: 'sales_rank', title: 'title', platform: 'platform', year: 'release_year', genre: 'genre',
                 publisher: 'publisher', na: 'na_sales', eu: 'eu_sales', jp: 'jp_sales', other: 'other_sales', global: 'global_sales' };
  const sort = cols[req.query.sort] || 'sales_rank';
  const dir = req.query.dir === 'desc' ? 'DESC' : 'ASC';
  const limit = Math.min(num(req.query.limit, 25), 100);
  const page = Math.max(num(req.query.page, 1), 1);
  const { where, params } = gamesWhere(req.query);
  const total = one(`SELECT COUNT(*) n FROM ${V} ${where}`, ...params).n;
  const rows = all(`SELECT sales_rank rank, title, platform, release_year year, genre, publisher,
                    na_sales na, eu_sales eu, jp_sales jp, other_sales other, global_sales global
                    FROM ${V} ${where} ORDER BY ${sort} ${dir} LIMIT ? OFFSET ?`, ...params, limit, (page - 1) * limit);
  res.json({ total, page, pages: Math.ceil(total / limit), rows });
});

const agg = `COUNT(*) games, ROUND(SUM(global_sales),2) sales, ROUND(AVG(global_sales),3) avg,
             ROUND(SUM(na_sales),2) na, ROUND(SUM(eu_sales),2) eu, ROUND(SUM(jp_sales),2) jp, ROUND(SUM(other_sales),2) other`;

app.get('/api/genres', (_req, res) => res.json({
  rows: all(`SELECT genre name, ${agg} FROM ${V} GROUP BY genre ORDER BY sales DESC`),
  byYear: all(`SELECT release_year year, genre name, ROUND(SUM(global_sales),2) sales FROM ${V}
               WHERE release_year IS NOT NULL GROUP BY release_year, genre ORDER BY release_year`),
}));

app.get('/api/platforms', (_req, res) => res.json({
  rows: all(`SELECT platform name, manufacturer, MIN(release_year) first, MAX(release_year) last, ${agg}
             FROM ${V} GROUP BY platform ORDER BY sales DESC`),
  byManufacturer: all(`SELECT COALESCE(manufacturer,'Other') name, ROUND(SUM(global_sales),2) sales
                       FROM ${V} GROUP BY manufacturer ORDER BY sales DESC`),
}));

app.get('/api/publishers', (req, res) => {
  const limit = Math.min(num(req.query.limit, 20), 100);
  res.json({ rows: all(`SELECT publisher name, ${agg} FROM ${V} WHERE publisher IS NOT NULL
                        GROUP BY publisher ORDER BY sales DESC LIMIT ?`, limit),
             total: one('SELECT COUNT(*) n FROM publishers').n });
});

app.get('/api/regions', (_req, res) => res.json({
  totals: all(`SELECT rg.code, rg.name, ROUND(SUM(rs.sales_millions),2) sales FROM regional_sales rs
               JOIN regions rg ON rg.region_id = rs.region_id GROUP BY rg.region_id ORDER BY sales DESC`),
  genreShare: all('SELECT genre, region, sales_millions, share_pct FROM v_genre_region_share'),
  byYear: all(`SELECT release_year year, ROUND(SUM(na_sales),2) na, ROUND(SUM(eu_sales),2) eu,
               ROUND(SUM(jp_sales),2) jp, ROUND(SUM(other_sales),2) other FROM ${V}
               WHERE release_year IS NOT NULL GROUP BY release_year ORDER BY release_year`),
}));

// Data Explorer: read-only browsing of every table (allow-list, never user SQL)
const TABLES = all("SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name").map(r => r.name);
app.get('/api/data', (req, res) => {
  const table = req.query.table || TABLES[0];
  if (!TABLES.includes(table)) return res.status(400).json({ error: 'Unknown table' });
  const limit = 50, page = Math.max(num(req.query.page, 1), 1);
  const total = one(`SELECT COUNT(*) n FROM "${table}"`).n;
  res.json({ tables: TABLES, table, total, page, pages: Math.ceil(total / limit),
             rows: all(`SELECT * FROM "${table}" LIMIT ? OFFSET ?`, limit, (page - 1) * limit) });
});

app.get('/api/about', (_req, res) => res.json({
  records: one('SELECT COUNT(*) n FROM game_releases').n,
  attributes: 11,
  missingYears: one('SELECT COUNT(*) n FROM game_releases WHERE release_year IS NULL').n,
  missingPublishers: one('SELECT COUNT(*) n FROM game_releases WHERE publisher_id IS NULL').n,
  tables: TABLES.filter(t => !t.startsWith('v_')).map(t => ({ name: t, rows: one(`SELECT COUNT(*) n FROM "${t}"`).n })),
}));


// ---------- CSV import (replaces the dataset) ----------
function parseCsv(text) {
  const rows = []; let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(field); field = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else field += c;
  }
  row.push(field); if (row.some(x => x !== '')) rows.push(row);
  return rows;
}
const NEED = ['Rank', 'Name', 'Platform', 'Year', 'Genre', 'Publisher', 'NA_Sales', 'EU_Sales', 'JP_Sales', 'Other_Sales', 'Global_Sales'];

// When ADMIN_PASSWORD is set (always set it on a public site) only people who know it can replace the data.
app.get('/api/import/config', (_req, res) => res.json({ passwordRequired: !!process.env.ADMIN_PASSWORD }));

app.post('/api/import', express.text({ type: '*/*', limit: '60mb' }), (req, res) => {
  const need = process.env.ADMIN_PASSWORD;
  if (need && req.get('x-admin-password') !== need) return res.status(401).json({ error: 'Wrong or missing admin password.' });
  try {
    const rows = parseCsv(String(req.body || '').replace(/^\uFEFF/, ''));
    const header = (rows.shift() || []).map(h => h.trim());
    const missing = NEED.filter(c => !header.includes(c));
    if (missing.length) return res.status(400).json({ error: 'Missing columns: ' + missing.join(', ') + '. Use the original vgsales.csv from Kaggle.' });
    if (!rows.length) return res.status(400).json({ error: 'The file has no data rows.' });
    const ix = Object.fromEntries(NEED.map(c => [c, header.indexOf(c)]));
    const regionId = Object.fromEntries(all('SELECT code, region_id id FROM regions').map(r => [r.code, r.id]));
    const stats = { imported: 0, skipped: 0, duplicates: 0 };

    db.transaction(() => {
      db.exec('DELETE FROM regional_sales; DELETE FROM game_releases; DELETE FROM games; DELETE FROM raw_data;');
      const insRaw = db.prepare('INSERT INTO raw_data VALUES (?,?,?,?,?,?,?,?,?,?,?)');
      const insGenre = db.prepare('INSERT OR IGNORE INTO genres(name) VALUES (?)');
      const insPlat = db.prepare('INSERT OR IGNORE INTO platforms(code) VALUES (?)');
      const insPub = db.prepare('INSERT OR IGNORE INTO publishers(name) VALUES (?)');
      const insGame = db.prepare('INSERT OR IGNORE INTO games(title, genre_id) VALUES (?, ?)');
      const insRel = db.prepare('INSERT OR IGNORE INTO game_releases(game_id, platform_id, publisher_id, release_year, sales_rank) VALUES (?,?,?,?,?)');
      const insSale = db.prepare('INSERT INTO regional_sales(release_id, region_id, sales_millions) VALUES (?,?,?)');
      const getG = db.prepare('SELECT genre_id id FROM genres WHERE name = ?');
      const getP = db.prepare('SELECT platform_id id FROM platforms WHERE code = ?');
      const getB = db.prepare('SELECT publisher_id id FROM publishers WHERE name = ?');
      const getGame = db.prepare('SELECT game_id id FROM games WHERE title = ? AND genre_id = ?');
      rows.forEach((r, n) => {
        const v = c => (r[ix[c]] ?? '').trim();
        const title = v('Name'), plat = v('Platform'), genre = v('Genre');
        if (!title || !plat || !genre) { stats.skipped++; return; }
        let year = parseInt(v('Year'), 10); if (!(year >= 1970 && year <= 2030)) year = null;
        const pub = ['', 'N/A'].includes(v('Publisher')) ? null : v('Publisher');
        const sale = c => { const x = parseFloat(v(c)); return x > 0 ? x : 0; };
        const rank = parseInt(v('Rank'), 10) || n + 1;
        insRaw.run(rank, title, plat, year, genre, pub, sale('NA_Sales'), sale('EU_Sales'), sale('JP_Sales'), sale('Other_Sales'), sale('Global_Sales'));
        insGenre.run(genre); insPlat.run(plat); if (pub) insPub.run(pub);
        const gid = getG.get(genre).id;
        insGame.run(title, gid);
        const info = insRel.run(getGame.get(title, gid).id, getP.get(plat).id, pub ? getB.get(pub).id : null, year, rank);
        if (!info.changes) { stats.duplicates++; return; }
        for (const [col, code] of [['NA_Sales', 'NA'], ['EU_Sales', 'EU'], ['JP_Sales', 'JP'], ['Other_Sales', 'Other']])
          insSale.run(info.lastInsertRowid, regionId[code], sale(col));
        stats.imported++;
      });
    })();
    res.json(stats);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Import failed: ' + e.message }); }
});

app.get('/vendor/chart.js', (_req, res) => res.sendFile(path.join(__dirname, 'node_modules', 'chart.js', 'dist', 'chart.umd.js')));

app.use(express.static(path.join(__dirname, 'public')));
app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`GameScope: http://localhost:${PORT}`));
