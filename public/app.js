const $ = s => document.querySelector(s);
const app = $('#app');
const COLORS = ['#4f46e5','#06b6d4','#f59e0b','#ef4444','#10b981','#8b5cf6','#ec4899','#64748b','#0ea5e9','#84cc16','#f97316','#14b8a6'];
const ROUTES = [
  ['/', 'Overview', overview], ['/games', 'Games Explorer', games], ['/genres', 'Genre Analysis', genres],
  ['/platforms', 'Platform Analysis', platforms], ['/publishers', 'Publisher Analytics', publishers],
  ['/regions', 'Regional Sales', regions], ['/data', 'Data Explorer', dataExplorer], ['/about', 'About Dataset', about], ['/import', 'Import Dataset', importPage],
];
const api = u => fetch('/api/' + u).then(r => r.json());
const f = (n, d = 2) => n == null ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: d });
const esc = s => String(s ?? '—').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let charts = [];
const head = (t, s) => `<h1>${t}</h1><p class="sub">${s}</p>`;
const kpi = (l, v, s) => `<div class="card kpi"><small>${l}</small><b>${v}</b><span>${s}</span></div>`;
const box = (t, inner) => `<section class="card"><h2>${t}</h2>${inner}</section>`;
const canvas = id => `<div class="chart"><canvas id="${id}"></canvas></div>`;
function chart(id, cfg) {
  const opts = cfg.options || {};
  charts.push(new Chart($('#' + id), { ...cfg, options: { responsive: true, maintainAspectRatio: false, ...opts } }));
}
const pal = n => Array.from({ length: n }, (_, i) => COLORS[i % COLORS.length]);
function table(cols, rows, sortable) {
  return `<div class="tbl"><table><thead><tr>${cols.map(c => `<th class="${c.n ? 'n ' : ''}${sortable ? 's' : ''}" data-k="${c.k}">${c.h}</th>`).join('')}</tr></thead><tbody>${
    rows.map(r => `<tr>${cols.map(c => `<td class="${c.n ? 'n' : ''}">${c.f ? c.f(r) : esc(r[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const share = (v, max) => `<div class="bar"><i style="width:${max ? (100 * v / max).toFixed(1) : 0}%"></i></div>`;

// ---------- pages ----------
async function overview() {
  const d = await api('summary');
  if (!d.games) { app.innerHTML = head('Video Game Sales Overview', 'Explore global video game sales, market trends, platforms, and genres.') + box('Analytics need the Kaggle dataset', '<p>GameScope calculates every figure from imported records. Import the original vgsales.csv file and this page fills in immediately.</p><p><a class="link" href="/import" id="goimp">Import dataset</a></p>'); return; }
  app.innerHTML = head('Video Game Sales Overview', 'Explore global video game sales, market trends, platforms, and genres.') +
    `<div class="grid g4">${kpi('Total Games', f(d.games, 0), 'Records in dataset')}${kpi('Total Global Sales', f(d.sales, 1) + 'M', 'Millions of units')}${kpi('Publishers', f(d.publishers, 0), 'Distinct publishers')}${kpi('Platforms', f(d.platforms, 0), 'Distinct platforms')}</div>
    <div class="grid g2" style="margin-top:16px">${box('Global sales by release year', canvas('c1'))}${box('Sales by genre', canvas('c2'))}${box('Top 10 platforms', canvas('c3'))}
    ${box('Top 10 games of all time', table([{ k: 'title', h: 'Game' }, { k: 'platform', h: 'Platform' }, { k: 'genre', h: 'Genre' }, { k: 'global_sales', h: 'Sales (M)', n: 1 }], d.topGames))}</div>`;
  chart('c1', { type: 'line', data: { labels: d.byYear.map(r => r.year), datasets: [{ label: 'Sales (M)', data: d.byYear.map(r => r.sales), borderColor: COLORS[0], backgroundColor: COLORS[0] + '33', fill: true, tension: .3, pointRadius: 0 }] }, options: { plugins: { legend: { display: false } } } });
  chart('c2', { type: 'doughnut', data: { labels: d.byGenre.map(r => r.name), datasets: [{ data: d.byGenre.map(r => r.sales), backgroundColor: pal(12), borderWidth: 0 }] }, options: { plugins: { legend: { position: 'right' } } } });
  chart('c3', { type: 'bar', data: { labels: d.byPlatform.map(r => r.name), datasets: [{ label: 'Sales (M)', data: d.byPlatform.map(r => r.sales), backgroundColor: COLORS[1] }] }, options: { plugins: { legend: { display: false } } } });
}

async function games() {
  const fl = await api('filters');
  const st = { q: '', platform: '', genre: '', publisher: '', year: '', sort: 'rank', dir: 'asc', page: 1 };
  const opt = (a, label) => `<option value="">${label}</option>` + a.map(x => `<option>${esc(x)}</option>`).join('');
  app.innerHTML = head('Games Explorer', 'Browse every game record with search, filters and sorting.') +
    `<div class="tools"><input type="search" id="q" placeholder="Search games by title">
     <select id="platform">${opt(fl.platforms, 'All platforms')}</select><select id="genre">${opt(fl.genres, 'All genres')}</select>
     <select id="year">${opt(fl.years, 'All years')}</select><select id="publisher">${opt(fl.publishers, 'All publishers')}</select></div>
     <section class="card"><div id="out"></div><div class="pager" id="pg"></div></section>`;
  const cols = [['rank', 'Rank', 1], ['title', 'Name'], ['platform', 'Platform'], ['year', 'Year'], ['genre', 'Genre'], ['publisher', 'Publisher'],
    ['na', 'NA', 1], ['eu', 'EU', 1], ['jp', 'JP', 1], ['other', 'Other', 1], ['global', 'Global', 1]].map(([k, h, n]) => ({ k, h: h + (st.sort === k ? (st.dir === 'asc' ? ' ▲' : ' ▼') : ''), n }));
  async function load() {
    const p = new URLSearchParams({ ...st, limit: 25 });
    const d = await api('games?' + p);
    const cs = cols.map(c => ({ ...c, h: c.h.replace(/ [▲▼]$/, '') + (st.sort === c.k ? (st.dir === 'asc' ? ' ▲' : ' ▼') : '') }));
    $('#out').innerHTML = table(cs, d.rows, true);
    $('#pg').innerHTML = `<span>${f(d.total, 0)} games</span><button class="b" id="pv" ${d.page <= 1 ? 'disabled' : ''}>Previous</button><span>Page ${d.page} of ${d.pages || 1}</span><button class="b" id="nx" ${d.page >= d.pages ? 'disabled' : ''}>Next</button>`;
    $('#pv').onclick = () => { st.page--; load(); }; $('#nx').onclick = () => { st.page++; load(); };
    document.querySelectorAll('th.s').forEach(th => th.onclick = () => { const k = th.dataset.k; st.dir = st.sort === k && st.dir === 'asc' ? 'desc' : 'asc'; st.sort = k; st.page = 1; load(); });
  }
  let t; $('#q').oninput = e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value; st.page = 1; load(); }, 250); };
  ['platform', 'genre', 'year', 'publisher'].forEach(k => $('#' + k).onchange = e => { st[k] = e.target.value; st.page = 1; load(); });
  load();
}

const aggCols = (first) => [first, { k: 'games', h: 'Games', n: 1, f: r => f(r.games, 0) }, { k: 'sales', h: 'Global (M)', n: 1, f: r => f(r.sales) }, { k: 'avg', h: 'Avg / game (M)', n: 1, f: r => f(r.avg, 3) },
  { k: 'na', h: 'NA', n: 1, f: r => f(r.na) }, { k: 'eu', h: 'EU', n: 1, f: r => f(r.eu) }, { k: 'jp', h: 'JP', n: 1, f: r => f(r.jp) }, { k: 'other', h: 'Other', n: 1, f: r => f(r.other) }];
const stacked = { scales: { x: { stacked: true }, y: { stacked: true } } };
const regionSets = rows => [['na', 'North America'], ['eu', 'Europe'], ['jp', 'Japan'], ['other', 'Other']].map(([k, l], i) => ({ label: l, data: rows.map(r => r[k]), backgroundColor: COLORS[i] }));

async function genres() {
  const d = await api('genres');
  const top = d.rows.slice(0, 5).map(r => r.name), years = [...new Set(d.byYear.map(r => r.year))];
  app.innerHTML = head('Genre Analysis', 'Which genres sell the most, and where.') +
    `<div class="grid g2">${box('Global sales by genre', canvas('c1'))}${box('Regional mix by genre', canvas('c2'))}</div>
     <div style="margin-top:16px">${box('Top 5 genres over time', canvas('c3'))}</div>
     <div style="margin-top:16px">${box('All genres', table(aggCols({ k: 'name', h: 'Genre' }), d.rows))}</div>`;
  chart('c1', { type: 'bar', data: { labels: d.rows.map(r => r.name), datasets: [{ label: 'Sales (M)', data: d.rows.map(r => r.sales), backgroundColor: COLORS[0] }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } } } });
  chart('c2', { type: 'bar', data: { labels: d.rows.map(r => r.name), datasets: regionSets(d.rows) }, options: { indexAxis: 'y', scales: { x: { stacked: true }, y: { stacked: true } } } });
  chart('c3', { type: 'line', data: { labels: years, datasets: top.map((g, i) => ({ label: g, borderColor: COLORS[i], backgroundColor: COLORS[i], pointRadius: 0, tension: .3, data: years.map(y => d.byYear.find(r => r.year === y && r.name === g)?.sales ?? 0) })) } });
}

async function platforms() {
  const d = await api('platforms'), max = d.rows[0]?.sales;
  const top = d.rows.slice(0, 12);
  app.innerHTML = head('Platform Analysis', 'Compare consoles and handhelds by lifetime sales.') +
    `<div class="grid g2">${box('Sales by platform (top 12)', canvas('c1'))}${box('Sales by manufacturer', canvas('c2'))}</div>
     <div style="margin-top:16px">${box('All platforms', table(aggCols({ k: 'name', h: 'Platform' }).concat([{ k: 'manufacturer', h: 'Maker' }, { k: 'first', h: 'Active', f: r => `${r.first ?? '—'}–${r.last ?? '—'}` }, { k: 'sales', h: 'Share', f: r => share(r.sales, max) }]), d.rows))}</div>`;
  chart('c1', { type: 'bar', data: { labels: top.map(r => r.name), datasets: regionSets(top) }, options: stacked });
  chart('c2', { type: 'doughnut', data: { labels: d.byManufacturer.map(r => r.name), datasets: [{ data: d.byManufacturer.map(r => r.sales), backgroundColor: pal(9), borderWidth: 0 }] }, options: { plugins: { legend: { position: 'right' } } } });
}

async function publishers() {
  const d = await api('publishers?limit=25'), max = d.rows[0]?.sales, top = d.rows.slice(0, 10);
  app.innerHTML = head('Publisher Analytics', `Top 25 of ${f(d.total, 0)} publishers by global sales.`) +
    `<div class="grid g2">${box('Top 10 publishers', canvas('c1'))}${box('Games released vs. avg sales per game', canvas('c2'))}</div>
     <div style="margin-top:16px">${box('Top publishers', table(aggCols({ k: 'name', h: 'Publisher' }).concat([{ k: 's', h: 'Share', f: r => share(r.sales, max) }]), d.rows))}</div>`;
  chart('c1', { type: 'bar', data: { labels: top.map(r => r.name), datasets: [{ label: 'Sales (M)', data: top.map(r => r.sales), backgroundColor: COLORS[0] }] }, options: { indexAxis: 'y', plugins: { legend: { display: false } } } });
  chart('c2', { type: 'scatter', data: { datasets: [{ label: 'Publisher', data: d.rows.map(r => ({ x: r.games, y: r.avg, n: r.name })), backgroundColor: COLORS[2] }] },
    options: { scales: { x: { title: { display: true, text: 'Games' } }, y: { title: { display: true, text: 'Avg sales / game (M)' } } }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.raw.n}: ${c.raw.x} games, ${c.raw.y}M avg` } } } } });
}

