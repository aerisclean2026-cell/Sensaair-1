/* The air quality page.
   Station readings come from a file that GitHub refreshes every hour (see tools/get-air.mjs).
   Until that is switched on, the page shows made-up sample stations and says so. */
{
const DATA = 'https://raw.githubusercontent.com/aerisclean2026-cell/Sensaair-1/air-data/air.json';
const START = 'Chennai';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const T = ['light-dark(#2c7a43,#6fcf8b)', 'light-dark(#587312,#bfe065)', 'light-dark(#806200,#f4cf45)', 'light-dark(#a85300,#f0a04f)', 'light-dark(#b92b22,#ff8a80)', 'light-dark(#7d1935,#ff92ae)'];
const C = ['#4fae6a', '#a9cc4e', '#f4cf45', '#f0953a', '#c9342a', '#7d1935'];
const scale = rows => rows.map(([name, from, to, text], i) => ({ i, name, from, to, text, color: C[i], tone: T[i], ink: i > 3 ? '#fff' : '#10202f' }));
const SCALES = {
  // National AQI, Central Pollution Control Board
  in: { label: 'India scale', levels: scale([['Good', 0, 50, 'Little or no health effect.'], ['Satisfactory', 51, 100, 'Slight breathing discomfort for sensitive people.'], ['Moderate', 101, 200, 'Breathing discomfort for people with lung or heart disease, children and older adults.'], ['Poor', 201, 300, 'Breathing discomfort for most people after a long time outside.'], ['Very poor', 301, 400, 'Risk of respiratory illness after a long time outside.'], ['Severe', 401, 500, 'Affects healthy people, and seriously affects people with existing disease.']]) },
  // US EPA, 2024 breakpoints
  us: { label: 'US scale', levels: scale([['Good', 0, 50, 'Little or no health risk.'], ['Moderate', 51, 100, 'May affect people who are unusually sensitive to air pollution.'], ['Sensitive groups', 101, 150, 'Unhealthy for people with lung or heart disease, children and older adults.'], ['Unhealthy', 151, 200, 'Some healthy people may feel effects. Sensitive groups may feel them more.'], ['Very unhealthy', 201, 300, 'The health risk is higher for everyone.'], ['Hazardous', 301, 500, 'Everyone is likely to be affected.']]) },
};
const levels = () => SCALES[SETTINGS.std].levels;
const level = v => levels().find(l => v <= l.to) || levels()[5];
const NAMES = { 'PM2.5': 'Fine dust', PM10: 'Dust', NO2: 'Nitrogen dioxide', SO2: 'Sulphur dioxide', CO: 'Carbon monoxide', O3: 'Ozone', NH3: 'Ammonia' };
const SHOW = { NO2: 'NO₂', SO2: 'SO₂', O3: 'O₃', NH3: 'NH₃' };
const mean = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);

/* The public file gives each pollutant as an index on India's scale.
   For PM2.5 and PM10 that index is turned back into µg/m³ with CPCB's table,
   and from there into the US scale. Above index 400 CPCB sets no upper amount, so the result is "at least". */
const IN = { 'PM2.5': [0, 30, 60, 90, 120, 250], PM10: [0, 50, 100, 250, 350, 430] }, IN_AQI = [0, 50, 100, 200, 300, 400];
const US = { 'PM2.5': [0, 9, 35.4, 55.4, 125.4, 225.4, 325.4], PM10: [0, 54, 154, 254, 354, 424, 604] }, US_AQI = [0, 50, 100, 150, 200, 300, 500];
const line = (v, from, to) => { const i = Math.max(1, from.findIndex(x => v <= x)) || from.length - 1, n = v > from.at(-1) ? from.length - 1 : i; return Math.min(to.at(-1), to[n - 1] + (v - from[n - 1]) / (from[n] - from[n - 1]) * (to[n] - to[n - 1])); };
const amount = (k, v) => line(v, IN_AQI, IN[k]);
const usIndex = (k, ug) => Math.round(line(ug, US[k], US_AQI));

/* CPCB's rule: the AQI is the highest pollutant index, and a station needs
   at least three pollutants, one of them PM2.5 or PM10. */
