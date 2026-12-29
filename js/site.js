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

all('.draft').forEach(e => { e.hidden = !S.draft; });
if (S.logo) all('.brand').forEach(e => { e.innerHTML = `<img src="images/${esc(encodeURIComponent(S.logo))}" alt="Sensaari">`; });

const cards = one('#cards');
if (cards) cards.innerHTML = S.products.map(p => `<a class="card" href="products.html#${esc(p.id)}">${picture(p)}<div>${tag(p)}<h3>${esc(p.name)}</h3><span>${esc(p.measures.join(', '))}</span></div></a>`).join('');

const items = one('#items');
if (items) {
  items.innerHTML = S.products.map(p => {
    const facts = Object.entries(p.specs).filter(([, v]) => v || S.draft);
    return `<article class="item" id="${esc(p.id)}">${picture(p)}<div>${tag(p)}<h2>${esc(p.name)}</h2><p>${esc(p.text)}</p>
      <dl class="facts"><div style="grid-column:1/-1"><dt>Measures</dt><dd>${esc(p.measures.join(', '))}</dd></div>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v ? esc(v) : toAdd}</dd></div>`).join('')}</dl>
      <a class="btn" href="contact.html?product=${encodeURIComponent(p.id)}">Ask about this product</a></div></article>`;
  }).join('');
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
