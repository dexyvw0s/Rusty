'use strict';
// Предметы и переработчик. $, el, btn, load, save, bridge берутся из index.html и app.js
const DATA = 'https://raw.githubusercontent.com/bobosneefdev/rust-items-json/master/data/';
const RECYCLERS = { 'Зелёный (50%)': 0.5, 'Жёлтый (40%)': 0.4, 'Красный (75%)': 0.75 };
let items = load('items', []), byShort = {}, byId = {}, pile = load('pile', {});
const title = s => byShort[s]?.name || s;
const num = n => Math.round(n * 10) / 10;
const PHOTOS = ['gears', 'metalpipe', 'metalspring', 'sheetmetal', 'roadsigns', 'metalblade', 'rope', 'tarp', 'sewingkit', 'propanetank', 'techparts', 'cctv.camera', 'riflebody', 'semibody', 'smgbody'];
const icon = (s, size = 28) => {
  const src = PHOTOS.includes(s) ? 'img/' + s + '.png' : DATA + 'icons/' + encodeURIComponent(s) + '.webp';
  const i = Object.assign(el('img'), { src, width: size, height: size, loading: 'lazy', alt: '' });
  i.style.objectFit = 'contain'; i.style.verticalAlign = 'middle'; i.onerror = () => i.remove(); return i;
};
const slim = list => list.map(({ id, shortname, name, description, category, hidden, crafting, recycle }) =>
  ({ id, shortname, name, description, category, hidden, crafting, recycle }));

function index() {
  byShort = Object.fromEntries(items.map(i => [i.shortname, i]));
  byId = Object.fromEntries(items.map(i => [i.id, i]));
  const cat = $('i_cat'), old = cat.value;
  cat.replaceChildren(new Option('Все категории', ''), ...[...new Set(items.map(i => i.category))].sort().map(c => new Option(c, c)));
  cat.value = old;
  $('i_state').textContent = items.length ? `Предметов: ${items.length}` : 'База ещё не загружена';
  drawItems(); drawFound(); drawPile(); drawDevices();
}
async function update() {
  $('i_state').textContent = 'Загружаю базу…';
  try {
    const list = bridge ? await bridge.http(DATA + 'items.json') : await (await fetch(DATA + 'items.json')).json();
    items = slim(list); save('items', items); index();
  } catch (e) {
    $('i_state').textContent = 'Не удалось загрузить базу, проверьте интернет' + (items.length ? ' (показана сохранённая)' : '');
  }
}
const search = (text, cat) => {
  const q = text.trim().toLowerCase();
  return items.filter(i => !i.hidden && (!cat || i.category === cat) && (!q || i.name.toLowerCase().includes(q) || i.shortname.includes(q)));
};

// ---------- справочник ----------
function drawItems() {
  const found = search($('i_find').value, $('i_cat').value), box = $('i_list');
  box.replaceChildren(...found.slice(0, 40).map(i => { const b = btn(i.name, () => show(i)); b.prepend(icon(i.shortname), ' '); b.style.margin = '0 6px 6px 0'; return b; }));
  if (found.length > 40) box.append(el('div', `Ещё ${found.length - 40} — уточните поиск`));
}
function show(i) {
  const card = $('i_card'), c = i.crafting;
  const list = (head, rows) => { if (rows.length) card.append(el('p', head), ...rows.map(r => el('div', r))); };
  card.replaceChildren(icon(i.shortname), el('b', ' ' + i.name), el('div', i.description));
  if (c?.craftable) list(`Крафт: ${c.amount} шт. за ${c.time} с, верстак ${c.workbench}`, c.ingredients.map(x => `${title(x.item)} × ${num(x.amount)}`));
  if (c?.researchScrap) card.append(el('div', `Изучение: ${c.researchScrap} скрапа`));
  list('Переработка одной штуки (зелёный)', (i.recycle || []).map(x => `${title(x.item)} ≈ ${num(x.amount * 0.5)}`));
  list('Нужен для крафта', items.filter(o => o.crafting?.craftable && o.crafting.ingredients.some(x => x.item === i.shortname)).map(o => o.name));
  card.scrollIntoView({ block: 'nearest' });
}

