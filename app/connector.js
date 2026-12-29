/* The connection part. The screens (app.js) only ever call these functions:
 *
 *   scan()                          -> list of products found nearby
 *   connect(id, onStep)             -> { id, name, kind, serial, battery, every, oldest, channels }
 *   readNow(id)                     -> { time, values: { channelKey: number } }
 *   readLog(id, from, to, onPart, signal) -> [ { time, values } ]   (times in ms)
 *   disconnect(id)
 *
 * To support a real product, write another object with the same five functions
 * (Bluetooth, Wi-Fi or USB inside) and assign it to window.connector.
 * This file is the SIMULATED one: every number it returns is made up.
 */
{
const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const ch = (key, name, unit, digits, base, swing, noise, peak) => ({ key, name, unit, digits, base, swing, noise, peak });
const temp = (b, s) => ch('temp', 'Temperature', '°C', 1, b, s, 1.2, 15);
const hum = (b, s) => ch('hum', 'Humidity', '%', 0, b, s, 6, 4);

const products = [
  { id: 'air', kind: 'air', name: 'Room air monitor', serial: 'DEMO-A1024', signal: 'Strong signal', battery: 86, every: 10, seed: 11,
    channels: [ch('pm25', 'PM2.5', 'µg/m³', 0, 38, 14, 16, 21), ch('pm10', 'PM10', 'µg/m³', 0, 71, 22, 24, 21), ch('co2', 'CO₂', 'ppm', 0, 760, 210, 120, 20), temp(24.5, 2.2), hum(52, 7)] },
  { id: 'logger', kind: 'logger', name: 'Temperature logger', serial: 'DEMO-T0377', signal: 'Strong signal', battery: 64, every: 5, seed: 23,
    channels: [temp(5.1, 0.7), hum(68, 5)] },
  { id: 'co2', kind: 'co2', name: 'CO₂ meter', serial: 'DEMO-C0512', signal: 'Good signal', battery: 41, every: 10, seed: 37,
    channels: [ch('co2', 'CO₂', 'ppm', 0, 820, 260, 140, 14), temp(23.4, 1.8), hum(48, 6)] },
  { id: 'outdoor', kind: 'outdoor', name: 'Outdoor station', serial: 'DEMO-S0098', signal: 'Weak signal', battery: 92, every: 15, seed: 53, flaky: true,
    channels: [ch('pm25', 'PM2.5', 'µg/m³', 0, 64, 26, 30, 7), ch('pm10', 'PM10', 'µg/m³', 0, 118, 40, 44, 7), temp(19, 6.5), hum(58, 16)] },
];

const wait = (ms, signal) => new Promise((ok, no) => {
  const t = setTimeout(ok, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('Stopped', 'AbortError')); }, { once: true });
});
const rand = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const smooth = (x, seed) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (rand(i + seed) * (1 - u) + rand(i + 1 + seed) * u) * 2 - 1; };
const find = id => { const p = products.find(p => p.id === id); if (!p) throw new Error('This product was not found.'); return p; };

const sample = (p, t) => {
  const d = new Date(t), hour = d.getHours() + d.getMinutes() / 60, values = {};
  p.channels.forEach((c, i) => {
    // PM2.5 and PM10 share a seed so that they rise and fall together.
    const s = p.seed * 1000 + (c.key === 'pm10' ? 0 : i * 97);
    const v = c.base + c.swing * Math.cos((hour - c.peak) / 24 * 2 * Math.PI)
      + c.noise * (0.6 * smooth(t / (9 * HOUR), s) + 0.3 * smooth(t / HOUR, s + 5) + 0.1 * smooth(t / (4 * MIN), s + 9));
    values[c.key] = +Math.max(0, v).toFixed(c.digits);
  });
  return { time: t, values };
};
// One stretch with no records, as when a product is switched off.
const off = (p, t) => { const days = (Date.now() - t) / DAY; return days > 3.2 && days < 3.7 && p.id !== 'logger'; };
const oldest = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 59); return d.getTime(); };

window.connector = {
  simulated: true,
  async scan() { await wait(700); return products.map(({ id, kind, name, serial, signal, channels }) => ({ id, kind, name, serial, signal, measures: channels.map(c => c.name) })); },
  async connect(id, onStep) {
    const p = find(id);
    onStep('Finding the product'); await wait(600);
    onStep('Connecting'); await wait(800);
    if (p.flaky) { p.flaky = false; throw new Error('The product did not answer. Move closer and try again.'); }
    onStep('Reading its details'); await wait(500);
    const { kind, name, serial, battery, every, channels } = p;
    return { id, kind, name, serial, battery, every, channels, oldest: oldest() };
  },
  async readNow(id) { return sample(find(id), Date.now()); },
  async readLog(id, from, to, onPart, signal) {
    const p = find(id), step = p.every * MIN, rows = [];
    for (let t = Math.ceil(Math.max(from, oldest()) / step) * step; t <= Math.min(to, Date.now()); t += step) if (!off(p, t)) rows.push(sample(p, t));
    for (let i = 1; i <= 8; i++) { await wait(90, signal); onPart(i / 8); }
    return rows;
  },
  async disconnect() { await wait(100); },
};
}
