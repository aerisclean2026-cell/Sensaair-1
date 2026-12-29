/* The screens. Everything about talking to a product is in connector.js. */
{
const $ = id => document.getElementById(id), DAY = 864e5;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pad = n => String(n).padStart(2, '0');
const day = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const stamp = t => { const d = new Date(t); return `${day(t)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const zone = t => { const m = -new Date(t).getTimezoneOffset(), a = Math.abs(m); return `UTC${m < 0 ? '-' : '+'}${pad(Math.floor(a / 60))}:${pad(a % 60)}`; };
const nice = (t, o) => new Date(t).toLocaleString([], o);
const RANGES = [['1', 'Today'], ['7', '7 days'], ['30', '30 days'], ['custom', 'Choose dates']];

let dev = null, rows = [], span = [0, 0], range = '7', metric = '', timer, job, points = [], at = -1, connecting = false, ready = false, screen;

const art = {
  air: `<rect x="62" y="28" width="96" height="116" rx="16" fill="#fff"/><path d="M158 44v84a16 16 0 0 1-16 16H86z" fill="#d5dde4"/><rect x="72" y="38" width="76" height="66" rx="8" fill="#10263a"/><path d="M80 88l12-14 12 8 14-22 12 14 10-6" fill="none" stroke="#ff8559" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><g fill="#8496a6"><circle cx="92" cy="120" r="3"/><circle cx="104" cy="120" r="3"/><circle cx="116" cy="120" r="3"/><circle cx="128" cy="120" r="3"/></g>`,
  logger: `<path d="M110 118c0 34 52 6 52 34" fill="none" stroke="#32485b" stroke-width="5"/><rect x="157" y="136" width="10" height="28" rx="5" fill="#8496a6"/><rect x="78" y="20" width="64" height="106" rx="14" fill="#fff"/><path d="M142 40v72a14 14 0 0 1-14 14H92z" fill="#d5dde4"/><rect x="87" y="32" width="46" height="34" rx="5" fill="#b9d3c9"/><path d="M96 56V42M104 56V46M112 56V40M120 56V48" stroke="#10263a" stroke-width="4"/><circle cx="110" cy="92" r="11" fill="#c93a14"/>`,
  co2: `<rect x="44" y="46" width="132" height="84" rx="20" fill="#fff"/><path d="M176 66v44a20 20 0 0 1-20 20H78z" fill="#d5dde4"/><circle cx="92" cy="88" r="28" fill="#10263a"/><path d="M73 98a21 21 0 1 1 38 0" fill="none" stroke="#62b0ee" stroke-width="6" stroke-linecap="round"/><path d="M92 90l11-12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><g fill="#8496a6"><rect x="136" y="72" width="24" height="5" rx="2"/><rect x="136" y="84" width="24" height="5" rx="2"/><rect x="136" y="96" width="24" height="5" rx="2"/></g><path d="M66 130h16l-4 9H62zM138 130h16l4 9h-16z" fill="#8496a6"/>`,
  outdoor: `<rect x="105" y="100" width="10" height="70" fill="#6d8091"/><path d="M62 44q48-32 96 0z" fill="#fff"/><g fill="#fff"><rect x="66" y="50" width="88" height="13" rx="6"/><rect x="66" y="68" width="88" height="13" rx="6"/><rect x="66" y="86" width="88" height="13" rx="6"/></g><g fill="#c3ced8"><path d="M96 63h52a6 6 0 0 0 6-6H102zM96 81h52a6 6 0 0 0 6-6H102zM96 99h52a6 6 0 0 0 6-6H102z"/></g><circle cx="80" cy="38" r="4" fill="#c93a14"/>`,
};
const tint = { air: '#8fc3e8', logger: '#f0b59c', co2: '#e9cf8a', outdoor: '#a9bfd0' };
const picture = k => `<svg viewBox="0 0 220 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-200" width="620" height="170" fill="${tint[k] || '#a9bfd0'}"/><ellipse cx="116" cy="148" rx="72" ry="9" fill="#10263a" opacity=".16"/>${art[k] || art.air}</svg>`;

const show = name => {
  screen = name;
  $('hList').hidden = $('list').hidden = name !== 'list';
  $('hDev').hidden = $('dev').hidden = name !== 'dev';
  scrollTo(0, 0);
};

async function list() {
  show('list');
  $('found').textContent = 'Looking for products nearby…';
  try {
    const found = await connector.scan();
    $('found').textContent = `${found.length} products found nearby. Tap one to connect.`;
    $('list').innerHTML = found.map(p => `<button class="prod" data-id="${esc(p.id)}">${picture(p.kind)}<div><b>${esc(p.name)}</b><span>${esc(p.measures.join(', '))}</span><span>${esc(p.serial)} · ${esc(p.signal)}</span><em role="status">${dev?.id === p.id ? 'Connected' : 'Connect'}</em></div></button>`).join('');
  } catch (e) { $('found').textContent = `Could not look for products. ${e.message}`; }
}

async function connect(id) {
  if (connecting) return;
  if (dev?.id === id) return open();
  connecting = true;
  const card = [...document.querySelectorAll('.prod')].find(c => c.dataset.id === id), line = card?.querySelector('em');
  document.querySelectorAll('.prod').forEach(c => { c.disabled = true; c.classList.toggle('dimmed', c !== card); });
  try {
    if (dev) { await connector.disconnect(dev.id); dev = null; }
    dev = await connector.connect(id, s => { if (line) line.textContent = s + '…'; });
    open();
  } catch (e) {
    if (line) line.textContent = e.message;
  }
  document.querySelectorAll('.prod').forEach(c => {
    c.disabled = false; c.classList.remove('dimmed');
    if (c !== card || dev) c.querySelector('em').textContent = dev?.id === c.dataset.id ? 'Connected' : 'Connect';
  });
  connecting = false;
}

function open() {
  show('dev');
  $('dName').textContent = dev.name;
  $('dInfo').textContent = `Connected · ${dev.serial} · Battery ${dev.battery}% · Saves a record every ${dev.every} minutes`;
  if (!dev.channels.some(c => c.key === metric)) metric = dev.channels[0].key;
  $('metric').innerHTML = dev.channels.map(c => `<option value="${esc(c.key)}">${esc(c.name)}</option>`).join('');
  $('metric').value = metric;
  $('from').min = $('to').min = day(dev.oldest); $('from').max = $('to').max = day(Date.now());
  if (!$('from').value) { $('from').value = day(Date.now() - 2 * DAY); $('to').value = day(Date.now()); }
  $('msg').textContent = '';
  tick(); clearInterval(timer); timer = setInterval(tick, 3000);
  load();
}

async function tick() {
  const d = dev; if (!d) return;
  try {
    const r = await connector.readNow(d.id);
    if (dev === d) $('now').innerHTML = d.channels.map(c => `<div><dt>${esc(c.name)}</dt><dd>${r.values[c.key].toFixed(c.digits)} <small>${esc(c.unit)}</small></dd></div>`).join('');
  } catch (e) { $('dInfo').textContent = `Lost the live readings. ${e.message}`; }
}

function dates() {
  const now = Date.now();
  if (range !== 'custom') { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (+range - 1)); return [d.getTime(), now]; }
  const a = $('from').value, b = $('to').value;
  if (!a || !b) throw new Error('Choose both dates.');
  if (a > b) throw new Error('The “From” date must be before the “To” date.');
  const end = new Date(b + 'T00:00'); end.setDate(end.getDate() + 1);
  return [new Date(a + 'T00:00').getTime(), Math.min(end.getTime() - 1, now)];
}