const score = p => {
  const all = Object.entries(p), dust = Object.keys(IN).filter(k => k in p);
  if (all.length < 3 || !dust.length) return null;
  const ug = Object.fromEntries(dust.map(k => [k, amount(k, p[k])]));
  return { ug, over: dust.some(k => p[k] > 400), aqi: { in: Math.max(...all.map(x => x[1])), us: Math.max(...dust.map(k => usIndex(k, ug[k]))) } };
};
const val = s => s.aqi[SETTINGS.std];

const SAMPLE = [['Chennai', 'Tamil Nadu', 13.08, 80.24, 88], ['Bengaluru', 'Karnataka', 12.97, 77.59, 74], ['Coimbatore', 'Tamil Nadu', 11.01, 76.96, 58], ['Hyderabad', 'Telangana', 17.40, 78.47, 112], ['Kochi', 'Kerala', 9.97, 76.29, 49], ['Mumbai', 'Maharashtra', 19.09, 72.88, 141], ['Pune', 'Maharashtra', 18.52, 73.86, 126], ['Ahmedabad', 'Gujarat', 23.03, 72.57, 158], ['Kolkata', 'West Bengal', 22.56, 88.36, 187], ['Jaipur', 'Rajasthan', 26.91, 75.79, 174], ['Lucknow', 'Uttar Pradesh', 26.85, 80.95, 236], ['Delhi', 'Delhi', 28.63, 77.21, 322]];
const sample = () => SAMPLE.flatMap(([city, state, lat, lon, base], c) => [[0, 0], [.045, -.05], [-.05, -.035], [.06, .012], [-.085, .004]].map(([a, b], i) => {
  const v = Math.round(base * (1 + [0, .16, -.12, .07, -.11][i]));
  return { name: `Sample station ${i + 1}`, city, state, lat: lat + a, lon: lon + (city === 'Mumbai' ? Math.abs(b) / 3 : b), time: null,
    p: { 'PM2.5': v, PM10: Math.round(v * .82), NO2: 18 + (c * 7 + i * 5) % 40, SO2: 6 + (c * 3 + i) % 14, CO: 20 + (c * 5 + i * 3) % 30, O3: 15 + (c * 11 + i * 4) % 35 } };
}));

let stations = [], cities = new Map(), city = '', pick = null, live = false, map = null, pins = [];

const setup = list => {
  stations = list.map(s => ({ ...s, ...score(s.p) })).filter(s => s.aqi);
  cities = new Map();
  stations.forEach(s => { if (!cities.has(s.city)) cities.set(s.city, []); cities.get(s.city).push(s); });
  $('cities').innerHTML = [...cities.keys()].sort().map(c => `<option value="${esc(c)}">`).join('');
};
const middle = list => [list.reduce((a, s) => a + s.lon, 0) / list.length, list.reduce((a, s) => a + s.lat, 0) / list.length];

