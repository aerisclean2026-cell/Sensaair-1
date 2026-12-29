/* Runs on GitHub every hour, not in the website.
   Reads CPCB station data from data.gov.in and writes one small file for js/air.js. */
import { writeFileSync } from 'node:fs';
const key = (process.env.DATA_GOV_KEY || '').trim(), out = process.argv[2];
const api = process.env.AIR_API || 'https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69';
const stop = why => { console.error(why); process.exit(1); };
if (!key) stop('There is no DATA_GOV_KEY. Add it in Settings > Secrets and variables > Actions.');

const page = async offset => {
  for (let go = 1; ; go++) {
    try {
      const r = await fetch(`${api}?api-key=${encodeURIComponent(key)}&format=json&limit=1000&offset=${offset}`, { signal: AbortSignal.timeout(45000) });
      if (r.status === 401 || r.status === 403) stop(`data.gov.in refused the key (${r.status}). Check DATA_GOV_KEY.`);
      if (!r.ok) throw new Error(`data.gov.in answered ${r.status}`);
      return await r.json();
    } catch (e) {
      if (go === 4) stop(`Could not read data.gov.in: ${e.message}`);
      await new Promise(ok => setTimeout(ok, go * 5000));
    }
  }
};

const rows = [];
for (let i = 0; i < 20; i++) {
  const got = await page(rows.length), list = got.records || [];
  rows.push(...list);
  if (!list.length || rows.length >= +got.total) break;
}

const tidy = s => String(s).replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
const names = { OZONE: 'O3' }, known = ['PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3', 'NH3'], stations = new Map();
for (const r of rows) {
  const id = names[r.pollutant_id] || r.pollutant_id, raw = r.pollutant_avg ?? r.avg_value, v = Number(raw);
  const lat = Number(r.latitude), lon = Number(r.longitude);
  const t = /^(\d\d)-(\d\d)-(\d{4}) (\d\d:\d\d:\d\d)$/.exec(r.last_update || '');
  if (!known.includes(id) || raw === '' || raw == null || !(v >= 0 && v <= 500) || !(lat > 5 && lat < 38 && lon > 67 && lon < 98) || !t) continue;
  const at = `${r.city}|${r.station}`;
  if (!stations.has(at)) stations.set(at, { name: String(r.station), city: tidy(r.city), state: tidy(r.state), lat, lon, time: `${t[3]}-${t[2]}-${t[1]}T${t[4]}+05:30`, p: {} });
  stations.get(at).p[id] = Math.round(v);
}
// Better to keep the last good file than to replace it with a broken one.
if (stations.size < 50) stop(`Only ${stations.size} usable stations in ${rows.length} rows, so nothing was saved.`);
writeFileSync(out, JSON.stringify({ saved: new Date().toISOString(), stations: [...stations.values()] }));
console.log(`Saved ${stations.size} stations.`);
