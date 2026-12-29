/* The Live air page.
   Station readings come from a file that GitHub refreshes every hour (see tools/get-air.mjs).
   Until that is switched on, the page shows made-up sample stations and says so. */
{
const DATA = 'https://raw.githubusercontent.com/aerisclean2026-cell/Sensaair-1/air-data/air.json';
const START = 'Chennai';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// India's National AQI scale, from CPCB.
const LEVELS = [
  { name: 'Good', from: 0, to: 50, color: '#4fae6a', ink: '#10202f', text: 'Little or no health effect.', act: 'Fine for everyone to be outside.' },
  { name: 'Satisfactory', from: 51, to: 100, color: '#a9cc4e', ink: '#10202f', text: 'Slight breathing discomfort for sensitive people.', act: 'Most people can be outside as usual.' },
  { name: 'Moderate', from: 101, to: 200, color: '#f4cf45', ink: '#10202f', text: 'Breathing discomfort for people with lung disease, asthma or heart disease, and for children and older adults.', act: 'People in these groups should take breaks from long outdoor exercise.' },
  { name: 'Poor', from: 201, to: 300, color: '#f0953a', ink: '#10202f', text: 'Breathing discomfort for most people after a long time outside.', act: 'Cut down long or hard outdoor exercise.' },
  { name: 'Very poor', from: 301, to: 400, color: '#c9342a', ink: '#fff', text: 'Risk of respiratory illness after a long time outside.', act: 'Stay indoors where you can, and keep windows closed.' },
  { name: 'Severe', from: 401, to: 500, color: '#7d1935', ink: '#fff', text: 'Affects healthy people, and seriously affects people with existing disease.', act: 'Avoid outdoor activity.' },
];
const level = v => LEVELS.find(l => v <= l.to) || LEVELS[5];
const NAMES = { 'PM2.5': 'Fine dust', PM10: 'Dust', NO2: 'Nitrogen dioxide', SO2: 'Sulphur dioxide', CO: 'Carbon monoxide', O3: 'Ozone', NH3: 'Ammonia' };
const SHOW = { NO2: 'NO₂', SO2: 'SO₂', O3: 'O₃', NH3: 'NH₃' };
const mean = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);

/* CPCB's rule: the AQI is the highest pollutant index, and a station needs
   at least three pollutants, one of them PM2.5 or PM10. */
const score = p => {
  const all = Object.entries(p);
  if (all.length < 3 || !('PM2.5' in p || 'PM10' in p)) return null;
  const [main, aqi] = all.sort((a, b) => b[1] - a[1])[0];
  return { aqi, main };
};

const SAMPLE = [['Chennai', 'Tamil Nadu', 13.08, 80.24, 88], ['Bengaluru', 'Karnataka', 12.97, 77.59, 74], ['Coimbatore', 'Tamil Nadu', 11.01, 76.96, 58], ['Hyderabad', 'Telangana', 17.40, 78.47, 112], ['Kochi', 'Kerala', 9.97, 76.29, 49], ['Mumbai', 'Maharashtra', 19.09, 72.88, 141], ['Pune', 'Maharashtra', 18.52, 73.86, 126], ['Ahmedabad', 'Gujarat', 23.03, 72.57, 158], ['Kolkata', 'West Bengal', 22.56, 88.36, 187], ['Jaipur', 'Rajasthan', 26.91, 75.79, 174], ['Lucknow', 'Uttar Pradesh', 26.85, 80.95, 236], ['Delhi', 'Delhi', 28.63, 77.21, 322]];
const sample = () => SAMPLE.flatMap(([city, state, lat, lon, base], c) => [[0, 0], [.045, -.05], [-.05, -.035], [.06, .012], [-.085, .004]].map(([a, b], i) => {
  const v = Math.round(base * (1 + [0, .16, -.12, .07, -.11][i]));
  return { name: `Sample station ${i + 1}`, city, state, lat: lat + a, lon: lon + (city === 'Mumbai' ? Math.abs(b) / 3 : b), time: null,
    p: { 'PM2.5': v, PM10: Math.round(v * .82), NO2: 18 + (c * 7 + i * 5) % 40, SO2: 6 + (c * 3 + i) % 14, CO: 20 + (c * 5 + i * 3) % 30, O3: 15 + (c * 11 + i * 4) % 35 } };
}));

