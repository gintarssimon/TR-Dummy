'use strict';

/* ==========================================================================
 * Aktuelles Layout (ab Dezember 2026). Das vorherige Layout bleibt vollständig erhalten;
 * umgeschaltet wird im versteckten Demo-Menü (ui.layout = 'new' | 'old').
 * ========================================================================== */

const LS_LAYOUT = 'cash-unterkonten-layout';
const LS_NOTICE = 'cash-unterkonten-notice';
const NEW = () => ui.layout === 'new';

function loadLayoutPrefs() {
  try {
    ui.layout = localStorage.getItem(LS_LAYOUT) === 'old' ? 'old' : 'new';
    ui.notice = localStorage.getItem(LS_NOTICE) !== '0';
  } catch (e) {
    ui.layout = 'new';
    ui.notice = true;
  }
}
function saveLayoutPrefs() {
  try {
    localStorage.setItem(LS_LAYOUT, ui.layout);
    localStorage.setItem(LS_NOTICE, ui.notice ? '1' : '0');
  } catch (e) {
    /* ignore */
  }
}

/* ---------- Gemeinsame Bausteine (beide Layouts rufen sie auf) ---------- */

function heroChev(flip) {
  return NEW()
    ? `<span class="hero-chev2 ${flip ? 'flip' : ''}">${ICON.chevSmall}</span>`
    : `<span class="hero-chev ${flip ? 'flip' : ''}">${ICON.chevDown}</span>`;
}
const heroLabel = (text, attrs, flip) => `<button class="hero-label ${NEW() ? 'v2' : ''}" ${attrs}><span>${text}</span>${heroChev(flip)}</button>`;

function noticeHTML() {
  if (!NEW() || !ui.notice) return '';
  return `<button class="notice" data-a="toast" data-msg="Herkunft deines Vermögens: in der Demo nicht verfügbar"><i>${ICON.g_doc}</i><span>Herkunft deines Vermögens angeben</span></button>`;
}

/** Kleines Symbol, das bei Positionen mit aktivem Sparplan am Logo hängt. */
function posIcon(ins) {
  const plan = S.plans.some((p) => p.iid === ins.id);
  return plan ? `<span class="ic-wrap">${insIcon(ins)}<i class="plan-badge">${ICON.g_repeat}</i></span>` : insIcon(ins);
}

/* ---------- Daten für Heatmaps, Makro und Derivate ---------- */

const TICKER = {
  googl: 'GOOGL', meta: 'META', nflx: 'NFLX', pltr: 'PLTR', sap: 'SAP', shop: 'SHOP', spot: 'SPOT', snow: 'SNOW', net: 'NET', rblx: 'RBLX',
  nvda: 'NVDA', aapl: 'AAPL', amd: 'AMD', qcom: 'QCOM', intc: 'INTC', sony: 'SONY', arm: 'ARM',
  ko: 'KO', mcd: 'MCD', nke: 'NKE', ttwo: 'TTWO', ads: 'ADS', zal: 'ZAL', pum: 'PUM',
  v: 'V', ma: 'MA', gs: 'GS', coin: 'COIN', dbk: 'DBK', pypl: 'PYPL', adyen: 'ADYEN', cbk: 'CBK',
  tsla: 'TSLA', uber: 'UBER', abnb: 'ABNB', bmw: 'BMW', vow: 'VOW3', lha: 'LHA',
  shel: 'SHEL', sie: 'SIE', dte: 'DTE', air: 'AIR', ba: 'BA', dhl: 'DHL',
};

const SECTORS = [
  ['Internet und Software', ['googl', 'meta', 'nflx', 'pltr', 'sap', 'shop', 'spot', 'snow', 'net', 'rblx']],
  ['Halbleiter und Hardware', ['nvda', 'aapl', 'amd', 'qcom', 'intc', 'sony', 'arm']],
  ['Konsumgüter', ['ko', 'mcd', 'nke', 'ttwo', 'ads', 'zal', 'pum']],
  ['Banken und Finanzen', ['v', 'ma', 'gs', 'coin', 'dbk', 'pypl', 'adyen', 'cbk']],
  ['Mobilität und Reisen', ['tsla', 'uber', 'abnb', 'bmw', 'vow', 'lha']],
  ['Industrie und Energie', ['shel', 'sie', 'dte', 'air', 'ba', 'dhl']],
];

