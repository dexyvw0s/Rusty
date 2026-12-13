'use strict';
// Быстрые калькуляторы: рейд, переплавка/крафт, электрика и батареи
(() => {
const RAID_TARGETS = [
  { id: 'wood_wall', grp: 'Стены', name: 'Деревянная стена', hp: 250, c4: 1, rocket: 2, ammo: 47, satchel: 3, beancan: 13 },
  { id: 'stone_wall', grp: 'Стены', name: 'Каменная стена', hp: 500, c4: 2, rocket: 4, ammo: 185, satchel: 10, beancan: 46 },
  { id: 'metal_wall', grp: 'Стены', name: 'Металлическая стена', hp: 1000, c4: 4, rocket: 8, ammo: 400, satchel: 23, beancan: 112 },
  { id: 'hqm_wall', grp: 'Стены', name: 'МВК стена', hp: 2000, c4: 8, rocket: 15, ammo: 799, satchel: 46, beancan: 223 },
  { id: 'wood_door', grp: 'Двери', name: 'Деревянная дверь', hp: 200, c4: 1, rocket: 1, ammo: 16, satchel: 2, beancan: 6 },
  { id: 'metal_door', grp: 'Двери', name: 'Металлическая дверь', hp: 250, c4: 1, rocket: 2, ammo: 63, satchel: 4, beancan: 18 },
  { id: 'garage_door', grp: 'Двери', name: 'Гаражная дверь', hp: 600, c4: 2, rocket: 3, ammo: 150, satchel: 9, beancan: 42 },
  { id: 'armored_door', grp: 'Двери', name: 'Бронированная дверь', hp: 800, c4: 3, rocket: 5, ammo: 250, satchel: 15, beancan: 69 },
  { id: 'weak_win', grp: 'Окна', name: 'Усиленное стекло', hp: 350, c4: 2, rocket: 3, ammo: 140, satchel: 9, beancan: 42 },
  { id: 'arm_win', grp: 'Окна', name: 'Бронированное стекло', hp: 500, c4: 2, rocket: 4, ammo: 200, satchel: 12, beancan: 55 },
  { id: 'bars', grp: 'Окна', name: 'Металл. решётки', hp: 500, c4: 2, rocket: 4, ammo: 200, satchel: 12, beancan: 55 }
];

const EXPLOSIVES = {
  c4: { name: 'C4', sulfur: 2200, charcoal: 3000, metal: 200, hqm: 0, cloth: 5, lgf: 60, extra: 'Тех. мусор' , extraQty: 2 },
  rocket: { name: 'Ракеты', sulfur: 1400, charcoal: 1950, metal: 100, hqm: 0, cloth: 0, lgf: 30, extra: 'Металл. труба', extraQty: 2 },
  ammo: { name: 'Разрывные 5.56', sulfur: 25, charcoal: 30, metal: 5, hqm: 0, cloth: 0, lgf: 0, extra: '', extraQty: 0 },
  satchel: { name: 'Сачели', sulfur: 480, charcoal: 720, metal: 80, hqm: 0, cloth: 10, lgf: 0, extra: 'Верёвка', extraQty: 1 },
  beancan: { name: 'Бобовки', sulfur: 120, charcoal: 180, metal: 20, hqm: 0, cloth: 0, lgf: 0, extra: '', extraQty: 0 }
};

const RAID_MODES = [
  ['opt', 'Оптимально'],
  ['c4', 'C4'],
  ['rocket', 'Ракеты'],
  ['ammo', 'Разрывные 5.56'],
  ['satchel', 'Сачели'],
  ['beancan', 'Бобовки']
];

const ORES = {
  metal: { name: 'Металл. руда', out: 'Металл', smallSec: 2.5, largeSec: 2.5, elecSec: 1.5, slotsSmall: 2, slotsLarge: 5, slotsElec: 2 },
  sulfur: { name: 'Серная руда', out: 'Сера', smallSec: 1.67, largeSec: 1.67, elecSec: 1.0, slotsSmall: 2, slotsLarge: 5, slotsElec: 2 },
  hqm: { name: 'МВК руда', out: 'МВК', smallSec: 10, largeSec: 10, elecSec: 6.0, slotsSmall: 2, slotsLarge: 5, slotsElec: 2 }
};

const WORKBENCHES = [
  { id: 'wb1', name: 'Верстак 1 ур.', scrap: 50, wood: 500, metal: 100, hqm: 0 },
  { id: 'wb2', name: 'Верстак 2 ур.', scrap: 250, wood: 0, metal: 500, hqm: 20 },
  { id: 'wb3', name: 'Верстак 3 ур.', scrap: 1250, wood: 0, metal: 1000, hqm: 100 }
];

const BP_PRESETS = [
  { name: 'Мед. шприц', scrap: 75 },
  { name: 'Револьвер', scrap: 75 },
  { name: 'Томпсон', scrap: 125 },
  { name: 'SAR', scrap: 125 },
  { name: 'Гаражная дверь', scrap: 125 },
  { name: 'Сачель', scrap: 125 },
  { name: 'Электропечь', scrap: 125 },
  { name: 'Разрывной 5.56', scrap: 250 },
  { name: 'Бронедверь', scrap: 250 },
  { name: 'Автотурель', scrap: 500 },
  { name: 'АК-47', scrap: 500 },
  { name: 'C4', scrap: 500 },
  { name: 'Ракета', scrap: 500 },
  { name: 'Ракетница', scrap: 500 }
];

const CONSUMERS = [
  { id: 'turret', name: 'Автотурель', rw: 10 },
  { id: 'efurnace', name: 'Электропечь', rw: 3 },
  { id: 'doorctrl', name: 'Дверной контроллер', rw: 1 },
  { id: 'light', name: 'Освещение (лампа)', rw: 2 },
  { id: 'alarm', name: 'Smart Alarm / датчик', rw: 1 },
  { id: 'conveyor', name: 'Промышл. конвейер', rw: 1 },
  { id: 'sam', name: 'SAM Site / Тесла', rw: 25 },
  { id: 'extra', name: 'Прочее (запас rW)', rw: 1 }
];

const SOURCES = [
  { id: 'wind', name: 'Ветряк (~100 rW)', rw: 100 },
  { id: 'solar', name: 'Солн. панель (~20 rW)', rw: 20 },
  { id: 'gen', name: 'Малый генератор (40 rW)', rw: 40 }
];

const BATTERIES = {
  small: { name: 'Малая (15 rW · 400 rWm)', maxOut: 15, cap: 400 },
  medium: { name: 'Средняя (50 rW · 9 000 rWm)', maxOut: 50, cap: 9000 },
  large: { name: 'Большая (100 rW · 24 000 rWm)', maxOut: 100, cap: 24000 }
};

const fmt = n => Math.round(n).toLocaleString('ru-RU');
const fmtTime = sec => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
  return h ? `${h} ч ${m} мин` : m ? `${m} мин ${r} с` : `${r} с`;
};

let calcTab = load('calc_tab', 'raid');
let raidCounts = load('calc_raid', {});
let raidMode = load('calc_raid_mode', 'opt');
let smeltState = load('calc_smelt', { ore: 'metal', qty: 1000, count: 1 });
let craftState = load('calc_craft', { wb: { wb1: true, wb2: false, wb3: false }, bps: [] });
let elecState = load('calc_elec', { cons: { turret: 1, alarm: 1 }, src: { wind: 1 }, bat: 'medium' });

function computeRaid(counts = raidCounts, mode = raidMode) {
  const items = Object.entries(counts).filter(([, q]) => q > 0).map(([id, q]) => ({ t: RAID_TARGETS.find(x => x.id === id), q })).filter(x => x.t);
  const weapons = { c4: 0, rocket: 0, ammo: 0, satchel: 0, beancan: 0 };
  const res = { sulfur: 0, charcoal: 0, metal: 0, hqm: 0, cloth: 0, lgf: 0, extras: {} };
  const methods = Object.keys(EXPLOSIVES);

  const addWeapon = (w, qty) => {
    weapons[w] += qty;
    const e = EXPLOSIVES[w];
    res.sulfur += e.sulfur * qty;
    res.charcoal += e.charcoal * qty;
    res.metal += e.metal * qty;
    res.hqm += e.hqm * qty;
    res.cloth += e.cloth * qty;
    res.lgf += e.lgf * qty;
    if (e.extra && qty) res.extras[e.extra] = (res.extras[e.extra] || 0) + e.extraQty * qty;
  };

  for (const { t, q } of items) {
    let pick = mode;
    if (mode === 'opt') {
      pick = methods.reduce((best, k) => (t[k] * EXPLOSIVES[k].sulfur < t[best] * EXPLOSIVES[best].sulfur ? k : best), 'c4');
    }
    addWeapon(pick, t[pick] * q);
  }
  return { items, weapons, res };
}

// Для компактного режима и сторонних виджетов
window.rustyCalc = {
  computeRaid: () => computeRaid(load('calc_raid', {}), load('calc_raid_mode', 'opt')),
  render: () => renderCalc()
};

function renderTabs() {
  const tabs = [['raid', '💥 Рейд'], ['smelt', '🔥 Переплавка и крафт'], ['elec', '⚡ Электрика и батареи']];
  $('c_tabs').replaceChildren(...tabs.map(([id, label]) => {
    const b = btn(label, () => { calcTab = id; save('calc_tab', id); renderCalc(); });
    if (calcTab === id) b.classList.add('active');
    return b;
  }));
  $('c_raid_pane').hidden = calcTab !== 'raid';
  $('c_smelt_pane').hidden = calcTab !== 'smelt';
  $('c_elec_pane').hidden = calcTab !== 'elec';
}

function renderRaid() {
  const grid = $('cr_targets');
  grid.textContent = '';
  for (const grp of ['Стены', 'Двери', 'Окна']) {
    const box = el('div', '', 'calc-grp');
    box.append(el('div', grp, 'calc-grp-title'));
    for (const t of RAID_TARGETS.filter(x => x.grp === grp)) {
      const q = raidCounts[t.id] || 0;
      const row = el('div', '', 'calc-item' + (q ? ' on' : ''));
      const info = el('div', '', 'calc-item-info');
      info.append(el('b', t.name), el('small', `${t.hp} HP · ${t.c4} C4 / ${t.rocket} Рак / ${t.ammo} Патр`, 'dim'));
      const ctrl = el('div', '', 'stepper');
      const minus = btn('−', () => { raidCounts[t.id] = Math.max(0, (raidCounts[t.id] || 0) - 1); if (!raidCounts[t.id]) delete raidCounts[t.id]; save('calc_raid', raidCounts); renderRaid(); });
      const val = el('span', String(q), 'num');
      const plus = btn('+', () => { raidCounts[t.id] = (raidCounts[t.id] || 0) + 1; save('calc_raid', raidCounts); renderRaid(); });
      ctrl.append(minus, val, plus);
      row.append(info, ctrl);
      box.append(row);
    }
    grid.append(box);
  }

  $('cr_modes').replaceChildren(...RAID_MODES.map(([id, label]) => {
    const b = btn(label, () => { raidMode = id; save('calc_raid_mode', id); renderRaid(); });
    if (raidMode === id) b.classList.add('active');
    return b;
  }));

  const { items, weapons, res } = computeRaid();
  $('cr_picked').textContent = items.length ? items.map(x => `${x.q}× ${x.t.name}`).join(' + ') : 'Выберите цели выше (нажмите +)';

  const wCards = Object.entries(weapons).filter(([, n]) => n > 0).map(([k, n]) => {
    const c = el('div', '', 'stat');
    c.append(el('small', EXPLOSIVES[k].name), el('b', fmt(n)));
    return c;
  });
  $('cr_weapons').replaceChildren(...(wCards.length ? wCards : [el('div', 'Нет выбранных целей', 'dim')]));

  const stats = [
    ['Сера', fmt(res.sulfur)],
    ['Уголь', fmt(res.charcoal)],
    ['Металл', fmt(res.metal)],
    ['МВК', fmt(res.hqm)],
    ['Ткань', fmt(res.cloth)],
    ['Топливо (LGF)', fmt(res.lgf)]
  ];
  $('cr_res').replaceChildren(...stats.map(([k, v]) => {
    const c = el('div', '', 'stat');
    c.append(el('small', k), el('b', v));
    return c;
  }));
  const extraList = Object.entries(res.extras).map(([k, v]) => `${k} × ${fmt(v)}`);
  $('cr_extra').textContent = extraList.length ? 'Доп. компоненты: ' + extraList.join(', ') : '';
  window.rustyWipe?.refreshCompact();
}

function renderSmelt() {
  const o = ORES[smeltState.ore] || ORES.metal;
  const qty = Math.max(0, Number(smeltState.qty) || 0);
  const cnt = Math.max(1, Number(smeltState.count) || 1);
  $('cs_ore').value = smeltState.ore;
  $('cs_qty').value = qty;
  $('cs_count').value = cnt;

  const calc = (secPerOre, slots, usesWood, rw) => {
    const effectiveSlots = slots * cnt;
    const timeSec = qty ? (qty / effectiveSlots) * secPerOre : 0;
    const wood = usesWood ? Math.ceil(timeSec / 2) * cnt : 0;
    const charcoal = usesWood ? Math.round(wood * 0.75) : 0;
    return { timeSec, wood, charcoal, power: rw * cnt };
  };

  const rows = [
    ['Обычная печь', calc(o.smallSec, o.slotsSmall, true, 0), 'Дерево'],
    ['Большая печь', calc(o.largeSec, o.slotsLarge, true, 0), 'Дерево'],
    ['Электропечь', calc(o.elecSec, o.slotsElec, false, 3), '3 rW / шт.']
  ];
  $('cs_out').replaceChildren(...rows.map(([name, r, note]) => {
    const c = el('div', '', 'stat');
    c.append(
      el('small', `${name} (${note})`),
      el('b', fmtTime(r.timeSec)),
      el('div', r.power ? `Энергия: ${r.power} rW · Уголь: 0` : `Дерево: ${fmt(r.wood)} · Уголь: ~${fmt(r.charcoal)}`, 'dim')
    );
    return c;
  }));
  $('cs_yield').textContent = `Выход: ${o.out} × ${fmt(qty)}`;

  // Верстаки и чертежи
  $('cw_wbs').replaceChildren(...WORKBENCHES.map(w => {
    const lbl = el('label', '', 'chip-check');
    const cb = Object.assign(el('input'), { type: 'checkbox', checked: !!craftState.wb[w.id] });
    cb.onchange = () => { craftState.wb[w.id] = cb.checked; save('calc_craft', craftState); renderSmelt(); };
    lbl.append(cb, ` ${w.name} (${w.scrap} скр.)`);
    return lbl;
  }));

  let totalScrap = 0, totalWood = 0, totalMetal = 0, totalHqm = 0;
  for (const w of WORKBENCHES) if (craftState.wb[w.id]) {
    totalScrap += w.scrap; totalWood += w.wood; totalMetal += w.metal; totalHqm += w.hqm;
  }
  for (const b of craftState.bps) totalScrap += Number(b.scrap) || 0;

  $('cw_presets').replaceChildren(...BP_PRESETS.map(p =>
    btn(`${p.name} (${p.scrap})`, () => { craftState.bps.push({ ...p }); save('calc_craft', craftState); renderSmelt(); })
  ));

  const q = ($('cw_find').value || '').trim().toLowerCase();
  const dbBox = $('cw_dbfound');
  dbBox.textContent = '';
  if (q && typeof items !== 'undefined' && Array.isArray(items)) {
    const hits = items.filter(i => !i.hidden && i.crafting?.researchScrap && (i.name.toLowerCase().includes(q) || i.shortname.includes(q))).slice(0, 8);
    dbBox.replaceChildren(...hits.map(i => btn(`+ ${i.name} (${i.crafting.researchScrap})`, () => {
      craftState.bps.push({ name: i.name, scrap: i.crafting.researchScrap });
      save('calc_craft', craftState); renderSmelt();
    })));
  }

  $('cw_bplist').replaceChildren(...(craftState.bps.length ? craftState.bps.map((b, idx) => {
    const r = el('div', '', 'row');
    r.append(el('span', `${b.name} — ${b.scrap} скрапа`), btn('×', () => { craftState.bps.splice(idx, 1); save('calc_craft', craftState); renderSmelt(); }));
    return r;
  }) : [el('div', 'Чертежи не добавлены', 'dim')]));

  $('cw_total').replaceChildren(...[
    ['Всего скрапа', fmt(totalScrap)],
    ['Дерево (верстаки)', fmt(totalWood)],
    ['Металл (верстаки)', fmt(totalMetal)],
    ['МВК (верстаки)', fmt(totalHqm)]
  ].map(([k, v]) => {
    const c = el('div', '', 'stat');
    c.append(el('small', k), el('b', v));
    return c;
  }));
}

function renderElec() {
  const renderSteppers = (list, store, boxId) => {
    $(boxId).replaceChildren(...list.map(it => {
      const q = store[it.id] || 0;
      const row = el('div', '', 'calc-item' + (q ? ' on' : ''));
      const info = el('div', '', 'calc-item-info');
      info.append(el('b', it.name), el('small', `${it.rw} rW / шт.`, 'dim'));
      const ctrl = el('div', '', 'stepper');
      ctrl.append(
        btn('−', () => { store[it.id] = Math.max(0, (store[it.id] || 0) - 1); if (!store[it.id]) delete store[it.id]; save('calc_elec', elecState); renderElec(); }),
        el('span', String(q), 'num'),
        btn('+', () => { store[it.id] = (store[it.id] || 0) + 1; save('calc_elec', elecState); renderElec(); })
      );
      row.append(info, ctrl);
      return row;
    }));
  };
  renderSteppers(CONSUMERS, elecState.cons, 'ce_cons');
  renderSteppers(SOURCES, elecState.src, 'ce_src');

  $('ce_bat').value = elecState.bat || 'medium';
  const totalRw = CONSUMERS.reduce((s, c) => s + (elecState.cons[c.id] || 0) * c.rw, 0);
  const genRw = SOURCES.reduce((s, g) => s + (elecState.src[g.id] || 0) * g.rw, 0);
  const bat = BATTERIES[elecState.bat] || BATTERIES.medium;
  const batCount = totalRw ? Math.ceil(totalRw / bat.maxOut) : 1;
  const runtimeMin = totalRw ? (batCount * bat.cap) / totalRw : 0;
  const neededGen = Math.ceil(totalRw / 0.8);
  const balance = genRw - neededGen;

  const cards = [
    ['Потребление', `${totalRw} rW`],
    ['Нужно батарей', `${batCount} шт.`],
    ['Автономность', totalRw ? fmtTime(runtimeMin * 60) : '∞'],
    ['Генерация / баланс', `${genRw} rW (${balance >= 0 ? '+' : ''}${balance} rW)`]
  ];
  $('ce_out').replaceChildren(...cards.map(([k, v]) => {
    const c = el('div', '', 'stat');
    c.append(el('small', k), el('b', v));
    return c;
  }));
  $('ce_note').textContent = totalRw
    ? (balance >= 0
      ? `Генерации хватает с учётом 80% КПД зарядки (нужно от ${neededGen} rW).`
      : `Не хватает ${Math.abs(balance)} rW генерации для стабильного заряда (с учётом 80% КПД нужно ${neededGen} rW).`)
    : 'Добавьте потребителей слева, чтобы рассчитать батарею.';
}

function renderCalc() {
  renderTabs();
  renderRaid();
  renderSmelt();
  renderElec();
}

// События
$('cr_reset').onclick = () => { raidCounts = {}; save('calc_raid', raidCounts); renderRaid(); };
$('cs_ore').onchange = () => { smeltState.ore = $('cs_ore').value; save('calc_smelt', smeltState); renderSmelt(); };
$('cs_qty').oninput = () => { smeltState.qty = Math.max(0, Number($('cs_qty').value) || 0); save('calc_smelt', smeltState); renderSmelt(); };
$('cs_count').oninput = () => { smeltState.count = Math.max(1, Number($('cs_count').value) || 1); save('calc_smelt', smeltState); renderSmelt(); };
document.querySelectorAll('[data-add-ore]').forEach(b => b.onclick = () => {
  const n = Number(b.dataset.addOre);
  smeltState.qty = n === 0 ? 0 : (Number(smeltState.qty) || 0) + n;
  save('calc_smelt', smeltState); renderSmelt();
});
$('cw_find').oninput = renderSmelt;
$('cw_clear').onclick = () => { craftState.bps = []; save('calc_craft', craftState); renderSmelt(); };
$('ce_bat').onchange = () => { elecState.bat = $('ce_bat').value; save('calc_elec', elecState); renderElec(); };
$('ce_reset').onclick = () => { elecState = { cons: {}, src: {}, bat: 'medium' }; save('calc_elec', elecState); renderElec(); };

renderCalc();
})();
