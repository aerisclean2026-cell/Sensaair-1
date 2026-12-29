/* Fills the pages from content.js. You should not need to change this file. */
{
const S = window.SITE, all = q => document.querySelectorAll(q), one = q => document.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const art = {
  air: `<rect x="62" y="28" width="96" height="116" rx="16" fill="#fff"/><path d="M158 44v84a16 16 0 0 1-16 16H86z" fill="#d5dde4"/><rect x="72" y="38" width="76" height="66" rx="8" fill="#10263a"/><path d="M80 88l12-14 12 8 14-22 12 14 10-6" fill="none" stroke="#ff8559" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><g fill="#8496a6"><circle cx="92" cy="120" r="3"/><circle cx="104" cy="120" r="3"/><circle cx="116" cy="120" r="3"/><circle cx="128" cy="120" r="3"/></g>`,
  logger: `<path d="M110 118c0 34 52 6 52 34" fill="none" stroke="#32485b" stroke-width="5"/><rect x="157" y="136" width="10" height="28" rx="5" fill="#8496a6"/><rect x="78" y="20" width="64" height="106" rx="14" fill="#fff"/><path d="M142 40v72a14 14 0 0 1-14 14H92z" fill="#d5dde4"/><rect x="87" y="32" width="46" height="34" rx="5" fill="#b9d3c9"/><path d="M96 56V42M104 56V46M112 56V40M120 56V48" stroke="#10263a" stroke-width="4"/><circle cx="110" cy="92" r="11" fill="#c93a14"/>`,
  co2: `<rect x="44" y="46" width="132" height="84" rx="20" fill="#fff"/><path d="M176 66v44a20 20 0 0 1-20 20H78z" fill="#d5dde4"/><circle cx="92" cy="88" r="28" fill="#10263a"/><path d="M73 98a21 21 0 1 1 38 0" fill="none" stroke="#62b0ee" stroke-width="6" stroke-linecap="round"/><path d="M92 90l11-12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><g fill="#8496a6"><rect x="136" y="72" width="24" height="5" rx="2"/><rect x="136" y="84" width="24" height="5" rx="2"/><rect x="136" y="96" width="24" height="5" rx="2"/></g><path d="M66 130h16l-4 9H62zM138 130h16l4 9h-16z" fill="#8496a6"/>`,
  outdoor: `<rect x="105" y="100" width="10" height="70" fill="#6d8091"/><path d="M62 44q48-32 96 0z" fill="#fff"/><g fill="#fff"><rect x="66" y="50" width="88" height="13" rx="6"/><rect x="66" y="68" width="88" height="13" rx="6"/><rect x="66" y="86" width="88" height="13" rx="6"/></g><g fill="#c3ced8"><path d="M96 63h52a6 6 0 0 0 6-6H102zM96 81h52a6 6 0 0 0 6-6H102zM96 99h52a6 6 0 0 0 6-6H102z"/></g><circle cx="80" cy="38" r="4" fill="#c93a14"/>`,
};
const tint = { air: '#8fc3e8', logger: '#f0b59c', co2: '#e9cf8a', outdoor: '#a9bfd0' };
const picture = p => p.photo
  ? `<img class="pic" src="images/${esc(encodeURIComponent(p.photo))}" alt="${esc(p.name)}">`
  : `<svg class="pic" viewBox="0 0 220 170" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Drawing of a ${esc(p.name)}"><rect x="-200" width="620" height="170" fill="${tint[p.drawing] || tint.outdoor}"/><ellipse cx="116" cy="148" rx="72" ry="9" fill="#10263a" opacity=".16"/>${art[p.drawing] || art.air}</svg>`;
const tag = p => p.sample ? '<span class="tag">Sample product</span>' : '';
const toAdd = '<span class="add">To add</span>';

const groups = [...new Set(S.products.map(p => p.group || 'Products'))].map(name => ({ name, items: S.products.filter(p => (p.group || 'Products') === name) }));

// The Products menu in the top bar
const shop = one('#shop'), menu = one('#menu');
const draw = d => `<svg viewBox="0 0 300 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${d}</svg>`;
const pin = (x, y, v, c) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" opacity=".55"/><circle cx="${x}" cy="${y}" r="13.500" fill="${c}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${c === '#c9342a' ? '#fff' : '#10202f'}">${v}</text>`;
const wave = 'M0 22c8-6 12 8 20-2s12-20 22-12 12 16 22 8 12-20 22-14 14 14 24 6';
const pics = {
  map: `<svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="300" height="420" fill="#dbe6ee"/><path d="M212 0c-20 60 40 90 20 150s-50 80-20 140 30 80 20 130h68V0z" fill="#8fc3e8"/><path d="M20 250q50-30 90 0t70 40-60 60-100-20-30-60z" fill="#c4dcc0"/><g fill="none" stroke="#fff" stroke-width="7"><path d="M-10 150q90 30 230 0M60-10q10 180-20 440M-10 300q120-50 240-10M150-10q-20 150 10 260t-10 180M-10 60q90 10 220-20"/></g><g fill="none" stroke="#fff" stroke-width="3"><path d="M0 100l210 10M0 200l220 20M100 0v420M0 360l220-30"/></g>${pin(196, 62, 72, '#a9cc4e')}${pin(150, 196, 118, '#f4cf45')}${pin(52, 214, 96, '#a9cc4e')}${pin(108, 254, 164, '#f4cf45')}${pin(188, 250, 231, '#f0953a')}${pin(34, 290, 45, '#4fae6a')}${pin(158, 310, 322, '#c9342a')}<g><rect x="20" y="26" width="142" height="124" rx="14" fill="#10202f" opacity=".14"/><rect x="16" y="20" width="142" height="124" rx="14" fill="#fff"/><text x="32" y="46" font-size="13" font-weight="600" fill="#506171">AQI</text><text x="31" y="92" font-size="46" font-weight="700" fill="#587312">72</text><rect x="32" y="106" width="92" height="24" rx="6" fill="#a9cc4e"/><text x="78" y="122.500" text-anchor="middle" font-size="13" font-weight="700" fill="#10202f">Satisfactory</text></g></svg>`,
  app: draw(`<rect width="300" height="240" fill="#f0b59c"/><path d="M0 176h300v64H0z" fill="#b9683f"/><circle cx="238" cy="52" r="26" fill="#fff3dc"/><g transform="rotate(-9 150 110)"><rect x="104" y="16" width="96" height="190" rx="15" fill="#10202f"/><rect x="110" y="22" width="84" height="178" rx="10" fill="#fff"/><path d="M120 22h64a10 10 0 0 1 10 10v46h-84V32a10 10 0 0 1 10-10z" fill="#0b4a7f"/><text x="119" y="64" font-size="27" font-weight="700" fill="#fff">38</text><g transform="translate(119 92) scale(.6 1)"><path d="${wave}" fill="none" stroke="#0b5c9e" stroke-width="4"/></g><rect x="119" y="132" width="66" height="20" rx="5" fill="#c93a14"/></g>`),
  dash: draw(`<rect width="300" height="240" fill="#8fc3e8"/><path d="M0 170h300v70H0z" fill="#5e94bb"/><rect x="50" y="26" width="200" height="132" rx="10" fill="#10202f"/><rect x="57" y="33" width="186" height="118" rx="4" fill="#fff"/><path d="M57 33h186v16H57z" fill="#0b4a7f"/><rect x="66" y="57" width="74" height="42" rx="5" fill="#a9cc4e"/><text x="74" y="88" font-size="28" font-weight="700" fill="#10202f">88</text><rect x="148" y="57" width="40" height="42" rx="5" fill="#f3ece4"/><rect x="194" y="57" width="40" height="42" rx="5" fill="#f3ece4"/><g transform="translate(68 112) scale(1.450 1.100)"><path d="${wave}" fill="none" stroke="#c93a14" stroke-width="3"/></g><path d="M24 158h252l-14 16H38z" fill="#d5dde4"/>`),
  tv: draw(`<rect width="300" height="240" fill="#f3dcc6"/><path d="M0 186h300v54H0z" fill="#94492a"/><rect x="32" y="22" width="236" height="140" rx="8" fill="#10202f"/><rect x="39" y="29" width="222" height="126" rx="3" fill="#0b4a7f"/><circle cx="222" cy="58" r="15" fill="#ffb52e"/><path d="M39 155v-28h22v-14h20v20h18v-30h16v36h30v-22h22v14h26v-26h18v18h28v-10h22v42z" fill="#3f7fb0"/><text x="56" y="92" font-size="52" font-weight="700" fill="#fff">54</text><path d="M120 162h60l10 26h-80z" fill="#32485b"/>`),
  api: draw(`<rect width="300" height="240" fill="#1d6a9c"/><g fill="none" stroke="#8fc3e8" stroke-width="4"><path d="M150 92L62 48M150 92l88-44M150 92L58 142M150 92l92 50"/></g><g fill="#fff"><circle cx="58" cy="46" r="21"/><circle cx="242" cy="46" r="21"/><circle cx="54" cy="144" r="21"/><circle cx="246" cy="144" r="21"/></g><g fill="#c93a14"><path d="M48 52l7-9 6 5 8-10v14z"/><rect x="233" y="36" width="18" height="6" rx="2"/><rect x="233" y="46" width="18" height="6" rx="2"/><circle cx="54" cy="144" r="8"/><path d="M237 150v-12h18v12z"/></g><rect x="102" y="50" width="96" height="84" rx="16" fill="#10202f"/><path d="M136 72c-12 0-4 18-14 20 10 2 2 20 14 20M164 72c12 0 4 18 14 20-10 2-2 20-14 20" fill="none" stroke="#ff8559" stroke-width="6" stroke-linecap="round"/>`),
  widget: draw(`<rect width="300" height="240" fill="#e9cf8a"/><rect x="36" y="28" width="228" height="180" rx="12" fill="#fff"/><path d="M48 28h204a12 12 0 0 1 12 12v12H36V40a12 12 0 0 1 12-12z" fill="#10202f"/><g fill="#d9dfe4"><rect x="52" y="68" width="82" height="9" rx="4"/><rect x="52" y="86" width="66" height="9" rx="4"/><rect x="52" y="104" width="76" height="9" rx="4"/></g><rect x="150" y="64" width="98" height="82" rx="10" fill="#0b4a7f"/><path d="M168 118a31 31 0 0 1 62 0" fill="none" stroke="#5e94bb" stroke-width="9" stroke-linecap="round"/><path d="M168 118a31 31 0 0 1 24-30" fill="none" stroke="#a9cc4e" stroke-width="9" stroke-linecap="round"/><text x="199" y="125" text-anchor="middle" font-size="21" font-weight="700" fill="#fff">61</text>`),
  monitor: draw(`<rect width="300" height="240" fill="#b9d3c9"/><path d="M0 178h300v62H0z" fill="#7d5a45"/><ellipse cx="152" cy="190" rx="82" ry="9" fill="#10202f" opacity=".25"/><rect x="90" y="18" width="120" height="172" rx="22" fill="#fff"/><path d="M210 50v118a22 22 0 0 1-22 22h-68z" fill="#d5dde4"/><rect x="102" y="30" width="96" height="84" rx="12" fill="#10263a"/><g fill="none" stroke="#a9cc4e" stroke-width="6" stroke-linecap="round"><path d="M122 62q6-9 12 0M166 62q6-9 12 0M132 82q18 16 36 0"/></g>`),
};
const arrow = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// A card without an address is something that is not ready yet.
const tile = (pic, name, text, href) => `<${href ? `a href="${href}"` : 'div'} class="tile">${pics[pic]}${href ? '' : '<em>Coming soon</em>'}<span><b>${name}${href ? arrow : ''}</b><small>${text}</small></span></${href ? 'a' : 'div'}>`;
menu.innerHTML = `<div class="shop"><section class="tall"><h2>Air quality map</h2>${tile('map', 'Air quality map', 'See the AQI at stations across India and tap one for details.', 'index.html#map')}</section>
  <section><h2>Sensaari products</h2><div class="tiles">${
  tile('app', 'Data app', 'Connect to a product and download its log.', 'app.html')}${
  tile('dash', 'City dashboard', 'AQI, pollutants and weather for one city.', 'index.html#card')}${
  tile('tv', 'TV app', 'Your air readings on a big screen.')}${
  tile('api', 'API', 'Send readings to your own software.')}${
  tile('widget', 'Widgets', 'Show the AQI on your own website.')}${
  tile('monitor', 'Air monitors', 'Measure the air where you are.', 'products.html')}</div></section></div>
  <p class="quick"><b>Monitors</b>${S.products.map(p => `<a href="products.html#${esc(p.id)}">${esc(p.name)}</a>`).join('')}</p>`;
const toggle = on => { menu.hidden = !on; shop.setAttribute('aria-expanded', on); };
shop.addEventListener('click', () => toggle(menu.hidden));
document.addEventListener('click', e => { if (!e.target.closest('#shop') && (!menu.contains(e.target) || e.target.closest('a'))) toggle(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); shop.focus(); } });
menu.addEventListener('focusout', e => { if (e.relatedTarget && e.relatedTarget !== shop && !menu.contains(e.relatedTarget)) toggle(false); });