async function load() {
  job?.abort(); const me = job = new AbortController(), d = dev;
  $('ranges').innerHTML = RANGES.map(([k, n]) => `<button data-r="${k}" aria-pressed="${k === range}">${n}</button>`).join('');
  document.querySelectorAll('.custom').forEach(e => { e.hidden = range !== 'custom'; });
  ready = false; $('save').disabled = $('copy').disabled = true; $('work').classList.add('busy'); $('msg').textContent = '';
  try {
    const s = dates();
    $('fInfo').textContent = 'Reading the log from the product…';
    const got = await connector.readLog(d.id, s[0], s[1], f => { if (job === me) $('fInfo').textContent = `Reading the log from the product… ${Math.round(f * 100)}%`; }, me.signal);
    if (job !== me || dev !== d) return;
    rows = got; span = s; ready = rows.length > 0;
    $('fName').textContent = fileName();
    $('fInfo').textContent = ready ? `${rows.length.toLocaleString()} records, ${dev.channels.length} measurements. Opens in Excel or Google Sheets.` : 'No records on these dates.';
    $('save').disabled = $('copy').disabled = !ready;
    $('work').classList.remove('busy');
    draw(); table();
  } catch (e) {
    if (job !== me || e.name === 'AbortError') return;
    $('fName').textContent = 'No file yet'; $('fInfo').textContent = e.message;
  }
}

