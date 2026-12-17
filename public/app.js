const $ = s => document.querySelector(s);
const app = $('#app');
const COLORS = ['#7c3aed', '#3b5bdb', '#4a9fe0', '#e8a33d', '#ec4899', '#10b981', '#f97316', '#14b8a6', '#8b5cf6', '#64748b', '#ef4444', '#84cc16'];

// ---------- icons (Lucide paths) ----------
const P = {
  dash: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  game: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
  shapes: '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  table: '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  dollar: '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
};
const GOOGLE = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.1 7-10.2 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
const icon = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

// ---------- helpers ----------
const esc = s => String(s ?? '—').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (n, d = 2) => n == null ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: d });
const fM = n => f(n, 2) + 'M';
const pct = n => f(n, 1) + '%';
const api = async u => {
  const r = await fetch('/api/' + u);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || r.statusText);
  return d;
};

// ---------- state ----------
const F = { year: '', genre: '', platform: '', publisher: '' };     // shared filters
const TS = { q: '', sort: 'rank', dir: 'asc', page: 1 };            // games table state
let CMP = [];                                                       // compared platforms
let REGION = 'NA';
const PS = { q: '', page: 1 };                                      // publisher list
let OPTS = null, STATUS = { records: 0 }, charts = [], tok = 0;
const qs = (extra = {}) => new URLSearchParams(Object.entries({ ...F, ...extra }).filter(([, v]) => v !== '' && v != null)).toString();