function show() {
  const list = cities.get(city), one = pick, from = one ? [one] : list, us = SETTINGS.std === 'us', p = {}, ug = {};
  for (const k of Object.keys(NAMES)) { const v = from.filter(s => k in s.p); if (!v.length) continue; p[k] = mean(v.map(s => s.p[k])); if (k in IN) ug[k] = v.reduce((a, s) => a + s.ug[k], 0) / v.length; }
  const aqi = mean(from.map(val)), l = level(aqi), over = from.some(s => s.over);
  const index = k => us && k in ug ? usIndex(k, ug[k]) : p[k];
  const main = Object.keys(us ? ug : p).sort((a, b) => index(b) - index(a))[0];
  $('title').textContent = `${city}, ${list[0].state}, India`;
  $('wx-title').textContent = `Weather in ${city}`;
  $('where').textContent = one ? one.name : list.length === 1 ? list[0].name : `Average of ${list.length} stations`;
  $('all').hidden = !one || list.length < 2;
  $('aqi').textContent = aqi + (us && over ? '+' : ''); $('std-name').textContent = `AQI, ${SCALES[SETTINGS.std].label}`;
  $('cat').textContent = l.name; $('cat').style.cssText = `background:${l.color};color:${l.ink}`;
  $('card').style.setProperty('--lv', l.color); $('card').style.setProperty('--tone', l.tone);
  $('dust').innerHTML = Object.keys(ug).map(k => `<div><dt>${k}</dt><dd>${p[k] > 400 ? 'over ' : ''}${Math.round(ug[k])} <small>µg/m³</small></dd></div>`).join('');
  $('main-p').textContent = `Main pollutant: ${SHOW[main] || main}`;
  const t = Math.max(...from.map(s => s.time ? +new Date(s.time) : 0));
  $('time').textContent = !live ? 'Made-up sample, not a real reading' : `Updated ${new Date(t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} (India time)${Date.now() - t > 5 * 36e5 ? '. This reading is old.' : ''}`;
  $('live').hidden = !live;
  const ls = levels();
  $('scale').innerHTML = ls.map(x => `<li${x === l ? ' aria-current="true"' : ''}><b>${x.name}</b><i style="background:${x.color}"></i><span>${x.from}–${x.to}</span></li>`).join('') + `<li id="mark" aria-hidden="true" style="left:${(l.i + Math.min(1, (aqi - l.from) / (l.to - l.from))) / 6 * 100}%"></li>`;
  $('buddy').innerHTML = buddy(l, aqi);
  $('advice').textContent = l.text;
  $('do').innerHTML = DO.map(([name, icon, says]) => `<li><svg viewBox="0 0 48 48" aria-hidden="true">${icon}</svg><h3>${name}</h3><p>${says[l.i]}</p></li>`).join('');
  $('p-note').textContent = us ? 'On the US scale only PM2.5 and PM10 can be worked out from the public file. The other gases stay on India’s scale.' : 'The large number is each pollutant’s index on India’s AQI scale of 0 to 500.';
  $('pollutants').innerHTML = Object.keys(p).sort((a, b) => index(b) - index(a)).map(k => { const v = index(k), x = us && !(k in ug) ? SCALES.in.levels.find(q => v <= q.to) : level(v); return `<li><h3>${esc(SHOW[k] || k)}</h3><span>${NAMES[k]}</span><strong>${v}</strong><i><u style="width:${Math.min(100, Math.max(2, v / 5))}%;background:${x.color}"></u></i><p>${k in ug ? `${p[k] > 400 ? 'Over' : 'About'} ${Math.round(ug[k])} µg/m³` : x.name}</p></li>`; }).join('');
  $('stations').innerHTML = [...list].sort((a, b) => val(b) - val(a)).map(s => `<li><button data-i="${stations.indexOf(s)}" aria-pressed="${s === one}"><span>${esc(s.name)}</span>${chip(val(s))}</button></li>`).join('');
  pins.forEach(m => paint(m));
  $('fav').setAttribute('aria-pressed', SETTINGS.read('city') === city);
}
const chip = v => `<b class="chip" style="background:${level(v).color};color:${level(v).ink}">${v}</b>`;
const paint = m => { const e = m.getElement(), s = m.station, l = level(val(s)); e.textContent = val(s); e.style.background = l.color; e.style.color = l.ink; e.classList.toggle('on', s === pick); e.setAttribute('aria-label', `${s.name}, ${s.city}, AQI ${val(s)}, ${l.name}`); };

