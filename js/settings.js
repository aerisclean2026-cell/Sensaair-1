/* The settings in the top bar: AQI standard, temperature unit and lights. Remembered in this browser. */
{
const read = k => { try { return localStorage.getItem('sensaari-' + k); } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem('sensaari-' + k, v); } catch {} };
const root = document.documentElement, system = matchMedia('(prefers-color-scheme:dark)');
const set = window.SETTINGS = { std: read('std') === 'us' ? 'us' : 'in', unit: read('unit') === 'F' ? 'F' : 'C', read, save, dark: () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches };
const theme = read('theme');
if (theme === 'dark' || theme === 'light') root.dataset.theme = theme;

document.addEventListener('DOMContentLoaded', () => {
  const lights = document.getElementById('lights'), frame = document.querySelector('.live iframe');
  const show = () => {
    lights.setAttribute('aria-pressed', set.dark());
    try { if (root.dataset.theme) frame.contentDocument.documentElement.dataset.theme = root.dataset.theme; } catch {}
  };
  for (const k of ['std', 'unit']) {
    const e = document.getElementById(k); e.value = set[k];
    e.addEventListener('change', () => { set[k] = e.value; save(k, e.value); dispatchEvent(new CustomEvent('settings', { detail: k })); });
  }
  lights.addEventListener('click', () => { root.dataset.theme = set.dark() ? 'light' : 'dark'; save('theme', root.dataset.theme); show(); dispatchEvent(new CustomEvent('settings', { detail: 'theme' })); });
  frame?.addEventListener('load', show);
  system.addEventListener('change', show);
  show();
});
}