let stations = [], cities = new Map(), city = '', pick = null, live = false, map = null, pins = [];

const setup = list => {
  stations = list.map(s => ({ ...s, ...score(s.p) })).filter(s => s.aqi != null);
  cities = new Map();
  stations.forEach(s => { if (!cities.has(s.city)) cities.set(s.city, []); cities.get(s.city).push(s); });
  $('cities').innerHTML = [...cities.keys()].sort().map(c => `<option value="${esc(c)}">`).join('');
};
const middle = list => [list.reduce((a, s) => a + s.lon, 0) / list.length, list.reduce((a, s) => a + s.lat, 0) / list.length];

function show() {
  const list = cities.get(city), one = pick, p = {};
  if (one) Object.assign(p, one.p);
  else for (const k of Object.keys(NAMES)) { const v = list.filter(s => k in s.p).map(s => s.p[k]); if (v.length) p[k] = mean(v); }
  const aqi = one ? one.aqi : mean(list.map(s => s.aqi)), l = level(aqi);
  const main = Object.entries(p).sort((a, b) => b[1] - a[1])[0][0];
  $('title').textContent = `Air quality in ${city}`;
  $('state').textContent = `${list[0].state}, India`;
  $('where').textContent = `AQI, ${one ? one.name : list.length === 1 ? list[0].name : `average of ${list.length} stations`}`;
  $('all').hidden = !one || list.length < 2;
  $('aqi').textContent = aqi;
  $('cat').textContent = l.name;
  $('panel').style.cssText = `background:${l.color};color:${l.ink}`;
  $('main-p').textContent = `Highest pollutant: ${SHOW[main] || main}`;
  const times = (one ? [one] : list).map(s => s.time && +new Date(s.time)).filter(Boolean), t = Math.max(...times);
  $('time').textContent = !live ? 'Made-up sample, not a real reading' : `Updated ${new Date(t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} (India time)${Date.now() - t > 5 * 36e5 ? '. This reading is old.' : ''}`;
  $('scale').innerHTML = LEVELS.map(x => `<li${x === l ? ' aria-current="true"' : ''}><i style="background:${x.color}"></i><b>${x.name}</b><span>${x.from}–${x.to}</span></li>`).join('');
  $('advice').textContent = l.text; $('act').textContent = l.act;
  $('pollutants').innerHTML = Object.entries(p).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><div><b>${esc(SHOW[k] || k)}</b><span>${NAMES[k]}</span><strong>${v}</strong></div><i><u style="width:${Math.min(100, v / 5)}%;background:${level(v).color}"></u></i></li>`).join('');
  $('stations').innerHTML = [...list].sort((a, b) => b.aqi - a.aqi).map(s => `<li><button data-i="${stations.indexOf(s)}" aria-pressed="${s === one}"><span>${esc(s.name)}</span>${chip(s.aqi)}</button></li>`).join('');
  pins.forEach(m => m.getElement().classList.toggle('on', m.station === one));
}
const chip = v => `<b class="chip" style="background:${level(v).color};color:${level(v).ink}">${v}</b>`;

function rank() {
  const all = [...cities].map(([name, list]) => ({ name, state: list[0].state, n: list.length, aqi: mean(list.map(s => s.aqi)) })).sort((a, b) => b.aqi - a.aqi);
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

// Weather
const SKY = [[/thunder/, 'Thunderstorms'], [/sleet/, 'Sleet'], [/snow/, 'Snow'], [/heavyrain/, 'Heavy rain'], [/lightrain/, 'Light rain'], [/rain/, 'Rain'], [/fog/, 'Fog'], [/partlycloudy/, 'Partly cloudy'], [/cloudy/, 'Cloudy'], [/fair/, 'Mostly clear'], [/clear/, 'Clear']];
const sky = c => (SKY.find(([r]) => r.test(c || '')) || [0, ''])[1];
const icon = c => {
  const night = /_night/.test(c), sun = night ? '<path d="M25 9a13 13 0 1 0 14 18A11 11 0 0 1 25 9z" fill="#ffe2a8"/>' : '<circle cx="24" cy="20" r="11" fill="#ffc34d"/>';
  const cloud = '<path d="M16 41a8 8 0 0 1 1-16 11 11 0 0 1 21-1 8.500 8.500 0 0 1 2 17z" fill="#fff"/>';
  return `<svg viewBox="0 0 56 56" aria-hidden="true">${/clear/.test(c) ? sun.replace('cy="20" r="11"', 'cy="27" r="14"') : /fair|partly|showers/.test(c) ? sun + cloud : cloud}${/rain|sleet|thunder/.test(c) ? '<path d="M20 45l-2 6M29 45l-2 6M38 45l-2 6" stroke="#8fd0ff" stroke-width="3" stroke-linecap="round"/>' : ''}</svg>`;
};
async function weather() {
  const me = city, [lon, lat] = middle(cities.get(me));
  $('wx').hidden = true; $('wx-msg').textContent = 'Loading the weather…';
  try {
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`);
    if (!r.ok) throw 0;
    const all = (await r.json()).properties.timeseries;
    if (me !== city) return;
    const at = Math.max(0, all.findLastIndex(x => new Date(x.time) <= Date.now())), a = all[at], d = a.data.instant.details;
    const code = x => (x.data.next_1_hours || x.data.next_6_hours)?.summary.symbol_code || '';
    $('temp').textContent = Math.round(d.air_temperature); $('sky').textContent = sky(code(a)); $('wx-icon').innerHTML = icon(code(a));
    $('hum').textContent = `${Math.round(d.relative_humidity)}%`; $('wind').textContent = `${Math.round(d.wind_speed * 3.6)} km/h`;
    $('hours').innerHTML = [3, 6, 9, 12].map(h => all[at + h]).filter(Boolean).map(x => `<li><span>${new Date(x.time).toLocaleTimeString('en-IN', { hour: 'numeric', timeZone: 'Asia/Kolkata' })}</span>${icon(code(x))}<b>${Math.round(x.data.instant.details.air_temperature)}°</b></li>`).join('');
    $('wx').hidden = false; $('wx-msg').textContent = '';
  } catch { if (me === city) $('wx-msg').textContent = 'The weather could not be loaded. Try again later.'; }
}

