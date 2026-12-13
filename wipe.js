'use strict';
// Память вайпа, командные утилиты и компактный режим для второго монитора
(() => {
const TAGS = [
  { id: 'enemy', label: 'База врага', color: '#ff3d7f' },
  { id: 'decay', label: 'Decayed база', color: '#ffd23d' },
  { id: 'stash', label: 'Тайник / Скрап', color: '#4dff88' },
  { id: 'veh', label: 'Транспорт', color: '#2ff3ff' }
];

const CORE_BPS = [
  'Револьвер', 'Томпсон', 'SAR', 'АК-47', 'Болтовка', 'Мед. шприц',
  'Гаражка', 'Бронедверь', 'Турель', 'Электропечь',
  'Сачель', 'Разрывной 5.56', 'C4', 'Ракета'
];

const DEFAULT_CHECKLISTS = {
  farm: {
    name: 'Фарм',
    items: [
      { text: 'Кирка / Бур + Топор / Бензопила', done: false },
      { text: 'Оружие самообороны + патроны', done: false },
      { text: 'Бинты и мед. шприцы', done: false },
      { text: 'Еда и вода', done: false },
      { text: 'Свободные слоты в инвентаре', done: false }
    ]
  },
  roam: {
    name: 'Роум / ПВП',
    items: [
      { text: 'Основное оружие + запас патронов', done: false },
      { text: 'Полный сет брони', done: false },
      { text: '4–6 шприцев + бинты', done: false },
      { text: 'Стенки / баррикады для укрытия', done: false },
      { text: 'Карты доступа и предохранитель', done: false }
    ]
  },
  raid: {
    name: 'Рейд',
    items: [
      { text: 'Взрывчатка по расчёту + небольшой запас', done: false },
      { text: 'Спальники + шкаф (TC) + дверь и замок для отстройки', done: false },
      { text: 'План постройки + киянка + дерево/камень', done: false },
      { text: 'Оружие для прикрытия + патроны + медицина', done: false },
      { text: 'Сумки/места под лут', done: false }
    ]
  },
  exit: {
    name: 'Выход из игры (TC)',
    items: [
      { text: 'В шкафу (TC) хватает ресурсов минимум на 12–24 ч', done: false },
      { text: 'Все двери, люки и гаражки закрыты', done: false },
      { text: 'Автотурели заряжены и включены', done: false },
      { text: 'Печи / переработка не оставлены без присмотра', done: false },
      { text: 'Ценный лут перенесён из буферных ящиков в сейф', done: false }
    ]
  }
};

const cloneDefaults = () => JSON.parse(JSON.stringify(DEFAULT_CHECKLISTS));
const fmt = n => Math.round(n).toLocaleString('ru-RU');

let notes = load('wipe_notes', []);
let codes = load('wipe_codes', []);
let hideCodes = load('wipe_hide_codes', false);
let learned = load('wipe_bps', []);
let customBps = load('wipe_custom_bps', []);
let checkTab = load('wipe_chk_tab', 'farm');
let checklists = load('wipe_checklists', null) || cloneDefaults();
let tagFilter = 'all';
let compact = false;

function renderNotes() {
  $('wn_filter').replaceChildren(
    ...[['all', 'Все'], ...TAGS.map(t => [t.id, t.label])].map(([id, label]) => {
      const b = btn(label, () => { tagFilter = id; renderNotes(); });
      if (tagFilter === id) b.classList.add('active');
      return b;
    })
  );
  const shown = tagFilter === 'all' ? notes : notes.filter(n => n.tag === tagFilter);
  const box = $('wn_list');
  box.textContent = '';
  if (!shown.length) {
    box.append(el('div', 'Меток пока нет. Добавьте квадрат и заметку выше.', 'dim'));
    return;
  }
  for (const n of shown) {
    const tag = TAGS.find(t => t.id === n.tag) || TAGS[0];
    const row = el('div', '', 'row wipe-row');
    const left = el('div', '', 'wipe-left');
    const badge = el('span', tag.label, 'tag-badge');
    badge.style.borderColor = tag.color;
    badge.style.color = tag.color;
    left.append(el('b', n.grid || '??', 'grid-badge'), badge, el('span', n.text));
    const del = btn('×', () => { notes = notes.filter(x => x !== n); save('wipe_notes', notes); renderNotes(); refreshCompact(); });
    row.append(left, del);
    box.append(row);
  }
}

function renderCodes() {
  $('wc_toggle').textContent = hideCodes ? 'Показать коды' : 'Скрыть коды (стрим)';
  const box = $('wc_list');
  box.textContent = '';
  if (!codes.length) {
    box.append(el('div', 'Кодов пока нет.', 'dim'));
    return;
  }
  for (const c of codes) {
    const row = el('div', '', 'row');
    const masked = hideCodes ? '••••' : c.code;
    const left = el('span');
    left.append(el('b', c.label + ': '), el('span', masked, 'g'));
    const actions = el('span');
    const cp = btn('Коп.', () => navigator.clipboard?.writeText(c.code).then(() => { cp.textContent = 'ОК'; setTimeout(() => cp.textContent = 'Коп.', 900); }));
    const del = btn('×', () => { codes = codes.filter(x => x !== c); save('wipe_codes', codes); renderCodes(); refreshCompact(); });
    actions.append(cp, ' ', del);
    row.append(left, actions);
    box.append(row);
  }
}

function renderBps() {
  const all = [...CORE_BPS, ...customBps];
  $('wb_list').replaceChildren(...all.map(bp => {
    const on = learned.includes(bp);
    const b = btn((on ? '✓ ' : '') + bp, () => {
      learned = on ? learned.filter(x => x !== bp) : [...learned, bp];
      save('wipe_bps', learned); renderBps();
    });
    if (on) b.classList.add('active');
    return b;
  }));
  $('wb_count').textContent = `Изучено: ${learned.length} / ${all.length}`;
}

function renderChecklist() {
  const keys = Object.keys(DEFAULT_CHECKLISTS);
  if (!checklists[checkTab]) checkTab = 'farm';
  $('wk_tabs').replaceChildren(...keys.map(k => {
    const b = btn(checklists[k].name, () => { checkTab = k; save('wipe_chk_tab', k); renderChecklist(); refreshCompact(); });
    if (checkTab === k) b.classList.add('active');
    return b;
  }));
  const cur = checklists[checkTab];
  const doneCount = cur.items.filter(x => x.done).length;
  $('wk_progress').textContent = `${doneCount} / ${cur.items.length}`;
  const box = $('wk_list');
  box.textContent = '';
  cur.items.forEach((it, idx) => {
    const row = el('div', '', 'row' + (it.done ? ' chk-done' : ''));
    const lbl = el('label', '', 'chk-label');
    const cb = Object.assign(el('input'), { type: 'checkbox', checked: !!it.done });
    cb.onchange = () => { it.done = cb.checked; save('wipe_checklists', checklists); renderChecklist(); refreshCompact(); };
    lbl.append(cb, ' ', el('span', it.text));
    const del = btn('×', () => { cur.items.splice(idx, 1); save('wipe_checklists', checklists); renderChecklist(); refreshCompact(); });
    row.append(lbl, del);
    box.append(row);
  });
}

function renderCompactTimers() {
  const box = $('cmp_timers');
  if (!box) return;
  const list = load('targets', []);
  box.textContent = '';
  if (!list.length) {
    box.append(el('div', 'Таймеров гниения нет (раздел «Гниение»).', 'dim'));
    return;
  }
  for (const t of list.slice(0, 6)) {
    const left = Math.max(0, Math.round((t.end - Date.now()) / 1000));
    const r = el('div', '', 'row' + (left ? '' : ' done'));
    r.append(el('span', t.name), el('b', left ? `${Math.floor(left / 3600)}ч ${Math.floor(left % 3600 / 60)}м ${left % 60}с` : 'СГНИЛО'));
    box.append(r);
  }
}

function refreshCompact() {
  if (!compact) return;
  renderCompactTimers();

  // Быстрый рейд в компактном виде
  const rBox = $('cmp_raid');
  const raid = window.rustyCalc?.computeRaid();
  if (rBox && raid) {
    const quick = [['stone_wall', 'Кам. стена'], ['metal_wall', 'Мет. стена'], ['garage_door', 'Гаражка'], ['metal_door', 'Мет. дверь'], ['armored_door', 'Бронедв.']];
    const counts = load('calc_raid', {});
    const btns = el('div', '', 'cmp-btns');
    for (const [id, name] of quick) {
      const b = btn(`+ ${name}${counts[id] ? ` (${counts[id]})` : ''}`, () => {
        counts[id] = (counts[id] || 0) + 1; save('calc_raid', counts);
        window.rustyCalc?.render(); refreshCompact();
      });
      btns.append(b);
    }
    const clr = btn('Сброс', () => { save('calc_raid', {}); window.rustyCalc?.render(); refreshCompact(); });
    btns.append(clr);
    const wLine = Object.entries(raid.weapons).filter(([, n]) => n > 0).map(([k, n]) => `${k.toUpperCase()}: ${n}`).join(' · ') || 'Цели не выбраны';
    const resLine = `Сера: ${fmt(raid.res.sulfur)} · Уголь: ${fmt(raid.res.charcoal)} · Металл: ${fmt(raid.res.metal)} · LGF: ${fmt(raid.res.lgf)}`;
    rBox.replaceChildren(btns, el('b', wLine), el('div', resLine, 'dim'));
  }

  // Заметки и коды
  const nBox = $('cmp_notes');
  if (nBox) {
    nBox.textContent = '';
    for (const c of codes.slice(0, 4)) nBox.append(el('div', `🔑 ${c.label}: ${hideCodes ? '••••' : c.code}`));
    for (const n of notes.slice(0, 6)) {
      const tag = TAGS.find(t => t.id === n.tag);
      nBox.append(el('div', `[${n.grid}] ${tag?.label || ''}: ${n.text}`));
    }
    if (!codes.length && !notes.length) nBox.append(el('div', 'Заметок и кодов нет.', 'dim'));
  }

  // Чек-лист
  const kBox = $('cmp_chk');
  if (kBox) {
    const cur = checklists[checkTab] || checklists.farm;
    kBox.textContent = '';
    kBox.append(el('b', `${cur.name} (${cur.items.filter(x => x.done).length}/${cur.items.length})`));
    cur.items.forEach(it => {
      const lbl = el('label', '', 'chk-label' + (it.done ? ' chk-done' : ''));
      const cb = Object.assign(el('input'), { type: 'checkbox', checked: !!it.done });
      cb.onchange = () => { it.done = cb.checked; save('wipe_checklists', checklists); renderChecklist(); refreshCompact(); };
      lbl.append(cb, ' ', el('span', it.text));
      kBox.append(lbl);
    });
  }
}

function setCompact(on) {
  compact = !!on;
  document.body.classList.toggle('compact', compact);
  $('compact_view').hidden = !compact;
  $('w_compact_btn').textContent = compact ? 'Обычный вид' : 'Компактный режим';
  if (compact) refreshCompact();
}

window.rustyWipe = { refreshCompact, setCompact };

// Заполнение тегов
$('wn_tag').replaceChildren(...TAGS.map(t => new Option(t.label, t.id)));

$('wn_add').onclick = () => {
  const grid = ($('wn_grid').value || '').trim().toUpperCase();
  const text = ($('wn_text').value || '').trim();
  if (!grid && !text) return;
  notes.unshift({ grid: grid || '—', tag: $('wn_tag').value, text: text || 'Без описания' });
  save('wipe_notes', notes);
  $('wn_grid').value = ''; $('wn_text').value = '';
  renderNotes(); refreshCompact();
};

$('wc_add').onclick = () => {
  const label = ($('wc_label').value || '').trim() || 'Замок';
  const code = ($('wc_code').value || '').trim();
  if (!code) return;
  codes.push({ label, code });
  save('wipe_codes', codes);
  $('wc_label').value = ''; $('wc_code').value = '';
  renderCodes(); refreshCompact();
};
$('wc_toggle').onclick = () => { hideCodes = !hideCodes; save('wipe_hide_codes', hideCodes); renderCodes(); refreshCompact(); };

$('wb_add').onclick = () => {
  const name = ($('wb_new').value || '').trim();
  if (!name) return;
  if (!CORE_BPS.includes(name) && !customBps.includes(name)) customBps.push(name);
  if (!learned.includes(name)) learned.push(name);
  save('wipe_custom_bps', customBps); save('wipe_bps', learned);
  $('wb_new').value = '';
  renderBps();
};

$('wk_add').onclick = () => {
  const text = ($('wk_new').value || '').trim();
  if (!text) return;
  checklists[checkTab].items.push({ text, done: false });
  save('wipe_checklists', checklists);
  $('wk_new').value = '';
  renderChecklist(); refreshCompact();
};
$('wk_reset').onclick = () => {
  checklists[checkTab].items.forEach(i => i.done = false);
  save('wipe_checklists', checklists);
  renderChecklist(); refreshCompact();
};

$('w_reset_wipe').onclick = () => {
  if (!confirm('Начать новый вайп? Будут очищены заметки, коды, изученные чертежи, галочки в чек-листах, цели рейда и таймеры гниения.')) return;
  notes = []; codes = []; learned = []; customBps = [];
  checklists = cloneDefaults();
  save('wipe_notes', notes); save('wipe_codes', codes); save('wipe_bps', learned); save('wipe_custom_bps', customBps);
  save('wipe_checklists', checklists); save('calc_raid', {}); save('targets', []);
  window.clearDecayTargets?.();
  renderNotes(); renderCodes(); renderBps(); renderChecklist();
  window.rustyCalc?.render();
  refreshCompact();
  toast('Память вайпа очищена — удачного старта!');
};

$('w_compact_btn').onclick = () => setCompact(!compact);
$('nav_compact').onclick = () => setCompact(!compact);
$('cmp_exit').onclick = () => setCompact(false);

setInterval(() => { if (compact) renderCompactTimers(); }, 1000);

renderNotes();
renderCodes();
renderBps();
renderChecklist();
})();