async function regions() {
  const d = await api('regions'), tot = d.totals.reduce((a, r) => a + r.sales, 0);
  const gs = [...new Set(d.genreShare.map(r => r.genre))], rg = d.totals.map(r => r.code);
  app.innerHTML = head('Regional Sales', 'How each market contributes to global sales.') +
    `<div class="grid g4">${d.totals.map(r => kpi(r.name, f(r.sales, 1) + 'M', f(100 * r.sales / tot, 1) + '% of total')).join('')}</div>
     <div class="grid g2" style="margin-top:16px">${box('Sales by region over time', canvas('c1'))}${box('Genre share within each region (%)', canvas('c2'))}</div>`;
  chart('c1', { type: 'line', data: { labels: d.byYear.map(r => r.year), datasets: [['na', 'North America'], ['eu', 'Europe'], ['jp', 'Japan'], ['other', 'Other']].map(([k, l], i) => ({ label: l, data: d.byYear.map(r => r[k]), borderColor: COLORS[i], pointRadius: 0, tension: .3 })) } });
  chart('c2', { type: 'bar', data: { labels: rg, datasets: gs.map((g, i) => ({ label: g, backgroundColor: COLORS[i], data: rg.map(c => d.genreShare.find(r => r.genre === g && r.region === c)?.share_pct ?? 0) })) }, options: stacked });
}