const chan = () => dev.channels.find(c => c.key === metric);
const fileName = () => `${connector.simulated ? 'SAMPLE_' : ''}${dev.serial}_${day(span[0])}_to_${day(span[1])}.csv`;
const cell = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
const csv = () => [['Time', 'Time zone', 'Product', ...dev.channels.map(c => `${c.name} (${c.unit})`)],
  ...rows.map(r => [stamp(r.time), zone(r.time), dev.serial, ...dev.channels.map(c => r.values[c.key].toFixed(c.digits))])].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';

function table() {
  $('table').innerHTML = `<thead><tr><th class="name">Time</th>${dev.channels.map(c => `<th>${esc(c.name)} (${esc(c.unit)})</th>`).join('')}</tr></thead><tbody>${rows.slice(-20).reverse().map(r => `<tr><td class="name">${stamp(r.time)}</td>${dev.channels.map(c => `<td>${r.values[c.key].toFixed(c.digits)}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

let geo;
function draw() {
  const svg = $('chart'), W = svg.clientWidth, H = 250; at = -1; $('tip').hidden = true;
  if (!dev || !W) return;
  const c = chan(), v = rows.map(r => r.values[c.key]);
  if (!v.length) { svg.innerHTML = `<text x="0" y="40">No records on these dates.</text>`; $('sum').innerHTML = ''; points = []; return; }
  let lo = Infinity, hi = -Infinity, total = 0; for (const x of v) { lo = Math.min(lo, x); hi = Math.max(hi, x); total += x; }
  $('sum').innerHTML = [['Lowest', lo], ['Average', total / v.length], ['Highest', hi]].map(([n, x]) => `<span>${n} <b>${x.toFixed(c.digits)}</b> ${esc(c.unit)}</span>`).join('');
  svg.setAttribute('aria-label', `${c.name} over time. Lowest ${lo}, highest ${hi} ${c.unit}. Use left and right arrow keys to read values.`);
  const raw = (hi - lo || 1) / 4, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map(k => k * mag).find(k => k >= raw);
  const y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st || 1, L = 46, R = W - 10, T = 26, B = H - 28;
  const [a, b] = span, X = t => L + (t - a) / (b - a || 1) * (R - L), Y = n => B - (n - y0) / (y1 - y0 || 1) * (B - T);
  // Average nearby records so the line stays readable; an empty slot breaks the line.
  const size = Math.max(dev.every * 6e4, (b - a) / ((R - L) / 3)), slots = [];
  rows.forEach((r, i) => { const k = Math.floor((r.time - a) / size); (slots[k] ||= { s: 0, n: 0, t: 0 }); slots[k].s += v[i]; slots[k].n++; slots[k].t += r.time; });
  points = []; let path = '', last = -1e18;
  slots.forEach(s => { const p = { t: s.t / s.n, v: s.s / s.n }; p.x = X(p.t); p.y = Y(p.v); path += `${p.t - last > size * 3.5 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; last = p.t; points.push(p); });
  let grid = '';
  for (let n = y0; n <= y1 + st / 9; n += st) grid += `<line x1="${L}" x2="${R}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(n) + 4}" text-anchor="end">${+n.toFixed(2)}</text>`;
  const max = Math.max(2, Math.floor((R - L) / 58)), hrs = [1, 2, 3, 6, 12, 24, 48, 72, 120, 240, 480].find(h => (b - a) / (h * 36e5) <= max) || 480;
  const d = new Date(a); d.setHours(0, 0, 0, 0);
  for (; d <= b; hrs < 24 ? d.setHours(d.getHours() + hrs) : d.setDate(d.getDate() + hrs / 24)) {
    const x = X(+d); if (x < L - 1 || x > R - 22) continue;
    const short = hrs < 24 && b - a < DAY * 1.1;
    if (!short && d.getHours()) continue;
    grid += `<text x="${x}" y="${H - 6}" ${x < L + 20 ? '' : 'text-anchor="middle"'}>${esc(nice(+d, short ? { hour: 'numeric' } : { day: 'numeric', month: 'short' }))}</text>`;
  }
  svg.innerHTML = `<text x="0" y="14">${esc(c.name)}, ${esc(c.unit)}</text>${grid}<path d="${path}" fill="none" stroke="var(--plot)" stroke-width="2" stroke-linejoin="round"/><g id="cross" visibility="hidden"><line y1="${T}" y2="${B}" stroke="var(--dim)"/><circle r="5" fill="var(--plot)" stroke="var(--bg)" stroke-width="2"/></g>`;
  geo = { W, c, avg: size > dev.every * 6e4 };
}
function point(i) {
  if (!points.length) return;
  at = Math.max(0, Math.min(points.length - 1, i)); const p = points[at], g = $('cross'), tip = $('tip');
  g.setAttribute('visibility', 'visible'); g.setAttribute('transform', `translate(${p.x} 0)`); g.lastChild.setAttribute('cy', p.y);
  const b = document.createElement('b'); b.textContent = `${p.v.toFixed(geo.c.digits)} ${geo.c.unit}`;
  tip.replaceChildren(b, (geo.avg ? 'Around ' : '') + nice(p.t, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }));
  tip.hidden = false; tip.style.left = Math.max(0, Math.min(geo.W - tip.offsetWidth, p.x - tip.offsetWidth / 2)) + 'px';
}
const hide = () => { $('tip').hidden = true; $('cross')?.setAttribute('visibility', 'hidden'); };