// Kreis-Symbole für Rohstoffe (Glyphe dunkel auf Farbe)
const MK_GLYPH = {
  gold: '<path fill="#2b2418" d="M4.700 14h4.400l-.7-2.700H5.400zM10.900 14h4.400l-.7-2.700h-3zM7.800 10.400h4.400l-.7-2.700h-3z"/>',
  copper: '<path fill="none" stroke="#2b1a14" stroke-width="1.500" stroke-linecap="round" d="M10.300 10.300a.8.8 0 1 1 .8-.8 1.900 1.900 0 1 1-1.900-1.900 3.100 3.100 0 1 1 3.100 3.100"/>',
  coffee: '<ellipse cx="10" cy="10" rx="3.400" ry="4.800" transform="rotate(35 10 10)" fill="#2b2016"/><path d="M8.300 13.200c1.400-1.600 2-3.300 3.400-6.400" stroke="#a98457" stroke-width="1.100" fill="none"/>',
  cocoa: '<ellipse cx="10" cy="10" rx="3.300" ry="4.900" transform="rotate(-30 10 10)" fill="none" stroke="#2b1a17" stroke-width="1.500"/><path d="M8 13l4-6" stroke="#2b1a17" stroke-width="1.300"/>',
  oil: '<path fill="#1b2230" d="M10 5c2.300 3.100 3.600 5 3.600 6.800a3.600 3.600 0 0 1-7.200 0C6.400 10 7.700 8.100 10 5z"/>',
  silver: '<circle cx="10" cy="10" r="3.900" fill="none" stroke="#1f2023" stroke-width="1.600"/><circle cx="10" cy="10" r="1.300" fill="#1f2023"/>',
  gas: '<path fill="#16223a" d="M10 4.800c.6 2 3.500 3.700 3.500 6.800a3.500 3.500 0 0 1-7 0c0-1.600.8-2.600 1.700-3.400 0 1.300.6 2 1.300 2.200-.4-2.300.3-4 .5-5.600z"/>',
  gasoil: '<path fill="#2a2512" d="M10 5c2.300 3.100 3.600 5 3.600 6.800a3.600 3.600 0 0 1-7.200 0C6.400 10 7.700 8.100 10 5z"/>',
};
const COMMODITIES = [
  { key: 'gold', name: 'Gold', bg: '#b69561', base: 3720, cur: '$' },
  { key: 'copper', name: 'Kupfer', bg: '#c97c5d', base: 10150, cur: '$' },
  { key: 'coffee', name: 'Kaffee', bg: '#a98457', base: 3.85, cur: '$' },
  { key: 'cocoa', name: 'Kakao', bg: '#a17369', base: 7900, cur: '$' },
  { key: 'oil', name: 'Öl', bg: '#7d8ea8', base: 64.2, cur: '$' },
  { key: 'silver', name: 'Silber', bg: '#8d9095', base: 48.6, cur: '$' },
  { key: 'gas', name: 'Gas', bg: '#6d8fc7', base: 3.1, cur: '$' },
  { key: 'gasoil', name: 'Gasöl mit niedrigem Schwefelgehalt', bg: '#a39054', base: 690, cur: '$' },
];
const mkIcon = (c) => `<span class="mk-ic" style="background:${c.bg}"><svg viewBox="0 0 20 20">${MK_GLYPH[c.key]}</svg></span>`;