async function dataExplorer() {
  const st = { table: '', page: 1 };
  async function load() {
    const d = await api(`data?table=${st.table}&page=${st.page}`); st.table = d.table;
    const keys = Object.keys(d.rows[0] || {});
    app.innerHTML = head('Data Explorer', 'Read-only view of every table and view in the SQLite database.') +
      `<div class="tools"><select id="tb">${d.tables.map(t => `<option ${t === d.table ? 'selected' : ''}>${t}</option>`).join('')}</select><span class="muted" style="align-self:center">${f(d.total, 0)} rows</span></div>
       <section class="card">${table(keys.map(k => ({ k, h: k })), d.rows)}<div class="pager"><button class="b" id="pv" ${d.page <= 1 ? 'disabled' : ''}>Previous</button><span>Page ${d.page} of ${d.pages || 1}</span><button class="b" id="nx" ${d.page >= d.pages ? 'disabled' : ''}>Next</button></div></section>`;
    $('#tb').onchange = e => { st.table = e.target.value; st.page = 1; load(); };
    $('#pv').onclick = () => { st.page--; load(); }; $('#nx').onclick = () => { st.page++; load(); };
  }
  load();
}

async function about() {
  const d = await api('about');
  const cols = [['Rank', 'Integer', 'Overall ranking of the game by global sales in the original file.'], ['Name', 'Text', 'Title of the game.'], ['Platform', 'Text', 'Platform the game was released on (e.g. Wii, PS3, X360).'], ['Year', 'Integer', 'Year of release. Blank for a small number of rows in the source file.'], ['Genre', 'Text', 'Genre of the game (e.g. Sports, Action, Role-Playing).'], ['Publisher', 'Text', 'Publisher of the game. Blank for a small number of rows in the source file.'], ['NA_Sales', 'Decimal', 'North American sales, in millions of units.'], ['EU_Sales', 'Decimal', 'European sales, in millions of units.'], ['JP_Sales', 'Decimal', 'Japanese sales, in millions of units.'], ['Other_Sales', 'Decimal', 'Sales in the rest of the world, in millions of units.'], ['Global_Sales', 'Decimal', 'Total worldwide sales, in millions of units.']];
  app.innerHTML = head('About the Dataset', 'Everything in GameScope is computed from one public dataset — here is exactly what it contains.') +
    `${box('Video Game Sales', `<p>A list of video games with sales greater than 100,000 copies, scraped from VGChartz. <a class="link" href="https://www.kaggle.com/datasets/gregorut/videogamesales" target="_blank" rel="noopener">Kaggle source</a></p>
      <div class="grid g4">${kpi('Records', f(d.records, 0), 'game releases')}${kpi('Attributes', d.attributes, 'columns')}${kpi('Missing years', d.missingYears, 'releases')}${kpi('Missing publishers', d.missingPublishers, 'releases')}</div>`)}
     <div style="margin-top:16px">${box('Column definitions', `<p class="muted">All sales figures are measured in millions of units.</p>` + table([{ k: 0, h: 'Column' }, { k: 1, h: 'Type' }, { k: 2, h: 'Description' }], cols))}</div>
     <div style="margin-top:16px">${box('Database tables', table([{ k: 'name', h: 'Table' }, { k: 'rows', h: 'Rows', n: 1, f: r => f(r.rows, 0) }], d.tables))}</div>
     <div style="margin-top:16px">${box('Data quality notes', `<ul><li><b>Missing is not zero.</b> A blank cell (mostly release year and publisher) is stored as NULL. A sales value of 0.00 means the title recorded no sales in that market.</li><li>Regional totals may differ slightly from the global column because the original file rounds each figure independently.</li><li><b>Coverage.</b> Only titles that sold more than 100,000 copies are included, so indie and digital-only releases are underrepresented.</li><li>Every statistic is computed on request from the database on the server, never hardcoded.</li></ul>`)}</div>`;
}