function draw() {
  try {
    map = new maplibregl.Map({ container: 'map', style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#dfe6ec' } }] }, center: middle(cities.get(city)), zoom: 10.4, cooperativeGestures: true, attributionControl: false });
  } catch { $('map').innerHTML = '<p>The map cannot be shown in this browser. The stations are listed below.</p>'; return; }
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.addControl(new maplibregl.AttributionControl({ compact: false }), 'top-left');
  map.setStyle('https://tiles.openfreemap.org/styles/positron');
  pins = stations.map(s => {
    const b = document.createElement('button'), l = level(s.aqi);
    b.className = 'pin'; b.textContent = s.aqi; b.style.background = l.color; b.style.color = l.ink;
    b.title = `${s.name}, ${s.city}`;
    b.onclick = e => { e.stopPropagation(); go(s.city, s, false); };
    const m = new maplibregl.Marker({ element: b }).setLngLat([s.lon, s.lat]).addTo(map); m.station = s;
    b.setAttribute('aria-label', `${s.name}, ${s.city}, AQI ${s.aqi}, ${l.name}`);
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
$('ranking').onclick = e => { const b = e.target.closest('button'); if (b) { go(b.dataset.city); scrollTo(0, 0); } };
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
  } catch { $('title').textContent = 'Live air quality'; $('trouble').hidden = false; $('content').hidden = true; return; }
  $('sample').hidden = live;
  $('source').hidden = !live;
  const first = find(START) || [...cities.keys()][0];
  go(first, null, false); rank(); draw();
})();
}