// ---------- переработчик ----------
let running = null;
const slot = (short, count, cls, onclick) => {
  const b = Object.assign(el('button', '', 'slot ' + (cls || '')), { type: 'button', title: short ? title(short) : '' });
  if (short) b.append(icon(short, 56), el('i', count), el('small', title(short)));
  if (onclick) b.onclick = onclick;
  return b;
};
function stop() {
  clearInterval(running); running = null;
  $('r_machine').classList.remove('on'); $('r_start').textContent = 'Запустить'; $('r_bar').style.width = '0';
}
function add(short, n) {
  if (running) return;
  if (!pile[short] && Object.keys(pile).length >= 6) { $('r_note').textContent = 'Все 6 слотов заняты'; return; }
  pile[short] = (pile[short] || 0) + n;
  if (pile[short] <= 0) delete pile[short];
  drawPile(); drawFound();
}
function drawFound() {
  const q = $('r_find').value.trim();
  let found = items.filter(i => i.recycle?.length && !i.hidden && (q || i.category === 'Component' || PHOTOS.includes(i.shortname)));
  if (q) found = search(q).filter(i => i.recycle?.length);
  const rank = i => (PHOTOS.indexOf(i.shortname) + 1) || 99;
  found.sort((a, b) => rank(a) - rank(b));
  $('r_found').replaceChildren(...found.slice(0, 60).map((i, n) => {
    const b = slot(i.shortname, pile[i.shortname] || '+', pile[i.shortname] ? 'picked' : '');
    b.style.animationDelay = Math.min(n, 20) * 25 + 'ms';
    b.onclick = e => add(i.shortname, e.shiftKey ? 10 : 1);
    b.oncontextmenu = e => { e.preventDefault(); add(i.shortname, e.shiftKey ? -10 : -1); };
    return b;
  }));
  if (!found.length) $('r_found').append(el('div', items.length ? 'Ничего не найдено' : 'База не загружена: откройте «Предметы» и нажмите «Обновить базу»'));
}
function totals() {
  const eff = RECYCLERS[$('r_type').value], total = {};
  for (const [s, count] of Object.entries(pile))
    for (const x of byShort[s]?.recycle || []) total[x.item] = (total[x.item] || 0) + x.amount * eff * count;
  return total;
}
// progress: null - прогноз, 0..1 - идёт переработка
function drawSlots(progress = null) {
  const input = Object.entries(pile).filter(([s]) => byShort[s]);
  const left = n => progress === null ? n : Math.ceil(n * (1 - progress));
  $('r_list').replaceChildren(...Array.from({ length: Math.max(6, input.length) }, (_, k) => {
    const [s, n] = input[k] || [];
    return s && left(n) ? slot(s, left(n), '', () => add(s, -n)) : slot();
  }));
  const out = Object.entries(totals());
  $('r_total').replaceChildren(...Array.from({ length: Math.max(6, out.length) }, (_, k) => {
    const [s, n] = out[k] || [];
    if (!s) return slot();
    return slot(s, num(n * (progress ?? 1)), progress === null ? 'ghost' : '');
  }));
}
function drawPile() {
  save('pile', pile);
  $('r_note').textContent = Object.keys(pile).length ? 'Выход показан прогнозом. Жмите «Запустить».' : 'Клик по компоненту: +1, Shift: +10, правая кнопка: убрать.';
  drawSlots();
}
function runRecycler() {
  if (running) { stop(); return drawPile(); }
  if (!Object.keys(pile).some(s => byShort[s])) return;
  let step = 0;
  const steps = 40;
  $('r_machine').classList.add('on'); $('r_start').textContent = 'Стоп'; $('r_note').textContent = 'Перерабатываю…';
  running = setInterval(() => {
    drawSlots(++step / steps); $('r_bar').style.width = step / steps * 100 + '%';
    if (step < steps) return;
    stop(); pile = {}; save('pile', pile); drawFound();
    $('r_list').replaceChildren(...Array.from({ length: 6 }, () => slot()));
    $('r_note').textContent = 'Готово. Результат в выходных слотах (примерно).';
  }, 80);
}

$('r_type').replaceChildren(...Object.keys(RECYCLERS).map(n => new Option(n, n)));
$('r_type').onchange = () => { stop(); drawPile(); };
$('r_find').oninput = drawFound;
$('r_start').onclick = runRecycler;
$('r_clear').onclick = () => { stop(); pile = {}; drawPile(); drawFound(); };
$('i_find').oninput = $('i_cat').onchange = drawItems;
$('i_update').onclick = update;
index(); update();