// A Sensaari monitor whose face follows the air: happy when it is clean, unhappy when it is not.
const buddy = (l, v) => `<path d="M40 214h140" stroke="#10202f" stroke-opacity=".18" stroke-width="14" stroke-linecap="round"/>
<rect x="36" y="18" width="148" height="190" rx="30" fill="#fff"/><path d="M184 48v130a30 30 0 0 1-30 30H70z" fill="#d5dde4"/><rect x="50" y="32" width="120" height="118" rx="18" fill="#10263a"/>
<g stroke="${l.color}" stroke-width="7" stroke-linecap="round" fill="none">${l.i < 2 ? '<path d="M78 66q7-10 14 0M128 66q7-10 14 0"/>' : l.i < 4 ? '<path d="M85 60v8M135 60v8"/>' : '<path d="M77 58l14 8-14 8M143 58l-14 8 14 8"/>'}<path d="${['M88 88q22 20 44 0', 'M90 90q20 13 40 0', 'M92 94h36', 'M92 98q18-10 36 0', 'M90 101q20-16 40 0', 'M88 103q22-20 44 0'][l.i]}"/></g>
<text x="110" y="138" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">${v}</text><g fill="#8496a6"><circle cx="86" cy="172" r="4"/><circle cx="102" cy="172" r="4"/><circle cx="118" cy="172" r="4"/><circle cx="134" cy="172" r="4"/></g>`;
const S = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const DO = [
  ['Outdoor exercise', `<g ${S}><circle cx="29" cy="9" r="4"/><path d="M14 20l9-4 7 4-5 10 7 5v9M25 30l-6 6-9 1M30 20l4 5 6-1"/></g>`, ['Fine for everyone.', 'Fine for most people.', 'Sensitive people should take breaks.', 'Keep it short and easy.', 'Exercise indoors.', 'Avoid it.']],
  ['Windows', `<g ${S}><rect x="9" y="7" width="30" height="34" rx="2"/><path d="M24 7v34M9 24h30"/></g>`, ['Open them for fresh air.', 'Open them for fresh air.', 'Open them when traffic is low.', 'Keep them closed near busy roads.', 'Keep them closed.', 'Keep them closed.']],
  ['Mask outside', `<g ${S}><path d="M12 18q12-7 24 0v11q-12 12-24 0zM12 20c-7-2-8 7 0 8M36 20c7-2 8 7 0 8M18 24h12M19 29h10"/></g>`, ['Not needed.', 'Not needed for most people.', 'Helps sensitive people.', 'Wear a close-fitting N95 mask.', 'Wear a close-fitting N95 mask.', 'Wear an N95 mask if you must go out.']],
  ['Children and older adults', `<g ${S}><circle cx="17" cy="12" r="5"/><circle cx="34" cy="20" r="4"/><path d="M7 41V30a10 10 0 0 1 20 0v11M28 41v-7a6 6 0 0 1 12 0v7"/></g>`, ['Outdoor play is fine.', 'Watch for coughing.', 'Limit long outdoor play.', 'Stay indoors more.', 'Stay indoors.', 'Stay indoors.']],
];

function rank() {
  const all = [...cities].map(([name, list]) => ({ name, state: list[0].state, n: list.length, aqi: mean(list.map(val)) })).sort((a, b) => b.aqi - a.aqi);
  const rows = a => a.map(c => `<li><button data-city="${esc(c.name)}"><span>${esc(c.name)}<small>${esc(c.state)}</small></span>${chip(c.aqi)}</button></li>`).join('');
  const n = Math.min(6, Math.floor(all.length / 2));
  $('worst').innerHTML = rows(all.slice(0, n)); $('best').innerHTML = rows(all.slice(-n).reverse());
}

function go(name, station = null, move = true) {
  const changed = name !== city;
  city = name; pick = station; $('city').value = name; $('said').textContent = '';
  show();
  if (move && map) { const list = cities.get(city); map.easeTo({ center: station ? [station.lon, station.lat] : middle(list), zoom: station ? 12 : 10.4, duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 700 }); }
  if (changed) weather();
}
addEventListener('settings', e => { if (!city) return; if (e.detail === 'std') { show(); rank(); } if (e.detail === 'unit') sky(); if (e.detail === 'theme') map?.setStyle(tiles()); });