all('.draft').forEach(e => { e.hidden = !S.draft; });
if (S.logo) all('.brand').forEach(e => { e.innerHTML = `<img src="images/${esc(encodeURIComponent(S.logo))}" alt="Sensaari">`; });

const cards = one('#cards');
if (cards) cards.innerHTML = S.products.map(p => `<a class="card" href="products.html#${esc(p.id)}">${picture(p)}<div>${tag(p)}<h3>${esc(p.name)}</h3><span>${esc(p.measures.join(', '))}</span></div></a>`).join('');

const items = one('#items');
if (items) {
  items.innerHTML = groups.map(g => `<section class="group"><h2>${esc(g.name)}</h2>${g.items.map(p => {
    const facts = Object.entries(p.specs).filter(([, v]) => v || S.draft);
    return `<article class="item" id="${esc(p.id)}">${picture(p)}<div>${tag(p)}<h3>${esc(p.name)}</h3><p>${esc(p.text)}</p>
      <dl class="facts"><div style="grid-column:1/-1"><dt>Measures</dt><dd>${esc(p.measures.join(', '))}</dd></div>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v ? esc(v) : toAdd}</dd></div>`).join('')}</dl>
      <a class="btn" href="contact.html?product=${encodeURIComponent(p.id)}">Ask about this product</a></div></article>`;
  }).join('')}</section>`).join('');
  const kinds = [...new Set(S.products.flatMap(p => p.measures))];
  one('#compare').innerHTML = `<thead><tr><th scope="col">Measures</th>${S.products.map(p => `<th scope="col">${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${kinds.map(k => `<tr><th scope="row">${esc(k)}</th>${S.products.map(p => `<td>${p.measures.includes(k) ? '<span class="dot"></span><span class="sr">Yes</span>' : '<span class="sr">No</span>'}</td>`).join('')}</tr>`).join('')}</tbody>`;
  // The products are added after the page opens, so go to the one in the address now.
  const goal = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (goal) goal.scrollIntoView();
}

const reach = one('#reach');
if (reach) {
  const row = (name, v, href) => v ? `<div><dt>${name}</dt><dd>${href ? `<a href="${esc(href)}">${esc(v)}</a>` : esc(v)}</dd></div>` : S.draft ? `<div><dt>${name}</dt><dd>${toAdd}</dd></div>` : '';
  reach.innerHTML = row('Email', S.email, `mailto:${S.email}`) + row('Phone', S.phone, `tel:${S.phone.replace(/[^+\d]/g, '')}`) + row('Address', S.address) + row('Opening hours', S.hours);
}

const form = one('#ask');
if (form) {
  const pick = one('#product'), want = new URLSearchParams(location.search).get('product');
  pick.innerHTML = '<option value="">General question</option>' + S.products.map(p => `<option${p.id === want ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!S.email) { one('#said').textContent = 'This form is not connected yet. The website owner needs to add an email address in content.js.'; return; }
    const subject = pick.value ? `Question about ${pick.value}` : 'Question from the website';
    const body = `${one('#message').value}\n\n${one('#name').value}\n${one('#from').value}`;
    location.href = `mailto:${S.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    one('#said').textContent = `Your email app should open with the message ready to send. If it does not, write to ${S.email}.`;
  });
}
}