// ---------- ui building blocks ----------
const head = (t, s, right = '') => `<div class="head"><div><h1>${t}</h1><p class="sub">${s}</p></div>${right}</div>`;
const YNOTE = '<p class="cap">Data until 2016. Two DS records with impossible years (1985, 2020) in the source data are excluded.</p>';
const card = (t, s, body) => `<section class="card"><header><h3>${t}</h3>${s ? `<p>${s}</p>` : ''}</header><div class="body">${body}</div></section>`;
const kpi = (l, v, d, ic, tint) => `<div class="card kpi"><small>${l}</small><b>${v}</b><span>${d}</span><i class="ico t-${tint}">${icon(ic, 20)}</i></div>`;
const chartBox = (id, h = 300) => `<div class="chart" style="height:${h}px"><canvas id="${id}"></canvas></div>`;
const emptyCard = () => `<div class="card empty"><b>No records match the current filters</b><span>Adjust or reset the filters to see data</span><button class="btn" data-reset>${icon('reset', 16)}Reset filters</button></div>`;
const importBtn = '';
function tbl(cols, rows) {
  return `<div class="tbl-wrap"><table class="t"><thead><tr>${cols.map(c => `<th class="${c.n ? 'n' : ''}">${c.h}</th>`).join('')}</tr></thead><tbody>${
    rows.map(r => `<tr>${cols.map(c => `<td class="${c.n ? 'n' : ''}">${c.f ? c.f(r) : esc(r[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const FLT = [['year', 'All years', 'years'], ['genre', 'All genres', 'genres'], ['platform', 'All platforms', 'platforms'], ['publisher', 'All publishers', 'publishers']];
function filterBar(hide = []) {
  return `<div class="card filters"><span class="flabel">${icon('sliders', 16)}Filters</span>${FLT.filter(x => !hide.includes(x[0])).map(([k, l, o]) => {
    const cur = String(F[k] ?? '');
    return `<div class="dd" data-dd="${k}"><button type="button" class="ddb" aria-haspopup="listbox"><span>${esc(cur || l)}</span></button>
      <div class="ddp" hidden>${OPTS[o].length > 12 ? `<input class="dds" type="search" placeholder="Search…" aria-label="Search ${l}" autocomplete="off">` : ''}
      <div class="ddl" role="listbox"><div class="ddo${cur ? '' : ' on'}" data-v="">${l}</div>${OPTS[o].map(v => `<div class="ddo${String(v) === cur ? ' on' : ''}" data-v="${esc(v)}">${esc(v)}</div>`).join('')}</div></div></div>`;
  }).join('')}</div>`;
}
const chipRow = (label, items, isOn, attr) => `<div class="${label ? 'card chips' : 'chips plain'}">${label ? `<span class="cl">${label}</span>` : ''}<div class="chiprow">${items.map(([v, l]) =>
  `<button class="chip${isOn(v) ? ' on' : ''}" ${attr}="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`;

// ---------- charts ----------
Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
Chart.defaults.font.size = 12;
Chart.defaults.color = '#64748b';
const base = { responsive: true, maintainAspectRatio: false };
const gridY = { grid: { color: '#e5e7eb' }, border: { display: false, dash: [4, 4] }, beginAtZero: true };
const noGrid = { grid: { display: false }, border: { display: false } };
const mk = (id, cfg) => { const el = document.getElementById(id); if (el) charts.push(new Chart(el, cfg)); };
const fmtM = v => f(v, 2) + 'M';
function barChart(id, labels, sets, o = {}) {
  const { horizontal = false, stacked = false, fmt = fmtM, legend = false } = o;
  const val = { ...gridY, stacked, ticks: { padding: 6, callback: v => fmt(v) } }, cat = { ...noGrid, stacked };
  mk(id, { type: 'bar', data: { labels, datasets: sets.map(s => ({ borderRadius: stacked ? 0 : 6, maxBarThickness: 48, backgroundColor: COLORS[0], ...s })) },
    options: { ...base, indexAxis: horizontal ? 'y' : 'x', scales: horizontal ? { x: val, y: cat } : { x: cat, y: val },
      plugins: { legend: { display: legend, position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
        tooltip: { callbacks: { label: c => `${c.dataset.label ? c.dataset.label + ': ' : ''}${fmt(horizontal ? c.parsed.x : c.parsed.y)}` } } } } });
}
function donut(id, labels, data, fmt = fmtM) {
  mk(id, { type: 'doughnut', data: { labels, datasets: [{ data, backgroundColor: COLORS, borderWidth: 2, borderColor: '#fff' }] },
    options: { ...base, cutout: '60%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
      tooltip: { callbacks: { label: c => `${c.label}: ${fmt(c.parsed)}` } } } } });
}
function lineChart(id, labels, sets, fmt = fmtM) {
  mk(id, { type: 'line', data: { labels, datasets: sets.map((s, i) => ({ borderColor: COLORS[i % COLORS.length], backgroundColor: COLORS[i % COLORS.length] + '22', pointRadius: 0, pointHoverRadius: 4, tension: .3, borderWidth: 2, ...s })) },
    options: { ...base, interaction: { mode: 'index', intersect: false }, scales: { x: { ...noGrid, ticks: { maxTicksLimit: 12 } }, y: { ...gridY, ticks: { padding: 6, callback: v => fmt(v) } } },
      plugins: { legend: { display: sets.length > 1, position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y)}` } } } } });
}
const years = rows => [...new Set(rows.map(r => r.year))].sort((a, b) => a - b);

// ---------- pages ----------
async function overview() {
  const d = await api('summary?' + qs());
  return () => {
    app.innerHTML = '<div class="page">' + head('Video Game Sales Overview', 'Explore global video game sales, market trends, platforms, and genres.', importBtn) + filterBar() + (!d.games ? emptyCard() :
      `<div class="kpis">${kpi('Total Games', f(d.games, 0), 'Records in dataset', 'game', 'p')}${kpi('Total Global Sales', fM(d.sales), 'Millions of units', 'dollar', 'b')}${kpi('Publishers', f(d.publishers, 0), 'Distinct publishers', 'building', 'c')}${kpi('Platforms', f(d.platforms, 0), 'Distinct platforms', 'monitor', 'o')}</div>` +
      card('Global Sales by Genre', 'Total global sales per genre, sorted descending', chartBox('c1')) +
      `<div class="two">${card('Global sales by release year', 'Total sales of games released each year', chartBox('c2') + YNOTE)}${card('Top 10 platforms', 'Platforms ranked by global sales', chartBox('c3'))}</div>` +
      card('Top 10 games of all time', 'Best-selling titles in the current selection', tbl([{ h: 'Game', k: 'title' }, { h: 'Platform', k: 'platform' }, { h: 'Genre', k: 'genre' }, { h: 'Publisher', k: 'publisher' }, { h: 'Global sales', n: 1, f: r => `<b>${fM(r.global_sales)}</b>` }], d.topGames))) + '</div>';
    if (!d.games) return;
    barChart('c1', d.byGenre.map(r => r.name), [{ data: d.byGenre.map(r => r.sales) }]);
    lineChart('c2', d.byYear.map(r => r.year), [{ label: 'Global sales', data: d.byYear.map(r => r.sales), fill: true }]);
    barChart('c3', d.byPlatform.map(r => r.name), [{ data: d.byPlatform.map(r => r.sales), backgroundColor: COLORS[2] }]);
  };
}

const aggCols = first => [first, { h: 'Games', n: 1, f: r => f(r.games, 0) }, { h: 'Global sales', n: 1, f: r => fM(r.sales) }, { h: 'Avg / game', n: 1, f: r => fM(r.avg) },
  { h: 'NA', n: 1, f: r => fM(r.na) }, { h: 'EU', n: 1, f: r => fM(r.eu) }, { h: 'JP', n: 1, f: r => fM(r.jp) }, { h: 'Other', n: 1, f: r => fM(r.other) }];
const regionSets = rows => [['na', 'North America'], ['eu', 'Europe'], ['jp', 'Japan'], ['other', 'Other']].map(([k, l], i) => ({ label: l, data: rows.map(r => r[k]), backgroundColor: COLORS[i] }));

async function genres() {
  const d = await api('genres?' + qs());
  return () => {
    const rows = d.rows, yrs = years(d.byYear), top = [...new Set(d.byYear.map(r => r.name))];
    app.innerHTML = '<div class="page">' + head('Genre Analysis', 'Compare genres by volume, revenue and regional performance across the dataset.', importBtn) + filterBar(['genre']) +
      chipRow('', [['', 'All genres'], ...OPTS.genres.map(g => [g, g])], v => v === F.genre, 'data-chip="genre" data-val') + (!rows.length ? emptyCard() :
      `<div class="two">${card('Genre sales', 'Total global sales per genre', chartBox('c1'))}${card('Genre distribution', 'Share of games per genre', chartBox('c2'))}</div>
       <div class="two">${card('Average sales comparison', 'Average global sales per game, in millions', chartBox('c3'))}${card('Regional performance', 'Regional sales stacked per genre', chartBox('c4'))}</div>` +
      card('Genre trends over time', 'Global sales by release year for the five biggest genres', chartBox('c5') + YNOTE) +
      card('Genre breakdown', 'All genres in the current selection', tbl(aggCols({ h: 'Genre', k: 'name' }), rows))) + '</div>';
    if (!rows.length) return;
    barChart('c1', rows.map(r => r.name), [{ data: rows.map(r => r.sales) }]);
    donut('c2', rows.map(r => r.name), rows.map(r => r.games), v => f(v, 0) + ' games');
    barChart('c3', rows.map(r => r.name), [{ data: rows.map(r => r.avg), backgroundColor: COLORS[1] }]);
    barChart('c4', rows.map(r => r.name), regionSets(rows), { stacked: true, legend: true });
    lineChart('c5', yrs, top.map(g => ({ label: g, data: yrs.map(y => (d.byYear.find(r => r.year === y && r.name === g) || {}).sales ?? 0) })));
  };
}

async function platforms() {
  const d = await api('platforms?' + qs({ platform: '', compare: CMP.join(',') }));
  CMP = d.compare;
  return () => {
    const rows = d.rows, sel = rows.filter(r => CMP.includes(r.name)), yrs = years(d.trend);
    app.innerHTML = '<div class="page">' + head('Platform Analysis', 'Compare platforms by catalogue size, revenue, lifespan and regional strength.', importBtn) + filterBar(['platform']) +
      (!rows.length ? emptyCard() :
      chipRow('Compare platforms (up to 4)', rows.slice(0, 12).map(r => [r.name, r.name]), v => CMP.includes(v), 'data-cmp') +
      `<div class="two">${card('Top 10 platforms by global sales', 'Total sales across the whole catalogue', chartBox('c1'))}${card('Platform sales distribution', 'Share of global sales, top 8 platforms', chartBox('c2'))}</div>
       <div class="two">${card('Platform popularity over time', 'Global sales by release year for the selected platforms', chartBox('c3') + YNOTE)}${card('Regional strength', 'Regional sales for the selected platforms', chartBox('c4'))}</div>` +
      card('Platform comparison', 'Selected platforms side by side', tbl([{ h: 'Platform', k: 'name' }, { h: 'Maker', k: 'manufacturer' }, { h: 'Active', f: r => `${r.first ?? '—'}–${r.last ?? '—'}` }, ...aggCols({}).slice(1)], sel) + YNOTE)) + '</div>';
    if (!rows.length) return;
    const t = rows.slice(0, 10), t8 = rows.slice(0, 8);
    barChart('c1', t.map(r => r.name), [{ data: t.map(r => r.sales), backgroundColor: t.map((_, i) => COLORS[i % COLORS.length]) }], { horizontal: true });
    donut('c2', t8.map(r => r.name), t8.map(r => r.sales));
    lineChart('c3', yrs, CMP.map(p => ({ label: p, data: yrs.map(y => (d.trend.find(r => r.year === y && r.name === p) || {}).sales ?? null), spanGaps: true })));
    barChart('c4', sel.map(r => r.name), regionSets(sel), { stacked: true, legend: true });
  };
}

async function publishers() {
  const d = await api('publishers?' + qs({ publisher: '' }));
  return () => {
    const rows = d.rows, total = rows.reduce((a, r) => a + r.sales, 0), games = rows.reduce((a, r) => a + r.games, 0);
    app.innerHTML = '<div class="page">' + head('Publisher Analytics', 'Find the studios behind the catalogue — output, revenue and hit titles.', `<span class="pill-out">${f(rows.length, 0)} publishers · ${fM(total)}</span>`) + filterBar(['publisher']) +
      (!rows.length ? emptyCard() :
      `<div class="two">${card('Top 10 publishers', 'Global sales by publisher', chartBox('c1'))}${card('Publisher sales distribution', 'Share of global sales, top 8 publishers', chartBox('c2'))}</div>
       <section class="card tcard"><header><h3>Publisher list</h3><p id="plist-sub"></p></header>
       <div class="ttools"><label class="search">${icon('search', 16)}<input id="pq" type="search" placeholder="Search publishers..." value="${esc(PS.q)}"></label></div>
       <div class="tbl-wrap"><table class="t"><thead><tr><th>Publisher</th><th class="n">Games</th><th class="n">Global sales</th><th class="n">Avg per game</th><th>Share</th><th>Most successful game</th></tr></thead><tbody id="pbody"></tbody></table></div>
       <div class="pager" id="ppager"></div></section>
       <p class="cap">${f(d.unknown.games, 0)} release${d.unknown.games === 1 ? '' : 's'} without a known publisher (${fM(d.unknown.sales)}) ${d.unknown.games === 1 ? 'is' : 'are'} not counted here, so totals on this page can be lower than on other pages.</p>`) + '</div>';
    if (!rows.length) return;
    const t = rows.slice(0, 10), t8 = rows.slice(0, 8);
    barChart('c1', t.map(r => r.name), [{ data: t.map(r => r.sales) }], { horizontal: true });
    donut('c2', t8.map(r => r.name), t8.map(r => r.sales));
    const PER = 15;
    window.drawPubs = () => {
      const q = PS.q.trim().toLowerCase(), list = q ? rows.filter(r => r.name.toLowerCase().includes(q)) : rows;
      const pages = Math.max(1, Math.ceil(list.length / PER)); PS.page = Math.min(PS.page, pages);
      const slice = list.slice((PS.page - 1) * PER, PS.page * PER);
      $('#plist-sub').textContent = `${f(list.length, 0)} of ${f(rows.length, 0)} publishers · ${f(games, 0)} games`;
      $('#pbody').innerHTML = slice.map(r => `<tr><td class="strong">${esc(r.name)}</td><td class="n">${f(r.games, 0)}</td><td class="n">${fM(r.sales)}</td><td class="n">${fM(r.avg)}</td>
        <td><span class="bar"><i style="width:${Math.min(100, 100 * r.sales / rows[0].sales).toFixed(1)}%"></i></span>${pct(100 * r.sales / total)}</td><td>${esc(r.top)}</td></tr>`).join('') || '<tr><td colspan="6" class="muted center">No publishers match your search.</td></tr>';
      $('#ppager').innerHTML = `<span>Showing ${f(list.length ? (PS.page - 1) * PER + 1 : 0, 0)}–${f(Math.min(PS.page * PER, list.length), 0)} of ${f(list.length, 0)}</span><div class="pg"><button class="btn sm" data-ppg="-1" ${PS.page <= 1 ? 'disabled' : ''}>‹ Prev</button><span>Page ${PS.page}</span><button class="btn sm" data-ppg="1" ${PS.page >= pages ? 'disabled' : ''}>Next ›</button></div>`;
    };
    window.drawPubs();
  };
}

const REGIONS = [['NA', 'North America'], ['EU', 'Europe'], ['JP', 'Japan'], ['Other', 'Other']];
async function regions() {
  const d = await api('regions?' + qs({ region: REGION }));
  return () => {
    const tot = Object.values(d.totals).reduce((a, b) => a + b, 0), name = (REGIONS.find(r => r[0] === REGION) || [])[1], mine = d.totals[REGION];
    const tg = d.topGenres[0], tp = d.topPlatforms[0], none = !tot;
    app.innerHTML = '<div class="page">' + head('Regional Sales Analysis', 'Break the market down by region — what sells, where, and by how much.', `<span class="pill-out">Total across regions: ${fM(tot)}</span>`) + filterBar() +
      chipRow('', REGIONS, v => v === REGION, 'data-region') +
      `<div class="kpis">${[[`${name} sales`, fM(mine), 'Millions of units'], ['Market share', pct(tot ? 100 * mine / tot : 0), 'Of all regional sales'],
        ['Top genre', tg && tg.sales ? esc(tg.name) : '—', tg && tg.sales ? fM(tg.sales) : 'No data'], ['Top platform', tp && tp.sales ? esc(tp.name) : '—', tp && tp.sales ? fM(tp.sales) : 'No data']]
        .map(([l, v, s]) => `<div class="card kpi"><small>${l}</small><b>${v}</b><span>${s}</span></div>`).join('')}</div>` +
      (none ? `<div class="two">${card('Regional comparison', 'Total sales by region', '<div class="empty"><b>No records match the current filters</b><span>Adjust or reset the filters to see data</span></div>')}${card('Regional market share', 'Share of global sales by region', '<div class="empty"><b>No records match the current filters</b><span>Adjust or reset the filters to see data</span></div>')}</div>` :
      `<div class="two">${card('Regional comparison', 'Total sales by region', chartBox('c1'))}${card('Regional market share', 'Share of global sales by region', chartBox('c2'))}</div>
       <div class="two">${card(`Top genres in ${name}`, 'Sales by genre in the selected region', chartBox('c3'))}${card(`Top platforms in ${name}`, 'Sales by platform in the selected region', chartBox('c4'))}</div>` +
       card('Sales by region over time', 'Sales by release year', chartBox('c5') + YNOTE)) + '</div>';
    if (none) return;
    barChart('c1', REGIONS.map(r => r[1]), [{ data: REGIONS.map(r => d.totals[r[0]]), backgroundColor: REGIONS.map((r, i) => r[0] === REGION ? COLORS[0] : '#c9bdf0') }]);
    donut('c2', REGIONS.map(r => r[1]), REGIONS.map(r => d.totals[r[0]]));
    barChart('c3', d.topGenres.map(r => r.name), [{ data: d.topGenres.map(r => r.sales) }], { horizontal: true });
    barChart('c4', d.topPlatforms.map(r => r.name), [{ data: d.topPlatforms.map(r => r.sales), backgroundColor: COLORS[2] }], { horizontal: true });
    lineChart('c5', d.byYear.map(r => r.year), REGIONS.map(([k, l]) => ({ label: l, data: d.byYear.map(r => r[k]) })));
  };
}

// ----- games table (Games Explorer + Data Explorer) -----
const SORTS = [['rank', 'rank'], ['title', 'name'], ['platform', 'platform'], ['year', 'year'], ['genre', 'genre'], ['publisher', 'publisher'], ['na', 'NA sales'], ['eu', 'EU sales'], ['jp', 'JP sales'], ['other', 'other sales'], ['global', 'global sales']];
const GCOLS = [['rank', 'Rank'], ['title', 'Name'], ['platform', 'Platform'], ['year', 'Year'], ['genre', 'Genre'], ['publisher', 'Publisher'], ['na', 'NA', 1], ['eu', 'EU', 1], ['jp', 'JP', 1], ['other', 'Other', 1], ['global', 'Global', 1]];
const PER = 25;
const gq = () => qs({ q: TS.q, sort: TS.sort, dir: TS.dir, page: TS.page, limit: PER });
const isAdm = () => !!USER && USER.role === 'admin';
const gHead = () => RICH ? richHead() : GCOLS.map(([k, h, n]) => `<th data-sort="${k}" class="${n ? 'n' : ''}">${h}${TS.sort === k ? (TS.dir === 'asc' ? ' ▲' : ' ▼') : ''}</th>`).join('') + (isAdm() ? '<th class="n">Actions</th>' : '');
let RICH = false;
const REGC = ['#7c3aed', '#3b5bdb', '#4a9fe0', '#e8a33d'];
const gcol = g => COLORS[Math.max(0, (OPTS ? OPTS.genres : []).indexOf(g)) % COLORS.length];
const pcol = p => { let h = 0; for (const c of String(p)) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 70% 42%)`; };
const medal = n => n <= 3 ? `<span class="rk r${n}">${n}</span>` : `<span class="rk">${n}</span>`;
const mix = r => { const t = (r.na || 0) + (r.eu || 0) + (r.jp || 0) + (r.other || 0) || 1; return `<div class="mix" title="NA ${fM(r.na)} · EU ${fM(r.eu)} · JP ${fM(r.jp)} · Other ${fM(r.other)}">${[r.na, r.eu, r.jp, r.other].map((v, i) => `<i style="width:${(v || 0) / t * 100}%;background:${REGC[i]}"></i>`).join('')}</div>`; };
const richRows = d => { const mx = Math.max(...d.rows.map(r => r.global || 0), 0.01); return d.rows.map(r => `<tr><td>${medal(r.rank)}</td><td class="strong nm">${esc(r.title)}</td>
  <td><span class="plat" style="--c:${pcol(r.platform)}">${esc(r.platform)}</span></td><td class="muted">${r.year ?? '—'}</td><td><span class="gpill" style="--c:${gcol(r.genre)}">${esc(r.genre)}</span></td><td class="muted">${esc(r.publisher)}</td>
  <td class="mixc">${mix(r)}</td><td class="gl"><div class="glbar"><i style="width:${(r.global || 0) / mx * 100}%"></i></div><b>${fM(r.global)}</b></td></tr>`).join('') ||
  '<tr><td colspan="8" class="muted center">No games match the current search and filters.</td></tr>'; };
const richHead = () => [['rank', 'Rank'], ['title', 'Name'], ['platform', 'Platform'], ['year', 'Year'], ['genre', 'Genre'], ['publisher', 'Publisher'], [null, 'Regional mix'], ['global', 'Global', 1]]
  .map(([k, h, n]) => `<th ${k ? `data-sort="${k}"` : ''} class="${n ? 'n' : ''}">${h}${TS.sort === k ? (TS.dir === 'asc' ? ' ▲' : ' ▼') : ''}</th>`).join('');
const gRows0 = d => { if (isAdm()) AD.rows = d.rows; return d.rows.map(r => `<tr><td>${r.rank}</td><td class="strong nm">${esc(r.title)}</td><td>${esc(r.platform)}</td><td>${r.year ?? '—'}</td><td>${esc(r.genre)}</td><td>${esc(r.publisher)}</td>
  <td class="n">${fM(r.na)}</td><td class="n">${fM(r.eu)}</td><td class="n">${fM(r.jp)}</td><td class="n">${fM(r.other)}</td><td class="n strong">${fM(r.global)}</td>${isAdm() ? `<td class="n act"><button class="btn sm" data-aedit="${r.id}">Edit</button> <button class="btn sm danger" data-adel="${r.id}">${icon('trash', 14)}Delete</button></td>` : ''}</tr>`).join('') ||
  `<tr><td colspan="${isAdm() ? 12 : 11}" class="muted center">No games match the current search and filters.</td></tr>`; };
const gRows = d => RICH ? richRows(d) : gRows0(d);
const gPager = d => `<span>Showing ${f(d.total ? (d.page - 1) * PER + 1 : 0, 0)}–${f(Math.min(d.page * PER, d.total), 0)} of ${f(d.total, 0)}</span><div class="pg"><button class="btn sm" data-pg="-1" ${d.page <= 1 ? 'disabled' : ''}>‹ Prev</button><span>Page ${d.page}</span><button class="btn sm" data-pg="1" ${d.page >= d.pages ? 'disabled' : ''}>Next ›</button></div>`;
const gSection = d => `<section class="card tcard"><div class="ttools"><label class="search">${icon('search', 16)}<input id="tq" type="search" placeholder="Search game names and publishers..." value="${esc(TS.q)}"></label>
  <select id="tsort" aria-label="Sort by">${SORTS.map(([k, l]) => `<option value="${k}"${TS.sort === k ? ' selected' : ''}>${l}</option>`).join('')}</select>
  <button class="btn" id="tdir">${TS.dir === 'asc' ? '↑ Ascending' : '↓ Descending'}</button><button class="link" data-reset>${icon('reset', 15)}Reset all filters</button></div>
  <div class="tbl-wrap"><table class="t"><thead><tr id="thead">${gHead()}</tr></thead><tbody id="tbody">${gRows(d)}</tbody></table></div><div class="pager" id="pager">${gPager(d)}</div></section>`;
async function reloadTable() {
  const d = await api('games?' + gq());
  if (!$('#tbody')) return;
  $('#tbody').innerHTML = gRows(d); $('#pager').innerHTML = gPager(d); $('#thead').innerHTML = gHead();
  $('#tdir').textContent = TS.dir === 'asc' ? '↑ Ascending' : '↓ Descending'; $('#tsort').value = TS.sort;
  const m = $('#kpi-match'); if (m) m.textContent = f(d.total, 0);
  const x = $('#export'); if (x) x.href = '/api/export.csv?' + qs({ q: TS.q, sort: TS.sort, dir: TS.dir });
}

async function gamesPage() {
  RICH = false;
  const d = await api('games?' + gq());
  return () => { app.innerHTML = '<div class="page">' + head('Games Explorer', 'Browse every game record with search, filters and sorting.', `<span class="pill-out">${f(d.total, 0)} games</span>` + (isAdm() ? `<button class="btn primary" data-aedit="new">${icon('userplus', 16)}Add game</button>` : '')) + filterBar() + gSection(d) + '</div>'; };
}
async function dataPage() {
  RICH = true;
  const [d, a, g] = await Promise.all([api('games?' + gq()), api('about'), api('genres?' + qs())]);
  return () => {
    const rows = g.rows || [], sum = k => rows.reduce((t, r) => t + (r[k] || 0), 0), tot = sum('sales') || 1;
    const kp = [['Records in database', f(a.records, 0), '', 'table', 'p'], ['Matching current filters', f(d.total, 0), 'id="kpi-match"', 'sliders', 'b'], ['Missing release year', f(a.missingYears, 0), '', 'alert', 'o'], ['Missing publisher', f(a.missingPublishers, 0), '', 'building', 'c']];
    app.innerHTML = '<div class="page">' + head('Data Explorer', 'Record-level access to the dataset with multi-column filtering and CSV export.',
      `<a class="btn primary" id="export" href="/api/export.csv?${qs({ q: TS.q, sort: TS.sort, dir: TS.dir })}">${icon('download', 16)}Export CSV</a>`) + filterBar() +
      `<div class="kpis">${kp.map(([l, v, id, ic, t]) => `<div class="card kpi dx"><small>${l}</small><b ${id}>${v}</b><i class="ico t-${t}">${icon(ic, 20)}</i></div>`).join('')}</div>` +
      (rows.length ? `<div class="two dxc"><section class="card"><header><h3>Genre mix</h3><p>Share of sales in the current selection</p></header><div class="body">${chartBox('d1', 230)}</div></section>
        <section class="card"><header><h3>Regional split</h3><p>Where the selected games sold</p></header><div class="body regs">${[['North America', 'na'], ['Europe', 'eu'], ['Japan', 'jp'], ['Other', 'other']].map(([l, k], i) =>
          `<div class="rg"><span><i style="background:${REGC[i]}"></i>${l}</span><div class="rgbar"><i style="width:${sum(k) / tot * 100}%;background:${REGC[i]}"></i></div><b>${fM(sum(k))}</b><small>${pct(sum(k) / tot * 100)}</small></div>`).join('')}</div></section></div>` : '') +
      `<div class="warn">${icon('alert', 18)}<span>Note: missing values are empty cells in the source file — they are stored as blank, never as zero. A <b>0.00</b> sales figure means the game genuinely recorded no sales in that region.</span></div>` + gSection(d) + '</div>';
    if (rows.length) donut('d1', rows.map(r => r.name), rows.map(r => r.sales));
  };
}

const SCHEMA = [
  ['manufacturers', 'p', ['manufacturer_id PK', 'name']],
  ['platforms', 'b', ['platform_id PK', 'code', 'manufacturer_id FK → manufacturers']],
  ['genres', 'p', ['genre_id PK', 'name']],
  ['publishers', 'b', ['publisher_id PK', 'name']],
  ['games', 'p', ['game_id PK', 'title', 'genre_id FK → genres']],
  ['game_releases', 'c', ['release_id PK', 'game_id FK → games', 'platform_id FK → platforms', 'publisher_id FK → publishers', 'release_year', 'sales_rank']],
  ['regions', 'b', ['region_id PK', 'code', 'name']],
  ['regional_sales', 'o', ['release_id PK, FK → game_releases', 'region_id PK, FK → regions', 'sales_millions']],
];
const schemaBlock = tables => {
  const n = Object.fromEntries(tables || []);
  return `<div class="schema">${SCHEMA.map(([t, c, cols]) => `<div class="stbl s-${c}"><div class="sth"><b>${t}</b><span>${n[t] != null ? f(n[t], 0) + ' rows' : ''}</span></div>
    ${cols.map(x => { const [name, ...rest] = x.split(' '); return `<div class="scol"><code>${name}</code>${rest.length ? `<em>${esc(rest.join(' '))}</em>` : ''}</div>`; }).join('')}</div>`).join('')}</div>
    <p class="cap schemacap">The original 11-column CSV is normalised into these 8 tables (the raw file is kept as <code>raw_data</code>). Every statistic joins them through the view <code>v_release_sales</code>.
    Relationships: games → genres · game_releases → games, platforms, publishers · regional_sales → game_releases, regions (one row per release and region).</p>`;
};
async function about() {
  const a = await api('about');
  const cols = [['Rank', 'Integer', 'Overall ranking of the game by global sales in the original file.'], ['Name', 'Text', 'Title of the game.'], ['Platform', 'Text', 'Platform the game was released on (e.g. Wii, PS3, X360).'], ['Year', 'Integer', 'Year of release. Blank for a small number of rows in the source file.'], ['Genre', 'Text', 'Genre of the game (e.g. Sports, Action, Role-Playing).'], ['Publisher', 'Text', 'Publisher of the game. Blank for a small number of rows in the source file.'], ['NA_Sales', 'Decimal', 'North American sales, in millions of units.'], ['EU_Sales', 'Decimal', 'European sales, in millions of units.'], ['JP_Sales', 'Decimal', 'Japanese sales, in millions of units.'], ['Other_Sales', 'Decimal', 'Sales in the rest of the world, in millions of units.'], ['Global_Sales', 'Decimal', 'Total worldwide sales, in millions of units.']];
  const reg = { NA_Sales: 0, EU_Sales: 1, JP_Sales: 2, Other_Sales: 3 };
  const cov = (miss) => a.records ? Math.max(0, 100 - miss / a.records * 100) : 0;
  const covRow = (l, miss, c) => `<div class="cov" style="--c:${c}"><span>${l}</span><div class="covbar"><i style="width:${cov(miss)}%"></i></div><b>${pct(cov(miss))}</b><small>${f(miss, 0)} missing</small></div>`;
  const nt = ['p', 'b', 'o', 'c', 'p'];
  const notes = [['info', 'Missing is not zero', 'A blank cell in the source file (mostly release year and publisher) is stored as an empty value. A sales value of 0.00 means the title genuinely recorded no sales in that market.'],
    ['sliders', 'Rounded regional totals', 'Regional totals may differ slightly from the global column because the original file rounds each figure independently.'],
    ['game', 'Coverage', 'The dataset only includes titles that sold more than 100,000 copies, so indie and digital-only releases are underrepresented.'],
    ['alert', 'Years covered', 'Data runs up to 2016. Records dated 2017 and 2020 are incomplete or erroneous, so they are left out of the year filter, the year charts and platform lifespans. Two Nintendo DS records with impossible years (1985 and 2020) are excluded as well — DS launched in 2004.'],
    ['table', 'Computed on request', 'Every statistic is computed on request from the stored records — totals, averages and shares are aggregated server-side, never hardcoded.']];
  return () => {
    app.innerHTML = '<div class="page">' + head('About the Dataset', 'Everything in GameScope is computed from one public dataset — here is exactly what it contains.') +
      `<section class="card abhero"><div class="abico">${icon('game', 26)}</div><div class="abtxt"><h3>Video Game Sales</h3><p>A list of video games with sales greater than 100,000 copies, scraped from VGChartz.</p>
        <div class="abmeta"><span class="fchip">${icon('file', 14)}${esc(a.file)}</span><span class="fchip">${f(a.records, 0)} records · ${a.attributes} attributes</span></div></div>
        <a class="btn" href="https://www.kaggle.com/datasets/gregorut/videogamesales" target="_blank" rel="noopener">Kaggle source ↗</a></section>
      <div class="kpis">${[['Records detected', f(a.records, 0), 'table', 'p'], ['Attributes', a.attributes, 'sliders', 'b'], ['Missing years', f(a.missingYears, 0), 'alert', 'o'], ['Missing publishers', f(a.missingPublishers, 0), 'building', 'c']]
        .map(([l, v, ic, t]) => `<div class="card kpi dx abk k-${t}"><small>${l}</small><b>${v}</b><i class="ico t-${t}">${icon(ic, 20)}</i></div>`).join('')}</div>` +
      card('Data completeness', 'Share of records that have a value', `<div class="covs">${covRow('Release year', a.missingYears, '#7c3aed')}${covRow('Publisher', a.missingPublishers, '#3b5bdb')}</div>`) +
      card('Database schema', '8 normalised tables behind every figure on this site', schemaBlock(a.tables)) +
      card('Column definitions', 'Source file columns — all sales figures are in millions of units', `<div class="coldefs">${cols.map(([n, t, d]) => `<div class="cdef"><div class="cdh"><code>${reg[n] != null ? `<i class="rdot" style="background:${REGC[reg[n]]}"></i>` : ''}${n}</code><span class="ty ty-${t}">${t}</span></div><p>${d}</p></div>`).join('')}</div>`) +
      `<div class="notes">${notes.map(([ic, t, d], i) => `<div class="card note n-${nt[i]}"><i class="ico t-${nt[i]}">${icon(ic, 18)}</i><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div></div>`;
  };
}

// ---------- accounts ----------
let USER = null;
const AUTH = { msg: null, busy: false, cfg: { google: false, email: false } };
function sidebarAcct() {
  const el = $('#acct'); if (!el) return;
  el.innerHTML = USER
    ? `<div class="me" data-profile role="button" tabindex="0" title="Open profile"><span class="av">${esc(USER.name[0].toUpperCase())}</span><div><b>${esc(USER.name)}</b><small>${USER.role === 'admin' ? 'Admin' : 'Member'}</small></div><button id="logout" title="Sign out" aria-label="Sign out">${icon('logout', 17)}</button></div>`
    : `<a class="signin" href="/login" data-link>${icon('login', 16)}<span>Sign in</span></a>`;
}
const field = (id, label, ic, type, ph, extra = '') => `<label class="fl" for="${id}">${label}${extra}</label><div class="fi">${icon(ic, 17)}<input id="${id}" name="${id}" type="${type}" placeholder="${ph}" required autocomplete="${type === 'password' ? (id === 'cpw' || id === 'pw2' ? 'new-password' : 'current-password') : 'email'}"></div>`;
const gBtn = () => AUTH.cfg.google ? `<a class="btn gbtn" href="/api/auth/google">${GOOGLE}Continue with Google</a><div class="or"><span>OR</span></div>` : '';
const authBox = (ic, title, sub, body) => `<div class="authpage"><div class="authwrap"><span class="aico">${icon(ic, 30)}</span><h1>${title}</h1><p>${sub}</p>
  <div class="card authcard">${AUTH.msg ? `<div class="amsg ${AUTH.msg.ok ? 'ok' : 'bad'}">${esc(AUTH.msg.text)}</div>` : ''}${body}</div></div></div>`;
const loginPage = () => authBox('login', 'Welcome back', 'Log in to your account', `${gBtn()}<form data-auth="login">${field('email', 'Email', 'mail', 'email', 'you@example.com')}${field('pw', 'Password', 'lock', 'password', '••••••••')}
  <button class="btn primary wide" ${AUTH.busy ? 'disabled' : ''}>${AUTH.busy ? 'Logging in…' : 'Log in'}</button></form><p class="alt">Don't have an account? <a href="/register" data-link>Create one</a></p>`);
const registerPage = () => authBox('userplus', 'Create your account', 'Sign up to get started', `${gBtn()}<form data-auth="register">${field('email', 'Email', 'mail', 'email', 'you@example.com')}${field('pw', 'Password', 'lock', 'password', 'At least 8 characters')}${field('pw2', 'Confirm password', 'lock', 'password', 'Repeat password')}
  <button class="btn primary wide" ${AUTH.busy ? 'disabled' : ''}>${AUTH.busy ? 'Creating…' : 'Create account'}</button></form><p class="alt">Already have an account? <a href="/login" data-link>Log in</a></p>`);
async function authSubmit(form) {
  const kind = form.dataset.auth, v = id => (form.querySelector('#' + id) || {}).value || '';
  AUTH.msg = null;
  if (kind === 'register' && v('pw') !== v('pw2')) { AUTH.msg = { ok: false, text: 'Passwords do not match.' }; render(true); return; }
  AUTH.busy = true; render(true);
  try {
    const r = await fetch('/api/auth/' + kind, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v('email'), password: v('pw'), token: new URLSearchParams(location.search).get('token') }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Something went wrong.');
    USER = d.user; AUTH.busy = false; sidebarAcct(); history.pushState(null, '', '/'); render();
  } catch (e) { AUTH.busy = false; AUTH.msg = { ok: false, text: e.message }; render(true); }
}

// ---------- profile layer ----------
const PF = { msg: null, pmsg: null };
function profileLayer() {
  if (!USER) return '';
  const since = USER.created ? new Date(USER.created.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';
  return `<div class="layer" data-close><div class="sheet" role="dialog" aria-label="Profile">
    <button class="x" data-close aria-label="Close">×</button>
    <div class="ph"><span class="bigav">${esc(USER.name[0].toUpperCase())}</span><div><h2>${esc(USER.name)}</h2><p>${esc(USER.email)}</p><span class="rolechip ${USER.role}">${USER.role === 'admin' ? 'Admin' : 'Member'}</span></div></div>
    <div class="pmeta"><div><small>Member since</small><b>${since}</b></div><div><small>Access</small><b>${USER.role === 'admin' ? 'Full access' : 'View analytics'}</b></div></div>
    <form data-pf="name"><label class="fl" for="pname">Display name</label><div class="fi"><input id="pname" value="${esc(USER.name)}" maxlength="40" required></div>
      <button class="btn primary sm2">Save name</button>${PF.msg ? `<span class="pm ${PF.msg.ok ? 'ok' : 'bad'}">${esc(PF.msg.text)}</span>` : ''}</form>
    <form data-pf="password"><label class="fl">Change password</label>
      ${USER.has_pw ? '<div class="fi"><input id="pcur" type="password" placeholder="Current password" autocomplete="current-password" required></div>' : ''}
      <div class="fi" style="margin-top:10px"><input id="pnew" type="password" placeholder="New password (8+ characters)" autocomplete="new-password" required></div>
      <button class="btn sm2">Update password</button>${PF.pmsg ? `<span class="pm ${PF.pmsg.ok ? 'ok' : 'bad'}">${esc(PF.pmsg.text)}</span>` : ''}</form>
    <button class="btn out" id="logout2">${icon('logout', 16)}Sign out</button></div></div>`;
}
function showProfile(open = true) {
  let el = $('#layer-root'); if (!el) { el = document.createElement('div'); el.id = 'layer-root'; document.body.appendChild(el); }
  el.innerHTML = open ? profileLayer() : '';
  document.body.classList.toggle('noscroll', open);
  if (open) { const i = el.querySelector('input'); if (i) i.focus(); }
}
async function pfPost(url, body) {
  const r = await fetch('/api/auth/' + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Something went wrong.'); return d;
}
async function profileSubmit(form) {
  const kind = form.dataset.pf, v = id => (form.querySelector('#' + id) || {}).value || '';
  try {
    if (kind === 'name') { const d = await pfPost('profile', { name: v('pname') }); USER = { ...USER, ...d.user }; PF.msg = { ok: true, text: 'Saved.' }; sidebarAcct(); }
    else { await pfPost('password', { current: v('pcur'), password: v('pnew') }); PF.pmsg = { ok: true, text: 'Password updated.' }; USER.has_pw = true; }
  } catch (e) { (kind === 'name' ? PF : PF).msg = kind === 'name' ? { ok: false, text: e.message } : PF.msg; if (kind !== 'name') PF.pmsg = { ok: false, text: e.message }; }
  showProfile(true);
}
async function doLogout() { await fetch('/api/auth/logout', { method: 'POST' }); USER = null; showProfile(false); sidebarAcct(); render(true); }

// ---------- shell: nav, status pill, router ----------
// ---------- admin ----------
const AD = { q: '', page: 1, rows: [], msg: null };
async function adminPage() {
  if (!USER || USER.role !== 'admin') return () => {
    app.innerHTML = '<div class="page">' + head('Admin', 'Add, edit and delete game records.') +
      `<div class="card empty"><b>Administrators only</b><span>${USER ? 'Your account is a regular member account.' : 'Sign in with the administrator account to manage records.'}</span>
      ${USER ? '' : `<a class="btn primary" href="/login" data-link>${icon('login', 16)}Sign in</a>`}</div></div>`;
  };
  const d = await api('admin/releases?' + new URLSearchParams({ q: AD.q, page: AD.page }));
  AD.rows = d.rows;
  return () => {
    const pages = Math.max(1, Math.ceil(d.total / d.per));
    app.innerHTML = '<div class="page">' + head('Admin', 'Add, edit and delete game records. Every chart and total updates immediately.',
      `<button class="btn primary" data-aedit="new">${icon('userplus', 16)}Add game</button>`) +
      `<div class="warn">${icon('info', 18)}<span>${d.persistent ? 'Every change is saved permanently: edits are journaled in the cloud database and re-applied automatically after any restart or redeploy.' : 'Changes are kept only until the server restarts or redeploys (no cloud database is configured).'}</span></div>
      ${AD.msg ? `<div class="warn ${AD.msg.ok ? 'okm' : 'badm'}">${icon(AD.msg.ok ? 'info' : 'alert', 18)}<span>${esc(AD.msg.text)}</span></div>` : ''}
      <section class="card tcard"><div class="ttools"><label class="search">${icon('search', 16)}<input id="aq" type="search" placeholder="Search title or publisher..." value="${esc(AD.q)}"></label>
      <span class="muted">${f(d.total, 0)} records</span></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th class="n">Rank</th><th>Title</th><th>Platform</th><th>Genre</th><th>Publisher</th><th class="n">Year</th><th class="n">Global</th><th></th></tr></thead><tbody>
      ${d.rows.map(r => `<tr><td class="n">${r.sales_rank}</td><td class="strong">${esc(r.title)}</td><td>${esc(r.platform)}</td><td>${esc(r.genre)}</td><td>${esc(r.publisher)}</td><td class="n">${r.year ?? '—'}</td><td class="n">${fM(r.global_sales)}</td>
        <td class="n act"><button class="btn sm" data-aedit="${r.id}">Edit</button> <button class="btn sm danger" data-adel="${r.id}">${icon('trash', 14)}Delete</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted center">No records match.</td></tr>'}
      </tbody></table></div>
      <div class="pager"><span>Page ${AD.page} of ${pages}</span><span class="pg"><button class="btn sm" data-apg="-1" ${AD.page <= 1 ? 'disabled' : ''}>Previous</button><button class="btn sm" data-apg="1" ${AD.page >= pages ? 'disabled' : ''}>Next</button></span></div></section></div>`;
  };
}
async function adminCall(method, url, body) {
  const r = await fetch('/api/admin/' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Something went wrong.'); return d;
}
function adminForm(row) {
  const r = row || { title: '', genre: '', platform: '', publisher: '', year: '', na: '', eu: '', jp: '', other: '' };
  const sel = (id, list, cur) => `<select id="${id}" required><option value="">Choose…</option>${list.map(v => `<option${v === cur ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
  const num = (id, l, v) => `<label class="af"><span>${l}</span><input id="${id}" type="number" min="0" max="1000" step="0.01" value="${v ?? ''}" placeholder="0.00"></label>`;
  return `<div class="layer" data-aclose><div class="sheet wide" role="dialog" aria-label="${row ? 'Edit game' : 'Add game'}">
    <button class="x" data-aclose aria-label="Close">×</button><h2>${row ? 'Edit game' : 'Add game'}</h2>
    <form id="aform" data-id="${row ? row.id : ''}"><label class="af full"><span>Title</span><input id="a_title" value="${esc(r.title === '—' ? '' : r.title)}" maxlength="200" required></label>
      <label class="af"><span>Platform</span>${sel('a_platform', OPTS.platforms, r.platform)}</label><label class="af"><span>Genre</span>${sel('a_genre', OPTS.genres, r.genre)}</label>
      <label class="af"><span>Publisher</span><input id="a_publisher" list="a_pubs" value="${esc(r.publisher == null ? '' : r.publisher)}" maxlength="100" placeholder="Optional"><datalist id="a_pubs">${OPTS.publishers.map(p => `<option value="${esc(p)}">`).join('')}</datalist></label>
      <label class="af"><span>Release year</span><input id="a_year" type="number" min="1970" max="2030" value="${r.year ?? ''}" placeholder="Optional"></label>
      ${num('a_na', 'North America (M)', r.na)}${num('a_eu', 'Europe (M)', r.eu)}${num('a_jp', 'Japan (M)', r.jp)}${num('a_other', 'Other (M)', r.other)}
      <p class="pm bad full" id="aerr" hidden></p>
      <div class="full arow"><button type="button" class="btn" data-aclose>Cancel</button><button class="btn primary">${row ? 'Save changes' : 'Add game'}</button></div></form></div></div>`;
}
function adminLayer(html) {
  let el = $('#admin-root'); if (!el) { el = document.createElement('div'); el.id = 'admin-root'; document.body.appendChild(el); }
  el.innerHTML = html || ''; document.body.classList.toggle('noscroll', !!html);
  const i = el.querySelector('#a_title'); if (i) i.focus();
}
document.addEventListener('click', async e => {
  const t = e.target;
  const ed = t.closest('[data-aedit]');
  if (ed) { adminLayer(adminForm(ed.dataset.aedit === 'new' ? null : AD.rows.find(r => String(r.id) === ed.dataset.aedit))); return; }
  if (t.closest('[data-aclose]') && (t.matches('.layer') || t.matches('.x') || t.matches('button'))) { adminLayer(''); return; }
  const del = t.closest('[data-adel]');
  if (del) {
    if (!del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = 'Click again to delete'; setTimeout(() => { if (del.isConnected) { del.classList.remove('sure'); del.innerHTML = icon('trash', 14) + 'Delete'; } }, 3000); return; }
    try { await adminCall('DELETE', 'releases/' + del.dataset.adel); AD.msg = { ok: true, text: 'Record deleted.' }; } catch (er) { AD.msg = { ok: false, text: er.message }; }
    OPTS = null; render(true); return;
  }
  const pg = t.closest('[data-apg]');
  if (pg) { AD.page = Math.max(1, AD.page + +pg.dataset.apg); AD.msg = null; render(true); return; }
});
document.addEventListener('submit', async e => {
  const form = e.target.closest('#aform'); if (!form) return;
  e.preventDefault();
  const v = id => form.querySelector('#' + id).value, id = form.dataset.id;
  const body = { title: v('a_title'), platform: v('a_platform'), genre: v('a_genre'), publisher: v('a_publisher'), year: v('a_year'), na: v('a_na'), eu: v('a_eu'), jp: v('a_jp'), other: v('a_other') };
  try { await adminCall(id ? 'PUT' : 'POST', id ? 'releases/' + id : 'releases', body); }
  catch (er) { const p = form.querySelector('#aerr'); p.textContent = er.message; p.hidden = false; return; }
  adminLayer(''); AD.msg = { ok: true, text: id ? 'Changes saved.' : 'Game added.' }; if (!id) AD.page = 1; OPTS = null; render(true);
});
document.addEventListener('input', e => {
  if (e.target.id !== 'aq') return;
  clearTimeout(timer); timer = setTimeout(() => { AD.q = e.target.value; AD.page = 1; AD.msg = null; render(true); }, 300);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#admin-root .layer')) adminLayer(''); });

const NAV = [['/', 'Overview', 'dash', overview], ['/games', 'Games Explorer', 'game', gamesPage], ['/genres', 'Genre Analysis', 'shapes', genres], ['/platforms', 'Platform Analysis', 'monitor', platforms],
  ['/publishers', 'Publisher Analytics', 'building', publishers], ['/regions', 'Regional Sales', 'globe', regions], ['/data', 'Data Explorer', 'table', dataPage], ['/about', 'About Dataset', 'info', about], ['/admin', 'Admin', 'lock', adminPage]];
const AUTHR = { '/login': ['Log in', loginPage], '/register': ['Create account', registerPage] };
function sidebarPill() {
  const ok = STATUS.records > 0;
  $('#pill').innerHTML = `<span class="pl"><i class="dot${ok ? ' on' : ''}"></i>${ok ? 'Dataset loaded' : 'No dataset'}</span><b>${ok ? f(STATUS.records, 0) + ' games' : 'Import required'}</b>`;
}
function setActive(path) {
  $('#nav').innerHTML = NAV.map(([h, l, ic]) => `<a href="${h}" data-link class="${h === path ? 'on' : ''}" title="${l}">${icon(ic)}<span>${l}</span></a>`).join('');
}
async function render(silent) {
  const my = ++tok;
  const path = location.pathname.replace(/\/$/, '') || '/';
  if (AUTHR[path]) {
    document.body.classList.add('auth'); document.title = `${AUTHR[path][0]} — GameScope`;
    if (!silent) { charts.forEach(c => c.destroy()); charts = []; AUTH.msg = null; try { const [me, cfg] = await Promise.all([api('auth/me'), api('auth/config')]); USER = me.user; AUTH.cfg = cfg; const er = new URLSearchParams(location.search).get('error'); if (er) { AUTH.msg = { ok: false, text: er }; history.replaceState(null, '', location.pathname); } } catch {} sidebarAcct(); if (my !== tok) return; }
    if (USER) { history.replaceState(null, '', '/'); return render(); }
    app.innerHTML = AUTHR[path][1](); const i = app.querySelector('input'); if (i && !silent) i.focus(); return;
  }
  document.body.classList.remove('auth');
  const route = NAV.find(x => x[0] === path) || NAV[0];
  setActive(route[0]); document.title = `${route[1]} — GameScope`;
  if (!silent) { charts.forEach(c => c.destroy()); charts = []; app.innerHTML = '<p class="muted">Loading…</p>'; }
  try {
    const [st, opts, me] = await Promise.all([api('status'), OPTS || api('filters'), api('auth/me')]);
    USER = me.user; sidebarAcct();
    if (my !== tok) return;
    STATUS = st; OPTS = opts; sidebarPill();
    if (!st.records && route[0] !== '/about') {
      charts.forEach(c => c.destroy()); charts = [];
      app.innerHTML = `<div class="page">${head(route[1], 'Explore global video game sales, market trends, platforms, and genres.')}<div class="card empty"><b>No data available</b><span>GameScope calculates every figure from the stored records. The dataset is empty.</span></div></div>`;
      return;
    }
    const draw = await route[3]();
    if (my !== tok) return;
    charts.forEach(c => c.destroy()); charts = [];
    draw();
  } catch (e) {
    if (my === tok) app.innerHTML = `<div class="page"><div class="card empty"><b>Could not load data</b><span>${esc(e.message)}</span></div></div>`;
  }
}

// ---------- events (delegated) ----------
let timer;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#layer-root .layer')) showProfile(false); });
document.addEventListener('submit', e => { const pf = e.target.closest('form[data-pf]'); if (pf) { e.preventDefault(); profileSubmit(pf); return; } const f2 = e.target.closest('form[data-auth]'); if (f2) { e.preventDefault(); authSubmit(f2); } });
document.addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('#logout') || t.closest('#logout2')) { e.stopPropagation(); await doLogout(); return; }
  if (t.closest('[data-profile]')) { PF.msg = PF.pmsg = null; showProfile(true); return; }
  if (t.closest('[data-close]') && (t.matches('.layer') || t.matches('.x'))) { showProfile(false); return; }
  const link = t.closest('a[data-link]');
  if (link) { e.preventDefault(); history.pushState(null, '', link.getAttribute('href')); render(); window.scrollTo(0, 0); return; }
  const chip = t.closest('[data-chip]');
  if (chip) { F[chip.dataset.chip] = chip.dataset.val; render(true); return; }
  const cmp = t.closest('[data-cmp]');
  if (cmp) { const v = cmp.dataset.cmp; CMP = CMP.includes(v) ? (CMP.length > 1 ? CMP.filter(x => x !== v) : CMP) : [...CMP, v].slice(-4); render(true); return; }
  const reg = t.closest('[data-region]');
  if (reg) { REGION = reg.dataset.region; render(true); return; }
  if (t.closest('[data-reset]')) { Object.keys(F).forEach(k => F[k] = ''); Object.assign(TS, { q: '', sort: 'rank', dir: 'asc', page: 1 }); PS.q = ''; PS.page = 1; render(true); return; }
  const pg = t.closest('[data-pg]');
  if (pg) { TS.page = Math.max(1, TS.page + +pg.dataset.pg); reloadTable(); return; }
  const ppg = t.closest('[data-ppg]');
  if (ppg) { PS.page += +ppg.dataset.ppg; window.drawPubs && window.drawPubs(); return; }
  const th = t.closest('th[data-sort]');
  if (th) { const k = th.dataset.sort; TS.dir = TS.sort === k && TS.dir === 'asc' ? 'desc' : 'asc'; TS.sort = k; TS.page = 1; reloadTable(); return; }
  if (t.closest('#tdir')) { TS.dir = TS.dir === 'asc' ? 'desc' : 'asc'; TS.page = 1; reloadTable(); return; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'tsort') { TS.sort = e.target.value; TS.page = 1; reloadTable(); return; }
});
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'tq') { clearTimeout(timer); timer = setTimeout(() => { TS.q = e.target.value; TS.page = 1; reloadTable(); }, 250); }
  else if (id === 'pq') { PS.q = e.target.value; PS.page = 1; window.drawPubs && window.drawPubs(); }
});
// custom filter dropdowns: only the list scrolls, never the page
const closeDD = () => document.querySelectorAll('.dd.open').forEach(d => { d.classList.remove('open'); d.querySelector('.ddp').hidden = true; });
document.addEventListener('click', e => {
  const dd = e.target.closest('.dd');
  if (!dd) { closeDD(); return; }
  const opt = e.target.closest('.ddo');
  if (opt) { F[dd.dataset.dd] = opt.dataset.v; TS.page = 1; closeDD(); render(true); return; }
  if (e.target.closest('.ddb')) {
    const was = dd.classList.contains('open'); closeDD();
    if (!was) { dd.classList.add('open'); dd.querySelector('.ddp').hidden = false; const i = dd.querySelector('.dds'); if (i) i.focus({ preventScroll: true });
      const on = dd.querySelector('.ddo.on'); if (on) dd.querySelector('.ddl').scrollTop = Math.max(0, on.offsetTop - 80); }
  }
});
document.addEventListener('input', e => {
  if (!e.target.classList.contains('dds')) return;
  const q = e.target.value.trim().toLowerCase();
  e.target.closest('.ddp').querySelectorAll('.ddo').forEach(o => { o.hidden = !!q && !o.textContent.toLowerCase().includes(q) && o.dataset.v !== ''; });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDD(); });
window.addEventListener('popstate', () => render());
$('#collapse').onclick = () => document.body.classList.toggle('collapsed');
render();