// Runde Flaggen (vereinfacht)
const UJ = '<rect width="20" height="20" fill="#012169"/><path d="M0 0L20 20M20 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L20 20M20 0L0 20" stroke="#c8102e" stroke-width="1.300"/><path d="M10 0v20M0 10h20" stroke="#fff" stroke-width="6"/><path d="M10 0v20M0 10h20" stroke="#c8102e" stroke-width="3.400"/>';
const FLAGS = {
  us: '<rect width="20" height="20" fill="#fff"/>' + [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect y="${(i * 3.08).toFixed(2)}" width="20" height="1.540" fill="#b22234"/>`).join('') + '<rect width="9.500" height="8.800" fill="#3c3b6e"/>',
  ch: '<rect width="20" height="20" fill="#e3262c"/><path fill="#fff" d="M8.400 4.800h3.200v3.600h3.600v3.200h-3.600v3.600H8.400v-3.600H4.800V8.400h3.600z"/>',
  ca: '<rect width="20" height="20" fill="#fff"/><rect width="5" height="20" fill="#d52b1e"/><rect x="15" width="5" height="20" fill="#d52b1e"/><path fill="#d52b1e" d="M10 4.600l1 1.900 1.300-.5-.4 2.800 1.600-1 .3 1.100 1.500-.3-.8 2 .8.500-3 2 .3 1.200h-2v1.900h-1.200v-1.900h-2l.3-1.200-3-2 .8-.5-.8-2 1.500.3.3-1.100 1.600 1-.4-2.800 1.300.5z"/>',
  jp: '<rect width="20" height="20" fill="#fff"/><circle cx="10" cy="10" r="5.200" fill="#bc002d"/>',
  gb: UJ,
  au: '<rect width="20" height="20" fill="#00247d"/><g transform="scale(.5)">' + UJ + '</g><g fill="#fff"><circle cx="5" cy="15" r="1.600"/><circle cx="15" cy="5" r=".9"/><circle cx="17" cy="9.500" r=".9"/><circle cx="13" cy="11" r=".9"/><circle cx="15" cy="16" r="1"/></g>',
};
const flagIcon = (k) => `<span class="flag"><svg viewBox="0 0 20 20">${FLAGS[k]}</svg></span>`;
const CURRENCIES = [
  { key: 'usd', flag: 'us', name: 'US-Dollar', base: 1.1612, cur: '' },
  { key: 'chf', flag: 'ch', name: 'Schweizer Franken', base: 0.9312, cur: '' },
  { key: 'cad', flag: 'ca', name: 'Kanadischer Dollar', base: 1.621, cur: '' },
  { key: 'jpy', flag: 'jp', name: 'Yen', base: 172.4, cur: '' },
  { key: 'gbp', flag: 'gb', name: 'Britische Pfund', base: 0.8745, cur: '' },
  { key: 'aud', flag: 'au', name: 'Australischer Dollar', base: 1.772, cur: '' },
];
const INDICES = [
  { key: 'ndx', name: 'Nasdaq 100 Index®', tag: 'NAS DAQ', base: 21650, cur: '$' },
  { key: 'dax', name: 'DAX®', tag: 'DAX', base: 23940, cur: '€' },
];
const tagTile = (tag) => {
  const fs = tag.length > 4 ? 6.4 : 7.6;
  return `<span class="ins-ic" style="background:#fff;color:#000"><i style="font-size:${fs}px;line-height:.95;text-align:center;white-space:normal;width:14px">${esc(tag)}</i></span>`;
};

/** Basiswert für die Derivate-Ansicht: Aktie (über iid), Rohstoff, Währung oder Index. */
function underlying(key) {
  if (INSTR[key]) {
    const ins = INSTR[key];
    return { key, name: ins.name, cur: '€', price: S.market[key].price, icon: insIcon(ins, 'md') };
  }
  const R = makeRand(hashStr(S.seed + '|ul|' + key));
  const c = COMMODITIES.find((x) => x.key === key);
  if (c) return { key, name: c.name, cur: c.cur, price: c.base * R.f(0.97, 1.03), icon: mkIcon(c).replace('mk-ic', 'mk-ic md') };
  const fx = CURRENCIES.find((x) => x.key === key);
  if (fx) return { key, name: fx.name, cur: '', price: fx.base * R.f(0.985, 1.015), icon: flagIcon(fx.flag).replace('flag', 'flag md') };
  const ix = INDICES.find((x) => x.key === key) || INDICES[0];
  return { key: ix.key, name: ix.name, cur: ix.cur, price: ix.base * R.f(0.97, 1.03), icon: tagTile(ix.tag).replace('ins-ic', 'ins-ic md') };
}

/* ---------- Sparkline ---------- */

/** Mini-Tageschart wie in den Listen: Linie, gestrichelte Vortageslinie, Punkt am Ende. */
function sparkSVG(iid) {
  const s = insSeries(iid, 'd');
  const v = s.values;
  const N = 40;
  const pts = [];
  for (let k = 0; k < N; k++) pts.push(v[Math.round((k * (v.length - 1)) / (N - 1))]);
  const lo = Math.min(s.base, Math.min.apply(null, pts));
  const hi = Math.max(s.base, Math.max.apply(null, pts));
  const W = 44;
  const H = 24;
  const pad = 3.5;
  const xf = s.xf || 1;
  const X = (k) => 1 + (k / (N - 1)) * (W - 5) * xf;
  const Y = (val) => pad + (1 - (val - lo) / (hi - lo || 1)) * (H - 2 * pad);
  let d = '';
  pts.forEach((p, k) => (d += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(p).toFixed(1)));
  const c = s.pct >= 0 ? 'var(--green)' : 'var(--red)';
  const ex = X(N - 1).toFixed(1);
  const ey = Y(pts[N - 1]).toFixed(1);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="sp-base" d="M0 ${Y(s.base).toFixed(1)}H${W}"/><path class="sp-line" d="${d}" style="stroke:${c}"/><circle cx="${ex}" cy="${ey}" r="3.800" style="fill:${c}" opacity=".25"/><circle cx="${ex}" cy="${ey}" r="1.800" style="fill:${c}"/></svg>`;
}

/** Zeile mit Logo, Name, optionaler Zeile darunter, Sparkline und Veränderung. */
function sparkRow(ins, o) {
  o = o || {};
  const m = S.market[ins.id];
  const pct = o.pct !== undefined ? o.pct : m.day;
  const abs = o.abs !== undefined ? o.abs : dayAbs(ins.id);
  const sub = o.sub === undefined ? `<small>${eur(m.price)}</small>` : o.sub ? `<small>${o.sub}</small>` : '';
  return `<button class="row sp-row ${o.slim ? 'slim' : ''}" data-key="${o.key || 'sr'}-${ins.id}" data-a="${o.action || 'instrument'}" data-iid="${ins.id}">
    <span class="row-ic">${o.icon || insIcon(ins)}</span>
    <span class="row-main"><b>${esc(ins.name)}</b>${sub}</span>
    ${sparkSVG(ins.id)}
    <span class="row-end">${chgHTML(pct, abs)}</span>
  </button>`;
}

const byDayDesc = (a, b) => S.market[b.id].day - S.market[a.id].day;

/* ---------- Portfolio ---------- */

const PROMOS = [
  { t: 'Gemeinschaftskonto mit 2,5 %', a: 'toast', msg: 'Gemeinschaftskonto: in der Demo nicht verfügbar' },
  { t: 'Neu: Unterkonten im Cash', a: 'promoSubs' },
];

function insightsHTML() {
  const R = makeRand(hashStr(S.seed + '|insights'));
  const stocks = R.shuffle(INSTRUMENTS.filter((i) => i.type === 'stock'));
  const mover = INSTRUMENTS.filter((i) => i.type === 'stock').sort((a, b) => Math.abs(S.market[b.id].day) - Math.abs(S.market[a.id].day))[0];
  const items = [['Verkauft', stocks[0]], ['Beliebt bei Peers', stocks[1]], ['Im Fokus', stocks[2]], ['Gekauft', stocks[3]], ['Top mover', mover]];
  const item = (x, dup) =>
    `<button class="ins-item" data-a="instrument" data-iid="${x[1].id}" ${dup ? 'aria-hidden="true" tabindex="-1"' : ''}><small>${x[0]}</small><span>${insIcon(x[1])}<b>${esc(x[1].name)}</b>${chgHTML(S.market[x[1].id].day, dayAbs(x[1].id))}</span></button>`;
  return `<div class="insights"><div class="ins-track">${items.map((x) => item(x)).join('')}${items.map((x) => item(x, true)).join('')}</div></div>`;
}

function promoBannerHTML() {
  if (S.promoClosed) return '';
  const i = ui.promoIdx % PROMOS.length;
  return `<div class="promo2">
    <div class="promo2-clip"><div class="promo2-track" style="transform:translateX(${-i * 100}%)">${PROMOS.map(
      (p) => `<button class="promo2-item" data-a="${p.a}" ${p.msg ? `data-msg="${p.msg}"` : ''}><b>${p.t}</b>${ICON.chevRight}</button>`
    ).join('')}</div></div>
    <span class="promo2-dots">${PROMOS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>
    <button class="promo2-x" data-a="promoClose" aria-label="Banner schließen">${ICON.close}</button>
  </div>`;
}

function newPositionRow(p) {
  const ins = INSTR[p.iid];
  const pct = ui.sort === 'buy' ? posPerf(p) : S.market[p.iid].day;
  const abs = ui.sort === 'buy' ? p.value - p.invested : p.value - p.value / (1 + pct / 100);
  return sparkRow(ins, { key: 'pos', icon: posIcon(ins), sub: num(p.value), pct, abs });
}

function viewPortfolioNew(A, pos, total, label, series) {
  const wl = S.watchlist.map((id) => INSTR[id]).sort(byDayDesc).slice(0, 5);
  return `<div data-chart-root>
      <div class="hero">${label}
        <div class="hero-line">${num(total, 'hero-amount', 'data-chart-amount')}<span class="hero-delta" data-chart-delta data-a="toggleAbs">${deltaHTML(series.pct, total - series.base)}</span><span class="hero-date" data-chart-date></span></div>
      </div>
      ${tfHTML(ui.tf, 'tf')}
      ${chartHTML(series, 'pf')}
    </div>
    ${insightsHTML()}
    ${promoBannerHTML()}
    <div class="sec"><h2>Investments</h2><button class="sec-btn" data-a="sort">${ui.sort === 'buy' ? 'Seit Kauf' : 'Tagestrend'}${ICON.chevSmall}</button></div>
    ${pos.length ? pos.map(newPositionRow).join('') : '<p class="empty">Noch keine Investments. Über die Suche findest du Aktien und ETFs.</p>'}
    ${pfCardsHTML()}
    <div class="sec"><button class="sec-link" data-a="sheet" data-sheet="watchlist"><h2>Watchlist</h2>${ICON.chevRight}</button></div>
    ${wl.length ? wl.map((ins) => sparkRow(ins, { key: 'wlp', sub: '', slim: true })).join('') : '<p class="empty">Deine Watchlist ist leer.</p>'}
    <p class="legal">Die angegebenen Kurse und die Renditeberechnung beziehen sich auf den unmittelbar vorhergehenden Geldkurs der <b>Handelspartner</b> von Trade Republic. Die Wertentwicklung in der Vergangenheit lässt keinen Rückschluss auf zukünftige Ergebnisse zu.</p>`;
}

/* ---------- Watchlist ---------- */

function watchlistNewHTML() {
  const list = S.watchlist.map((id) => INSTR[id]).sort(byDayDesc);
  return `${shTitle('Watchlist')}
    <div class="sec first"><h2>${list.length} ${list.length === 1 ? 'Eintrag' : 'Einträge'}</h2><button class="sec-btn" data-a="toggleAbs">${ui.abs ? 'Täglich absolut' : 'Täglich relativ'}${ICON.chevSmall}</button></div>
    ${list.length ? list.map((ins) => sparkRow(ins, { key: 'wl' })).join('') : '<p class="empty">Deine Watchlist ist leer.</p>'}`;
}

/* ---------- Suche: Heatmap ---------- */

/** Squarified Treemap: Rechtecke in gleicher Reihenfolge wie die (absteigend sortierten) Werte. */
function squarify(values, W, H) {
  const total = sum(values) || 1;
  const areas = values.map((v) => (v / total) * W * H);
  const rects = [];
  let x = 0;
  let y = 0;
  let w = W;
  let h = H;
  let i = 0;
  const worst = (row, side) => {
    const s = sum(row);
    return Math.max((side * side * Math.max.apply(null, row)) / (s * s), (s * s) / (side * side * Math.min.apply(null, row)));
  };
  while (i < areas.length) {
    const side = Math.min(w, h);
    const row = [areas[i]];
    let j = i + 1;
    while (j < areas.length && worst(row.concat(areas[j]), side) <= worst(row, side)) row.push(areas[j++]);
    const s = sum(row);
    if (w >= h) {
      const cw = s / h;
      let cy = y;
      row.forEach((a) => {
        rects.push({ x, y: cy, w: cw, h: a / cw });
        cy += a / cw;
      });
      x += cw;
      w -= cw;
    } else {
      const rh = s / w;
      let cx = x;
      row.forEach((a) => {
        rects.push({ x: cx, y, w: a / rh, h: rh });
        cx += a / rh;
      });
      y += rh;
      h -= rh;
    }
    i = j;
  }
  return rects;
}

function hmColor(chg) {
  const t = clamp(Math.abs(chg) / 3, 0, 1);
  const from = chg >= 0 ? [95, 206, 110] : [208, 53, 47];
  const to = chg >= 0 ? [61, 140, 72] : [143, 36, 32];
  return 'rgb(' + from.map((c, k) => Math.round(c + (to[k] - c) * t)).join(',') + ')';
}

function heatmapHTML(key) {
  const W = 337;
  const H = 176;
  const pct = (a, b) => ((a / b) * 100).toFixed(3) + '%';
  return `<div class="hm-pages" data-scroll="hm-${key}" data-snap>${SECTORS.map(([name, ids]) => {
    const list = ids.map((id) => ({ id, w: (INS_META[id] || { cap: 10 }).cap })).sort((a, b) => b.w - a.w);
    const rects = squarify(list.map((x) => x.w), W, H);
    const tiles = list
      .map((x, i) => {
        const r = rects[i];
        const chg = S.market[x.id].day;
        const label = r.w >= 36 && r.h >= 30 ? `<b>${TICKER[x.id] || INSTR[x.id].tag}</b>` : '';
        const val = r.w >= 60 && r.h >= 50 ? `<span>${tri(chg >= 0)}${pct2(chg)}</span>` : '';
        return `<button class="hm-t" data-a="searchPick" data-iid="${x.id}" style="left:${pct(r.x, W)};top:${pct(r.y, H)};width:${pct(r.w, W)};height:${pct(r.h, H)}"><i style="background:${hmColor(chg)}">${label}${val}</i></button>`;
      })
      .join('');
    return `<div class="hm-page"><h2>${name}</h2><div class="hm">${tiles}</div></div>`;
  }).join('')}</div>`;
}

/* ---------- Suche: Startseite ---------- */

/** Zwei Chip-Reihen, die gemeinsam seitlich scrollen (erste Hälfte oben, zweite unten). */
const chipGrid = (key, items) => {
  const half = Math.ceil(items.length / 2);
  return `<div class="chip-grid" data-scroll="cg-${key}"><div class="cg-rows"><div>${items.slice(0, half).join('')}</div><div>${items.slice(half).join('')}</div></div></div>`;
};
const secLink = (title, attrs) => `<div class="sec"><${attrs ? 'button' : 'div'} class="sec-link" ${attrs || ''}><h2>${title}</h2>${ICON.chevRight}</${attrs ? 'button' : 'div'}></div>`;

function topMoversHTML() {
  const list = INSTRUMENTS.filter((i) => i.type === 'stock').sort((a, b) => Math.abs(S.market[b.id].day) - Math.abs(S.market[a.id].day)).slice(0, 9);
  const cols = [list.slice(0, 3), list.slice(3, 6), list.slice(6, 9)];
  return `${secLink('Top movers', 'data-a="searchCat" data-cat="brokerage"')}
    <div class="tm" data-scroll="tm">${cols
      .map((col) => `<div class="tm-col">${col.map((i) => `<button class="tm-row" data-a="searchPick" data-iid="${i.id}">${insIcon(i)}<b>${esc(i.name)}</b>${chgHTML(S.market[i.id].day, dayAbs(i.id))}</button>`).join('')}</div>`)
      .join('')}</div>`;
}

function ipoChipsHTML() {
  const R = makeRand(hashStr(S.seed + '|ipochg'));
  return `${secLink('IPOs', 'data-a="toast" data-msg="IPOs: in der Demo nicht handelbar"')}
    <div class="chip-row" data-scroll="ipo2">${S.ipos
      .map((n) => {
        const chg = round2(R.normal() * 3);
        return `<button class="chip ins big" data-a="toast" data-msg="${esc(n)}: in der Demo nicht handelbar"><span class="ins-ic" style="background:#fff;color:#000"><i style="font-size:11px">${esc(n[0])}</i></span>${esc(n)}${chgHTML(chg, null)}</button>`;
      })
      .join('')}</div>`;
}

function popularIds() {
  const R = makeRand(hashStr(S.seed + '|popular'));
  return ['nvda'].concat(R.sample(INSTRUMENTS.filter((i) => i.type === 'stock' && i.id !== 'nvda'), 7).map((i) => i.id));
}

function searchHomeNew(p) {
  const seg = p.seg || 'now';
  const segs = `<div class="seg">${[['now', 'Jetzt'], ['macro', 'Makro']].map(([k, l]) => `<button class="chip ${seg === k ? 'on' : ''}" data-a="searchSeg" data-seg="${k}">${l}</button>`).join('')}</div>`;
  if (seg === 'macro') {
    const R = makeRand(hashStr(S.seed + '|bonds'));
    const mon = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
    const issuers = [['apple'], ['mcdonalds'], ['lufthansa'], [null, 'us']];
    const bonds = issuers.map(([logo, flag]) => {
      const lum = logo ? linLum([0, 2, 4].map((k) => parseInt(LOGOS[logo][0].slice(k, k + 2), 16))) : 0;
      const ic = logo ? `<span class="mk-logo" style="color:${lum < 0.05 ? '#fff' : '#' + LOGOS[logo][0]}">${logoUse(logo)}</span>` : flagIcon(flag);
      return `<button class="chip ins big" data-a="searchCat" data-cat="bonds">${ic}${R.pick(mon)} ${R.i(2030, 2055)} · ${nf2.format(R.f(3.2, 6.6))}${NBSP}%</button>`;
    });
    return `${shTitle('Suche')}${segs}
      ${heatmapHTML('m')}
      <div class="sec"><h2>Rohstoffe</h2></div>
      ${chipGrid('com', COMMODITIES.map((c) => `<button class="chip ins big" data-a="derivs" data-u="${c.key}">${mkIcon(c)}${c.name}</button>`))}
      <div class="sec"><h2>Währungen</h2></div>
      ${chipGrid('fx', CURRENCIES.map((c) => `<button class="chip ins big" data-a="derivs" data-u="${c.key}">${flagIcon(c.flag)}${c.name}</button>`))}
      ${secLink('Anleihen', 'data-a="searchCat" data-cat="bonds"')}
      ${chipGrid('bd', bonds)}`;
  }
  const stocks = ['nvda', 'aapl'].concat(makeRand(hashStr(S.seed + '|stk')).sample(INSTRUMENTS.filter((i) => i.type === 'stock' && i.id !== 'nvda' && i.id !== 'aapl'), 3).map((i) => i.id));
  const derivs = [['nvda', insIcon(INSTR.nvda), 'NVIDIA'], ['gold', mkIcon(COMMODITIES[0]), 'Gold'], ['ndx', tagTile('NAS DAQ'), 'Nasdaq 100 Index®'], ['dax', tagTile('DAX'), 'DAX®'], ['tsla', insIcon(INSTR.tsla), 'Tesla']];
  return `${shTitle('Suche')}${segs}
    <div class="sec"><h2>Beliebt</h2></div>
    ${chipGrid('pop', popularIds().map((id) => `<button class="chip ins big" data-a="searchPick" data-iid="${id}">${insIcon(INSTR[id])}${esc(INSTR[id].name)}</button>`))}
    ${heatmapHTML('n')}
    ${topMoversHTML()}
    ${ipoChipsHTML()}
    ${secLink('Aktien', 'data-a="searchCat" data-cat="brokerage"')}
    ${stocks.map((id) => sparkRow(INSTR[id], { key: 'ss', sub: '', slim: true, action: 'searchPick' })).join('')}
    ${secLink('Derivate', 'data-a="derivs" data-u="nvda"')}
    ${derivs.map(([k, ic, n]) => `<button class="row slim" data-key="dv-${k}" data-a="derivs" data-u="${k}"><span class="row-ic">${ic}</span><span class="row-main"><b>${n}</b></span></button>`).join('')}
    ${secLink('Crypto', 'data-a="searchCat" data-cat="crypto"')}
    ${INSTRUMENTS.filter((i) => i.type === 'crypto').slice(0, 6).map((i) => sparkRow(i, { key: 'sc', sub: '', slim: true, action: 'searchPick' })).join('')}`;
}

/* ---------- Derivate ---------- */

const DV_TABS = [['ko', 'Knock-Outs'], ['os', 'Optionsscheine'], ['fk', 'Faktoren']];
const DV_STEPS = [0, 2, 3, 5, 10, 15, 20, 25];
const DV_ISSUERS = ['HSBC', 'Vontobel', 'UBS', 'Société Générale', 'Citi', 'BNP Paribas', 'Morgan Stanley', 'J.P. Morgan'];

function fmtUnderlyingPrice(v, cur) {
  const digits = v < 10 ? 4 : 2;
  const s = new Intl.NumberFormat('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
  return cur ? s + NBSP + cur : s;
}
const fmtX = (x) => nf2.format(x) + '×';

function derivRows(u, tab, side) {
  const R = makeRand(hashStr(S.seed + '|dv|' + u.key + '|' + tab + '|' + side));
  const rows = [];
  const long = side === 'long';
  if (tab === 'ko') {
    let lev = R.f(1.2, 1.35);
    while (lev < 32 && rows.length < 48) {
      const k = long ? u.price * (1 - 1 / lev) : u.price * (1 + 1 / lev);
      rows.push({ lev, main: fmtX(lev), sub: R.pick(['Open End Turbo', 'Mini Future', 'Open End Turbo', 'Turbo']) + ' · ' + R.pick(DV_ISSUERS), right: fmtUnderlyingPrice(k, u.cur) });
      lev *= R.f(1.015, 1.1);
    }
  } else if (tab === 'os') {
    const now = new Date();
    let lev = R.f(1.8, 2.4);
    while (lev < 30 && rows.length < 40) {
      const strike = u.price * (long ? 1 + R.f(-0.25, 0.35) : 1 - R.f(-0.25, 0.35));
      const exp = new Date(now.getFullYear(), now.getMonth() + R.i(3, 30), 1);
      rows.push({ lev, main: fmtX(lev), sub: (long ? 'Call' : 'Put') + ' · ' + MON_LONG[exp.getMonth()] + ' ' + exp.getFullYear() + ' · ' + R.pick(DV_ISSUERS), right: fmtUnderlyingPrice(strike, u.cur) });
      lev *= R.f(1.05, 1.18);
    }
  } else {
    [2, 3, 4, 5, 6, 8, 10, 12, 15, 20].forEach((f) => {
      R.sample(DV_ISSUERS, R.i(1, 2)).forEach((iss) => rows.push({ lev: f, main: f + '×', sub: 'Faktor ' + (long ? 'Long' : 'Short') + ' · ' + iss, right: eur(R.f(0.4, 38)) }));
    });
  }
  return rows;
}

SHEETS.derivs = {
  viewKey: (p) => p.tab + '|' + p.side + '|' + (p.asc ? 1 : 0),
  html(p) {
    const u = underlying(p.u);
    let rows = derivRows(u, p.tab, p.side);
    if (!p.asc) rows = rows.slice().reverse();
    const hitIdx = p.lev ? rows.findIndex((r) => (p.asc ? r.lev >= p.lev : r.lev <= p.lev)) : -1;
    const right = { ko: 'Knock-Out', os: 'Basispreis', fk: 'Preis' }[p.tab];
    const filt = { ko: 'Knock-Out', os: 'Basispreis', fk: 'Faktor' }[p.tab];
    return `<div class="dv-head">${u.icon}</div>
      <h1 class="sh-title">Derivate</h1>
      <p class="sh-sub dv-sub">${esc(u.name)} · ${fmtUnderlyingPrice(u.price, u.cur)}</p>
      <div class="dv-tabs">${DV_TABS.map(([k, l]) => `<button class="${p.tab === k ? 'on' : ''}" data-a="derivTab" data-tab="${k}">${l}</button>`).join('')}</div>
      <div class="chips dv-chips" data-scroll="dvchips">
        <button class="chip ${p.side === 'long' ? 'on' : ''}" data-a="derivSide" data-side="long">Long</button>
        <button class="chip ${p.side === 'short' ? 'on' : ''}" data-a="derivSide" data-side="short">Short</button>
        <button class="chip" data-a="toast" data-msg="Filter: in der Demo nicht verfügbar">${filt}${ICON.chevSmall}</button>
        <button class="chip" data-a="toast" data-msg="Filter: in der Demo nicht verfügbar">Fälligkeit</button>
      </div>
      <div class="dv-cols"><button data-a="derivSort"><b>${p.tab === 'fk' ? 'Faktor' : 'Hebel'}</b><i class="dv-arrow ${p.asc ? '' : 'down'}">${ICON.g_up}</i></button><span>${right}</span></div>
      ${rows
        .map((r, i) => `<button class="row dv-row ${i === hitIdx ? 'hit' : ''}" data-a="toast" data-msg="Derivate sind in der Demo nicht handelbar"><span class="row-main"><b>${r.main}</b><small>${esc(r.sub)}</small></span><span class="row-end"><b>${r.right}</b></span></button>`)
        .join('')}
      <p class="legal">Produkte, Hebel und Kurse sind zufällig erzeugt und dienen nur der Demonstration.</p>`;
  },
  bottom(p) {
    return `<div class="dv-step"><button class="sq" data-a="derivStep" data-d="-1" aria-label="Hebel verringern"><span class="sq-t">−</span></button><div class="dv-lev ${p.lev ? 'on' : ''}">${p.lev || 0}×</div><button class="sq light" data-a="derivStep" data-d="1" aria-label="Hebel erhöhen">${ICON.plus}</button></div>`;
  },
};

/* ---------- Bestehende Sheets um das neue Layout erweitern ---------- */

(function extendSheets() {
  const wl = SHEETS.watchlist;
  const wlOld = wl.html;
  wl.html = function (p, s) {
    return NEW() ? watchlistNewHTML(p, s) : wlOld.call(this, p, s);
  };

  const se = SHEETS.search;
  const seOld = se.html;
  const seBottomOld = se.bottom;
  se.viewKey = (p) => ((p.q || '').trim() ? 'q' : p.cat || 'home:' + (p.seg || 'now'));
  se.html = function (p, s) {
    if (NEW() && !(p.q || '').trim() && !p.cat && !p.pick) return searchHomeNew(p);
    return seOld.call(this, p, s);
  };
  se.bottom = function (p, s) {
    if (!NEW()) return seBottomOld.call(this, p, s);
    return `<div class="searchbar">${p.cat ? `<button class="sq" data-a="searchCat" data-cat="" aria-label="Zurück">${ICON.chevLeft}</button>` : ''}<label class="sfield">${ICON.search}<input data-f="q" placeholder="Suche nach Aktien, ETFs, Kategorien…" autocomplete="off" enterkeyhint="search"></label><button class="sq" data-a="toast" data-msg="Filter: in der Demo nicht verfügbar" aria-label="Filter">${ICON.filter}</button></div>`;
  };
})();

/** Seiten mit Einrasten (Heatmaps): die gerade sichtbare Seite hervorheben, die Nachbarn abdunkeln. */
function syncSnap(root) {
  (root || document).querySelectorAll('[data-snap]').forEach((el) => {
    const pages = el.children;
    if (!pages.length) return;
    const w = pages[0].getBoundingClientRect().width + 8 || 1;
    const idx = Math.round(el.scrollLeft / w);
    for (let i = 0; i < pages.length; i++) pages[i].classList.toggle('on', i === idx);
  });
}