async function importPage() {
  const cur = await api('about'), cfg = await api('import/config');
  app.innerHTML = head('Import Dataset', 'Load the original vgsales.csv from Kaggle. The import replaces all games currently in the database.') +
    box('Upload CSV', `<div class="drop"><input type="file" id="file" accept=".csv,text/csv"><p class="muted" id="fn">Choose vgsales.csv (columns: ${['Rank','Name','Platform','Year','Genre','Publisher','NA_Sales','EU_Sales','JP_Sales','Other_Sales','Global_Sales'].join(', ')})</p>
      ${cfg.passwordRequired ? '<p><input type="password" id="pw" placeholder="Admin password" autocomplete="current-password"></p>' : ''}<button class="b" id="go" disabled>Import dataset</button></div><p id="msg" aria-live="polite"></p>
      <p class="muted">Currently in the database: ${f(cur.records, 0)} game releases.</p>`);
  const file = $('#file'), go = $('#go'), msg = $('#msg');
  file.onchange = () => { go.disabled = !file.files[0]; if (file.files[0]) $('#fn').textContent = file.files[0].name; };
  go.onclick = async () => {
    go.disabled = true; msg.className = 'muted'; msg.textContent = 'Importing… this takes a few seconds.';
    try {
      const r = await fetch('/api/import', { method: 'POST', headers: { 'Content-Type': 'text/plain', 'x-admin-password': $('#pw')?.value || '' }, body: await file.files[0].text() });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      msg.className = 'ok';
      msg.innerHTML = `Imported ${f(d.imported, 0)} games. Skipped ${f(d.skipped, 0)} invalid rows and ${f(d.duplicates, 0)} duplicates. <a class="link" href="/" id="gohome">Open the overview</a>`;
    } catch (e) { msg.className = 'err'; msg.textContent = e.message; go.disabled = false; }
  };
}

// ---------- router ----------
function render() {
  charts.forEach(c => c.destroy()); charts = [];
  const p = location.pathname.replace(/\/$/, '') || '/';
  const r = ROUTES.find(x => x[0] === p) || ROUTES[0];
  $('#nav').innerHTML = ROUTES.slice(0, 8).map(([h, l]) => `<a href="${h}" class="${h === r[0] ? 'on' : ''}" title="${l}"><span>${l}</span></a>`).join('');
  document.title = `${r[1]} — GameScope`;
  app.innerHTML = '<p class="muted">Loading…</p>';
  r[2]().catch(e => app.innerHTML = `<p>Could not load data: ${esc(e.message)}</p>`);
}
document.addEventListener('click', e => {
  const a = e.target.closest('#side a, #app a.link');
  if (a && a.getAttribute('href').startsWith('/')) { e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); render(); window.scrollTo(0, 0); }
});
window.onpopstate = render;
$('#collapse').onclick = () => document.body.classList.toggle('collapsed');
render();