async function save() {
  const name = fileName(), text = '\ufeff' + csv();
  try {
    if (window.claude?.use) {
      const downloads = await claude.use('downloads');
      if (!downloads) { $('msg').textContent = 'Downloads are not available here. Use Copy, then paste into Excel or Google Sheets.'; return; }
      await downloads.save({ filename: name, data: new Blob([text], { type: 'text/csv' }) });
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
    }
    $('msg').textContent = `Downloaded ${name}`;
  } catch (e) { $('msg').textContent = 'The file was not saved. Try again, or use Copy.'; }
}

$('list').onclick = e => { const c = e.target.closest('.prod'); if (c) connect(c.dataset.id); };
$('back').onclick = () => { clearInterval(timer); list(); };
$('bye').onclick = async () => { clearInterval(timer); job?.abort(); const id = dev.id; dev = null; await connector.disconnect(id); list(); };
$('ranges').onclick = e => { const r = e.target.closest('button')?.dataset.r; if (r) { range = r; load(); $('ranges').querySelector(`[data-r="${r}"]`).focus(); } };
$('from').onchange = $('to').onchange = load;
$('metric').onchange = e => { metric = e.target.value; if (ready) draw(); };
$('save').onclick = save;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(csv().replace(/,/g, '\t')); $('msg').textContent = `Copied ${rows.length.toLocaleString()} records. Paste them into a spreadsheet.`; } catch { $('msg').textContent = 'Copying was blocked by the browser.'; } };
$('chart').onpointermove = $('chart').onpointerdown = e => {
  const x = e.clientX - $('chart').getBoundingClientRect().left; let best = 0;
  points.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(points[best].x - x)) best = i; }); point(best);
};
$('chart').onpointerleave = $('chart').onblur = hide;
$('chart').onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); point(at < 0 ? points.length - 1 : at + s); } };
const ro = new ResizeObserver(() => { if (ready) draw(); }); ro.observe($('chart'));

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ id: screen === 'dev' ? dev?.id : null, range, metric, from: $('from').value, to: $('to').value }));
const start = async s => {
  if (s?.range) { range = s.range; metric = s.metric || ''; $('from').value = s.from || ''; $('to').value = s.to || ''; }
  await list(); if (s?.id) connect(s.id);
};
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
