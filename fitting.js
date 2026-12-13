'use strict';
// Примерочная: скины Rust с торговой площадки Steam (данные из публичного API SCMM)
(() => {
const CATS = [['head', 'Голова'], ['top', 'Верх'], ['bottom', 'Низ'], ['feet', 'Ноги'], ['gloves', 'Перчатки'], ['weapon', 'Оружие'], ['tool', 'Инструменты'], ['door', 'Двери'], ['deco', 'Мебель и ящики'], ['other', 'Другое']];
const SLOTS = CATS.slice(0, 5);
const RULES = [
  ['gloves', /glove|mitt|gauntlet/], ['feet', /boot|shoe|sneaker|sandal|slipper|flipper|sock/],
  ['bottom', /pants|kilt|shorts|jeans|skirt|trouser|legging/],
  ['head', /beanie|\bhat\b|\bcap\b|helmet|headwrap|facemask|face mask|\bmask\b|bandana|balaclava|goggle|glasses|crown|headband|ushanka|boonie|bucket|miner|\bhelm|\bhood\b|wig|hair/],
  ['top', /hoodie|jacket|shirt|vest|chest ?plate|hazmat|suit|coat|parka|sweater|tank top|poncho|jersey|armor|\btop\b/],
  ['tool', /hatchet|pickaxe|\baxe\b|jackhammer|chainsaw|icepick|ice pick|sickle|scythe|\brock\b|torch|hammer|binocular|flashlight|camera|fishing|shovel/],
  ['weapon', /ak47|ak-47|lr-?300|m39|\bsar\b|semi|rifle|pistol|revolver|smg|thompson|mp5|python|m92|shotgun|spas|pump|waterpipe|double barrel|eoka|crossbow|\bbow\b|bolt|l96|m249|launcher|flamethrower|mgl|nailgun|machete|sword|knife|mace|\bclub\b|spear|paddle|pitchfork|cleaver|katana|grenade|c4|bone/],
  ['door', /door|gate|hatch|shutter|garage/],
  ['deco', /box|chest|locker|barrel|fridge|table|chair|\bbed\b|sleeping|furnace|workbench|cupboard|planter|\brug\b|sofa|couch|bench|lantern|sign|frame|storage|mailbox|drawer|ladder|vending|refrigerator|fireplace|candle|lamp|decor|pot|stash|bag/]
];
const classify = o => { const t = (o.n + ' ' + o.t).toLowerCase(); return (RULES.find(([, r]) => r.test(t)) || ['other'])[0]; };
const SYM = { USD: '$', EUR: '€', UAH: '₴', CNY: '¥', RUB: '₽' };
const CUR_NAMES = { USD: 'USD — доллары', EUR: 'EUR — евро', UAH: 'UAH — гривны', CNY: 'CNY — юани', RUB: 'RUB — рубли' };
let cur = load('f_cur', 'USD'), list = load('f_list_' + cur, []), worn = load('f_worn', {}), marks = new Set(load('f_p2w', [])), tab = 'head', shown = 60;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const money = c => c == null ? '—' : (c / 100).toFixed(2) + ' ' + SYM[cur];
const link = n => 'https://steamcommunity.com/market/listings/252490/' + encodeURIComponent(n);
const pic = o => !o.i ? '' : /^https?:/.test(o.i) ? o.i : 'https://community.fastly.steamstatic.com/economy/image/' + o.i + '/256fx256f';
const pickPrice = o => {
  if (typeof o.price === 'number') return o.price;
  for (const k of ['buyNowPrice', 'buyPrice', 'sellPrice', 'lowestPrice', 'marketPrice']) if (typeof o[k] === 'number') return o[k];
  if (Array.isArray(o.prices)) {
    const s = o.prices.find(x => /steam/i.test(x.marketType || x.market || '') && typeof x.price === 'number') || o.prices.find(x => typeof x.price === 'number');
    if (s) return s.price;
  }
  return null;
};
const get = url => bridge ? bridge.httpx(url) : fetch(url).then(async r => ({ status: r.status, retry: r.headers.get('retry-after'), currency: r.headers.get('currency'), data: r.ok ? await r.json() : null }));
const state = t => $('f_state').textContent = t;
const rows = d => Array.isArray(d) ? d : d?.items || d?.prices || [];
let raw = {};

async function fetchAll(base, label) {
  const out = []; let page = 1, total = Infinity, tries = 0;
  while (out.length < total) {
    const r = await get(`${base}${base.includes('?') ? '&' : '?'}page=${page}&pageSize=500&currency=${cur}`);
    if (r.status === 429 && tries++ < 5) { state(`${label}: сервис просит подождать`); await sleep((+r.retry || 30) * 1000); continue; }
    if (!r.data) throw new Error(`${label}: ответ ${r.status || 'нет'}`);
    if (page === 1) { raw[label] = rows(r.data)[0]; if (r.currency && r.currency.toUpperCase() !== cur) state(`Валюта ${cur} не поддерживается сервисом, цены в ${r.currency}`); }
    const part = rows(r.data); out.push(...part);
    total = Array.isArray(r.data) ? out.length : r.data.total ?? out.length;
    state(`${label}: ${out.length}${isFinite(total) ? ' из ' + total : ''}`);
    if (!part.length || Array.isArray(r.data) || out.length >= total) break;
    page++; tries = 0; await sleep(1200);
  }
  return out;
}
async function loadPrices() {
  $('f_load').disabled = true;
  try {
    const cat = await fetchAll('https://api.scmm.app/api/item', 'Каталог');
    let prices = [];
    if (!cat.some(o => pickPrice(o) != null)) prices = await fetchAll('https://api.scmm.app/api/item/prices', 'Цены');
    const byName = new Map(prices.map(p => [p.name, p]));
    list = cat.map(o => ({ n: o.name, t: String(o.itemType || o.type || o.category || ''), i: o.iconUrl || o.icon || o.iconUri || '', p: pickPrice(o) ?? pickPrice(byName.get(o.name) || {}), s: o.supply ?? o.stock ?? null })).filter(o => o.n);
    try { save('f_list_' + cur, list); } catch {}
    state(`Скинов: ${list.length}, с ценой: ${list.filter(o => o.p != null).length}`);
    if (list.length && !list.some(o => o.p != null)) state(state.textContent + '. Цены не нашлись: нажмите «Диагностика» и пришлите текст.');
  } catch (e) { state('Не удалось загрузить: ' + e.message + (bridge ? '' : ' (в браузере сервис может блокировать запрос, запустите приложение)')); }
  $('f_load').disabled = false; draw();
}

const byName = n => list.find(o => o.n === n);
function drawSlots() {
  let sum = 0, missing = 0;
  $('f_slots').replaceChildren(...SLOTS.map(([k, label]) => {
    const name = worn[k], o = name && (byName(name) || { n: name, t: '', i: '', p: null });
    const c = el('div', '', 'fslot' + (o ? ' on' : ''));
    c.append(el('small', label));
    if (!o) { c.append(el('div', 'пусто', 'dim')); return c; }
    if (o.p != null) sum += o.p; else missing++;
    const img = pic(o); if (img) c.append(Object.assign(el('img'), { src: img, alt: '' }));
    const a = Object.assign(el('a', 'ТП Steam'), { href: link(o.n), target: '_blank', rel: 'noreferrer' });
    c.append(el('b', o.n), el('div', money(o.p)), a, btn('Снять', () => { delete worn[k]; save('f_worn', worn); draw(); }));
    return c;
  }));
  $('f_total').textContent = `Итого: ${(sum / 100).toFixed(2)} ${SYM[cur]}` + (missing ? ` (без цены: ${missing})` : '');
}
function drawGrid() {
  $('f_tabs').replaceChildren(...CATS.map(([k, label]) => { const b = btn(label, () => { tab = k; shown = 60; draw(); }); if (k === tab) b.classList.add('active'); return b; }));
  const q = $('f_find').value.trim().toLowerCase(), sort = $('f_sort').value;
  let r = list.filter(o => classify(o) === tab && (!q || o.n.toLowerCase().includes(q)));
  r.sort((a, b) => sort === 'n' ? a.n.localeCompare(b.n) : ((b.p ?? -1) - (a.p ?? -1)) * (sort === 'pd' ? 1 : -1));
  $('f_grid').replaceChildren(...r.slice(0, shown).map(o => {
    const c = el('div', '', 'skin'), img = pic(o), k = classify(o);
    if (img) c.append(Object.assign(el('img'), { src: img, alt: '', loading: 'lazy' }));
    c.append(el('b', o.n), el('div', money(o.p) + (o.s != null ? ` · в наличии ${o.s}` : '')));
    const row = el('div');
    if (SLOTS.some(([s]) => s === k)) row.append(btn('Надеть', () => { worn[k] = o.n; save('f_worn', worn); draw(); }), ' ');
    row.append(Object.assign(el('a', 'ТП Steam'), { href: link(o.n), target: '_blank', rel: 'noreferrer' }));
    c.append(row); return c;
  }));
  $('f_more').hidden = r.length <= shown;
  if (!r.length) $('f_grid').append(el('div', list.length ? 'Ничего не найдено' : 'Нажмите «Обновить цены», чтобы загрузить скины.'));
}
function draw() { drawSlots(); drawGrid(); }

$('f_cur').replaceChildren(...Object.keys(SYM).map(k => new Option(CUR_NAMES[k], k)));
if (!SYM[cur]) cur = 'USD';
$('f_cur').value = cur;
$('f_cur').onchange = () => { cur = $('f_cur').value; save('f_cur', cur); list = load('f_list_' + cur, []); state(list.length ? `Сохранено скинов: ${list.length}` : 'Для этой валюты нажмите «Обновить цены»'); draw(); };
$('f_load').onclick = loadPrices;
$('f_find').oninput = () => { shown = 60; drawGrid(); };
$('f_sort').onchange = drawGrid;
$('f_more').onclick = () => { shown += 60; drawGrid(); };
$('f_diag').onclick = () => { const r = $('f_raw'); r.hidden = !r.hidden; r.textContent = JSON.stringify(raw, null, 1) || 'Сначала нажмите «Обновить цены»'; };
document.querySelector('[data-t=fitting]').addEventListener('click', () => { if (!list.length && !$('f_load').disabled) loadPrices(); }, { once: true });
draw();
})();