// Weather
const SKY = [[/thunder/, 'Thunderstorms'], [/sleet/, 'Sleet'], [/snow/, 'Snow'], [/heavyrain/, 'Heavy rain'], [/lightrain/, 'Light rain'], [/rain/, 'Rain'], [/fog/, 'Fog'], [/partlycloudy/, 'Partly cloudy'], [/cloudy/, 'Cloudy'], [/fair/, 'Mostly clear'], [/clear/, 'Clear']];
const says = c => (SKY.find(([r]) => r.test(c || '')) || [0, ''])[1];
const icon = c => {
  const sun = /_night/.test(c) ? '<path d="M25 9a13 13 0 1 0 14 18A11 11 0 0 1 25 9z" fill="#e0a63a"/>' : '<circle cx="24" cy="20" r="11" fill="#ffb52e"/>';
  const cloud = '<path d="M16 41a8 8 0 0 1 1-16 11 11 0 0 1 21-1 8.500 8.500 0 0 1 2 17z" fill="light-dark(#8fb3d1,#dce8f2)"/>';
  return `<svg viewBox="0 0 56 56" aria-hidden="true">${/clear/.test(c) ? sun.replace('cy="20" r="11"', 'cy="27" r="14"') : /fair|partly|showers/.test(c) ? sun + cloud : cloud}${/rain|sleet|thunder/.test(c) ? '<path d="M20 45l-2 6M29 45l-2 6M38 45l-2 6" stroke="light-dark(#1f7fc4,#8fd0ff)" stroke-width="3" stroke-linecap="round"/>' : ''}</svg>`;
};
const deg = c => Math.round(SETTINGS.unit === 'F' ? c * 9 / 5 + 32 : c);
const code = x => (x.data.next_1_hours || x.data.next_6_hours || x.data.next_12_hours)?.summary.symbol_code || '';
const local = (t, o) => new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...o });
let sheet = null;
function sky() {
  if (!sheet) return;
  const at = Math.max(0, sheet.findLastIndex(x => new Date(x.time) <= Date.now())), a = sheet[at], d = a.data.instant.details, uv = d.ultraviolet_index_clear_sky;
  document.querySelectorAll('.unit').forEach(e => { e.textContent = '°' + SETTINGS.unit; });
  const facts = [['Humidity', `${Math.round(d.relative_humidity)}%`], ['Wind', `${Math.round(d.wind_speed * 3.6)} km/h`], ...(uv == null ? [] : [['UV, clear sky', uv.toFixed(1)]])];
  document.querySelectorAll('.wxnow').forEach(e => { e.innerHTML = `${icon(code(a))}<div><b>${deg(d.air_temperature)}<small>°${SETTINGS.unit}</small></b><p>${says(code(a))}</p></div>`; });
  document.querySelectorAll('.wxfacts').forEach(e => { e.innerHTML = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(''); });
  $('hours').innerHTML = sheet.slice(at + 1, at + 13).map(x => `<li><span>${local(x.time, { hour: 'numeric' })}</span>${icon(code(x))}<b>${deg(x.data.instant.details.air_temperature)}°</b></li>`).join('');
  const days = new Map();
  sheet.slice(at).forEach(x => { const k = local(x.time, { dateStyle: 'short' }); if (!days.has(k)) days.set(k, []); days.get(k).push(x); });
  $('days').innerHTML = [...days.values()].slice(0, 7).map((v, i) => { const t = v.map(x => x.data.instant.details.air_temperature), noon = v.reduce((m, x) => Math.abs(+local(x.time, { hour: 'numeric', hourCycle: 'h23' }) - 12) < Math.abs(+local(m.time, { hour: 'numeric', hourCycle: 'h23' }) - 12) ? x : m), c = code(noon); return `<li><b>${i ? local(v[0].time, { weekday: 'long' }) : 'Today'}</b>${icon(c)}<span>${says(c)}</span><strong>${deg(Math.max(...t))}° <small>${deg(Math.min(...t))}°</small></strong></li>`; }).join('');
}
async function weather() {
  const me = city, [lon, lat] = middle(cities.get(me)), say = t => document.querySelectorAll('.wx-msg').forEach(e => { e.textContent = t; });
  document.querySelectorAll('.wx').forEach(e => { e.hidden = true; }); say('Loading the weather…'); sheet = null;
  try {
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`);
    if (!r.ok) throw 0;
    const all = (await r.json()).properties.timeseries;
    if (me !== city) return;
    sheet = all; sky(); say('');
    document.querySelectorAll('.wx').forEach(e => { e.hidden = false; });
  } catch { if (me === city) { sheet = null; say('The weather could not be loaded. Try again later.'); } }
}

const tiles = () => `https://tiles.openfreemap.org/styles/${SETTINGS.dark() ? 'dark' : 'positron'}`;
function draw() {
  try {
    map = new maplibregl.Map({ container: 'map', style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#dfe6ec' } }] }, center: middle(cities.get(city)), zoom: 10.4, cooperativeGestures: true, attributionControl: false });
  } catch { $('map').innerHTML = '<p>The map cannot be shown in this browser. The stations are listed below.</p>'; return; }
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.addControl(new maplibregl.AttributionControl({ compact: false }), 'top-left');
  map.setStyle(tiles());
  pins = stations.map(s => {
    const b = document.createElement('button');
    b.className = 'pin'; b.title = `${s.name}, ${s.city}`;
    b.onclick = e => { e.stopPropagation(); go(s.city, s, false); };
    const m = new maplibregl.Marker({ element: b }).setLngLat([s.lon, s.lat]).addTo(map); m.station = s; paint(m);
    return m;
  });
}

const find = q => { q = q.trim().toLowerCase(); const all = [...cities.keys()]; return q && (all.find(c => c.toLowerCase() === q) || all.find(c => c.toLowerCase().startsWith(q)) || all.find(c => c.toLowerCase().includes(q))); };
const search = () => { const c = find($('city').value); $('said').textContent = c ? '' : 'No station found for that city. Try a larger city nearby.'; if (c) go(c); };
$('search').onsubmit = e => { e.preventDefault(); search(); };
$('city').onfocus = e => e.target.select();
$('city').oninput = e => { if (cities.has(e.target.value)) search(); };
$('all').onclick = () => go(city);
$('stations').onclick = e => { const b = e.target.closest('button'); if (b) go(city, stations[b.dataset.i]); };
$('places').onclick = e => { const b = e.target.closest('[data-city]'); if (b) { go(b.dataset.city); scrollTo(0, 0); } };
const tabs = [...document.querySelectorAll('[role=tab]')];
const open = t => tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = x !== t; });
tabs.forEach((t, i) => { t.onclick = () => open(t); t.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { open(tabs[1 - i]); tabs[1 - i].focus(); } }; });
$('more').onclick = () => { open(tabs[1]); tabs[1].focus(); };
$('fav').onclick = () => { const on = SETTINGS.read('city') === city; SETTINGS.save('city', on ? '' : city); $('fav').setAttribute('aria-pressed', !on); $('said').textContent = on ? `${city} is no longer your first city.` : `This page will open with ${city} in this browser.`; };
$('share').onclick = async () => {
  const url = `${location.origin === 'null' ? '' : location.origin}${location.pathname}?city=${encodeURIComponent(city)}`;
  try { if (navigator.share) await navigator.share({ title: `Air quality in ${city}`, url }); else { await navigator.clipboard.writeText(url); $('said').textContent = 'Link copied.'; } }
  catch (e) { if (e.name !== 'AbortError') $('said').textContent = `Copy this link: ${url}`; }
};
const big = on => { $('stage').classList.toggle('tall', on); $('full').textContent = on ? 'Smaller map' : 'Larger map'; map?.resize(); };
$('full').onclick = () => big(!$('stage').classList.contains('tall'));
// The Products menu links to #map and #card on this page.
const jump = () => { const id = location.hash.slice(1); if (id === 'map') { big(true); $('stage').scrollIntoView(); } if (id === 'card') { big(false); open(tabs[0]); $('tab-aqi').scrollIntoView(); } if (id === 'places') $(id).scrollIntoView(); };
addEventListener('hashchange', jump);
$('menu').addEventListener('click', e => { if (e.target.closest('a')?.hash === location.hash) jump(); });
$('near').onclick = () => {
  if (!navigator.geolocation) { $('said').textContent = 'This browser cannot share your location.'; return; }
  $('said').textContent = 'Finding the nearest station…';
  navigator.geolocation.getCurrentPosition(({ coords: { latitude: a, longitude: o } }) => {
    const far = s => { const r = Math.PI / 180, x = (s.lon - o) * r * Math.cos((s.lat + a) / 2 * r), y = (s.lat - a) * r; return Math.hypot(x, y) * 6371; };
    const s = stations.reduce((m, x) => far(x) < far(m) ? x : m);
    go(s.city, s); $('said').textContent = `The nearest station is ${Math.round(far(s))} km away.`;
  }, () => { $('said').textContent = 'Your location was not shared. Search for your city instead.'; }, { timeout: 15000 });
};

(async () => {
  try {
    const r = await fetch(DATA);
    if (r.ok) { setup((await r.json()).stations); if (!stations.length) throw 0; live = true; }
    else if (r.status === 404) setup(sample());   // the hourly update has not been switched on yet
    else throw 0;
  } catch { $('trouble').hidden = false; $('content').hidden = true; return; }
  $('sample').hidden = live;
  $('source').hidden = !live;
  const asked = new URLSearchParams(location.search).get('city') || '', first = find(asked) || find(SETTINGS.read('city') || '') || find(START) || [...cities.keys()][0];
  go(first, null, false); rank(); draw(); jump(); if (asked && !find(asked)) $('said').textContent = 'No station found for that city. Try a larger city nearby.';
})();
}
