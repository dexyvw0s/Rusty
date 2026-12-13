'use strict';
// Электрика: выбор раздела, поле с перемещением и зумом, меню количества
(() => {
const TOPICS = {
  turrets: { name: 'Турели', yt: 'oOz92r7wqAc', ask: 'Сколько турелей', min: 1, max: 9 },
  sort: { name: 'Автосорт', yt: 'rI5LtegmaUE', ask: 'Сколько ящиков', min: 2, max: 12 },
  farm: { name: 'Ферма', yt: 'Jtm1it2xSKs', ask: 'Сколько грядок', min: 1, max: 9 },
  doors: { name: 'Открывашки', yt: 'aDG4-k0gM9g', ask: 'Сколько гаражек с турелями', min: 1, max: 7 }
};
const CATS = ['Resources', 'Component', 'Weapon', 'Ammunition', 'Medical', 'Food', 'Attire', 'Tool', 'Construction', 'Items', 'Electrical', 'Traps'];
const chosen = load('sortCats', [...CATS]);
const W = 140, H = 92, COL = 190, ROW = 160;
let topic, count, view;

// ---------- построение схем: узлы {x,y,имя,иконка} и связи {от,к,тип,порт} ----------
function scheme() {
  const nodes = [], links = [], notes = [];
  const node = (col, row, name, short, extra) => { const n = { x: col * COL, y: row * ROW, name, short, extra }; nodes.push(n); return n; };
  const link = (a, b, label, type = 'wire') => links.push({ a, b, label, type });
  // цепочка Electrical Branch: каждому потребителю своё ответвление, последний берёт остаток
  const feed = (from, list, row) => {
    let prev = from, port = 'Power Out';
    list.forEach((c, i) => {
      if (i === list.length - 1) return link(prev, c.n, port);
      const br = node(c.col, row, `Branch ${i + 1}: выставь ${c.power} ϟ для «${c.n.name.split(' · ')[0]}», остаток идёт дальше`, 'electrical.branch');
      link(prev, br, port); link(br, c.n, 'Branch Out');
      prev = br; port = 'Power Out';
    });
  };
  // Branch, Splitter и выключатели сами энергию не тратят (0 ϟ), считаем только потребителей
  const total = list => list.reduce((s, c) => s + c.power, 0);
  const battery = need => need <= 10 ? ['Малый аккумулятор', 'electric.battery.rechargable'] : need <= 50 ? ['Средний аккумулятор', 'electric.battery.rechargable.medium'] : ['Большой аккумулятор', 'electric.battery.rechargable.large'];

  if (topic === 'turrets' || topic === 'doors') {
    const list = [];
    for (let i = 0; i < count; i++) {
      if (topic === 'turrets') list.push({ col: i, power: 10, n: node(i, 2, `Турель ${i + 1} · 10 ϟ`, 'autoturret') });
      else {
        const dc = node(i * 2, 2, `Door Controller ${i + 1} · 1 ϟ`, 'electric.doorcontroller');
        const door = node(i * 2, 3, `Гаражка ${i + 1} · 0 ϟ`, 'wall.frame.garagedoor');
        links.push({ a: dc, b: door, label: 'сопряжение, без провода', type: 'pair' });
        list.push({ col: i * 2, power: 1, n: dc }, { col: i * 2 + 1, power: 10, n: node(i * 2 + 1, 2, `Турель ${i + 1} · 10 ϟ`, 'autoturret') });
      }
    }
    const smart = topic === 'turrets';
    const need = total(list);
    const src = node(0, 0, `Источник (ветряк / солнце) · нужно ${need} ϟ`, 'generator.wind.scrap');
    const bb = battery(need), bat = node(1, 0, `${bb[0]} · хватит на ${need} ϟ`, bb[1]);
    const sw = node(2, 0, smart ? 'Общий выключатель' : 'Выключатель «Открывашки»', 'electric.switch');
    link(src, bat, 'Power In'); link(bat, sw, 'Electric In');
    let last = sw;
    if (smart) { last = node(3, 0, 'Умный выключатель', 'smart.switch'); link(sw, last, 'Electric In'); }
    feed(last, list, 1);
    notes.push(topic === 'turrets' ? `Нужно ${need} ϟ: ${count} × турель по 10 ϟ. Выключатели и ответвления энергию не тратят.`
      : `Нужно ${need} ϟ: ${count} × Door Controller по 1 ϟ + ${count} × турель по 10 ϟ. Гаражка сама ток не берёт. Выключатели и ответвления энергию не тратят.`);
    notes.push('Аккумулятор выбран по максимальной отдаче: малый 10, средний 50, большой 100 ϟ. Ветряк даёт 0–150 ϟ непостоянно, а солнечная панель до 20 ϟ, поэтому без аккумулятора турели будут отключаться.');
    notes.push('В каждую турель положи оружие и патроны и авторизуйся в ней.');
    if (smart) notes.push('Оба выключателя стоят последовательно: ток идёт, когда включены оба. Умный привяжи в «Умной электрике».');
    else notes.push('Выключатель включён: гаражка открывается и турель получает ток. Выключен: гаражка закрыта, турель спит.', 'Каждый Door Controller поставь у своей двери и нажми Pair, глядя на неё.');
  }
  if (topic === 'sort') {
    const src = node(0, 0, 'Источник энергии', 'generator.wind.scrap');
    const input = node(0, 2, 'Входной ящик + адаптер', 'box.wooden.large');
    const list = [], convs = [];
    for (let i = 0; i < count; i++) {
      const c = node(i + 1, 3, `Конвейер ${i + 1} · 1 ϟ`, 'industrial.conveyor');
      const box = node(i + 1, 4, `Ящик ${i + 1} + адаптер`, 'box.wooden.large', i);
      link(c, box, 'в ящик', 'pipe'); convs.push(c); list.push({ col: i + 1, power: 1, n: c });
    }
    // Industrial Splitter: 3 выхода, один из них уходит к следующему
    let prev = input, i = 0;
    while (i < count) {
      const sp = node(i + 1, 2, 'Industrial Splitter', 'industrial.splitter');
      link(prev, sp, 'труба', 'pipe');
      const take = count - i <= 3 ? count - i : 2;
      for (let k = 0; k < take; k++) link(sp, convs[i++], 'труба', 'pipe');
      prev = sp;
    }
    feed(src, list, 1);
    notes.push('Складывай всё во входной ящик. В каждом конвейере добавь в фильтр категорию своего ящика и включи конвейер.', 'Трубы тяни инструментом Pipe Tool, адаптер (Storage Adaptor) крепится на ящик.', `Нужно ${total(list)} ϟ (конвейер по 1 ϟ взят по памяти, сверь в игре).`);
  }
  if (topic === 'farm') {
    const src = node(0, 0, 'Источник энергии', 'generator.wind.scrap');
    const water = node(0, 3, 'Бочка с водой', 'water.barrel');
    const pump = node(0, 2, 'Fluid Switch & Pump · до 1 ϟ', 'fluid.switch');
    link(water, pump, 'вода', 'hose');
    const list = [{ col: 0, power: 1, n: pump }], sprinklers = [];
    for (let i = 0; i < count; i++) {
      list.push({ col: i + 1, power: 2, n: node(i + 1, 2, `Лампа ${i + 1} · 2 ϟ`, 'ceilinglight') });
      sprinklers.push(node(i + 1, 4, `Разбрызгиватель ${i + 1}`, 'electric.sprinkler'));
      node(i + 1, 5, `Грядка ${i + 1}`, 'planter.large');
    }
    let prev = pump, i = 0;
    while (i < count) {
      if (count === 1) { link(pump, sprinklers[i++], 'шланг', 'hose'); break; }
      const sp = node(i + 1, 3, 'Fluid Splitter', 'fluid.splitter');
      link(prev, sp, 'шланг', 'hose');
      const take = count - i <= 3 ? count - i : 2;
      for (let k = 0; k < take; k++) link(sp, sprinklers[i++], 'шланг', 'hose');
      prev = sp;
    }
    feed(src, list, 1);
    notes.push(`Нужно ${total(list)} ϟ: насос до 1 ϟ + лампы по 2 ϟ. Расход разбрызгивателей я не учитывал, сверь в игре.`, 'Лампы вешай над грядками, разбрызгиватели ставь так, чтобы вода доставала до грядки. Освещённость и воду проверяй в меню растения.', 'Шланги тянутся инструментом Hose Tool. Насос включи.');
  }
  return { nodes, links, notes };
}

const home = $('w_home'), work = $('w_work'), field = $('w_field'), world = $('w_world');

const place = () => {
  world.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`;
  field.style.backgroundPosition = `${view.x}px ${view.y}px`;
};
const reset = () => { view = { x: 30, y: 30, z: 1 }; place(); };
function draw() {
  const t = TOPICS[topic], { nodes, links, notes } = scheme();
  $('w_title').textContent = t.name;
  $('w_ask').textContent = t.ask;
  $('w_count').textContent = count;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 1); svg.setAttribute('height', 1); svg.style.overflow = 'visible';
  const add = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text) e.textContent = text; svg.append(e); };
  const labels = [];
  for (const { a, b, label, type } of links) {
    const shift = type === 'wire' ? 0 : 24;
    let d, lx, ly;
    if (a.y === b.y) { const y = a.y + H / 2 + shift; d = `M${a.x + W} ${y}H${b.x}`; lx = (a.x + W + b.x) / 2; ly = y - 6; }
    else {
      const down = b.y > a.y, x1 = a.x + W / 2 + shift, x2 = b.x + W / 2 + shift;
      const y1 = a.y + (down ? H : 0), y2 = b.y + (down ? 0 : H), mid = y2 + (down ? -34 : 34) + shift / 2;
      d = `M${x1} ${y1}V${mid}H${x2}V${y2}`; lx = x2; ly = mid - 5;
    }
    add('path', { d, class: 'link ' + type });
    labels.push([lx, ly, label]);
  }
  for (const [x, y, text] of labels) add('text', { x, y, class: 'port' }, text);
  world.replaceChildren(svg, ...nodes.map(n => {
    const box = el('div', '', 'node');
    box.style.left = n.x + 'px'; box.style.top = n.y + 'px';
    box.append(icon(n.short, 40), el('span', n.name));
    if (n.extra !== undefined) {
      const select = el('select');
      select.append(...CATS.map(c => new Option(c, c)));
      select.value = chosen[n.extra];
      select.onchange = () => { chosen[n.extra] = select.value; save('sortCats', chosen); };
      select.onpointerdown = e => e.stopPropagation();
      box.append(select);
    }
    return box;
  }));
  $('w_notes').replaceChildren(...notes.map(n => el('div', '• ' + n)));
}
// карточка раздела: название, кнопка «Схема», ниже «Туториал» (видео плавно раскрывается)
const st = document.createElement('style');
st.textContent = `
.tilebox{display:flex;flex-direction:column;gap:10px;padding:16px;min-width:0}
.tilebox>b{font-size:20px}
.tilebox .go{width:100%}
.tilebox .go.ghost{background:transparent!important;color:var(--acc)!important;border:1px solid var(--acc)!important}
.tilebox.open{grid-column:1/-1}
.tilebox .tut{overflow:hidden;max-height:0;opacity:0;transition:max-height .6s cubic-bezier(.2,.8,.2,1),opacity .5s}
.tilebox.open .tut{max-height:640px;opacity:1}
.tilebox .tut iframe{width:100%;max-width:760px;aspect-ratio:16/9;border:0;border-radius:10px;background:#000;display:block;margin:4px auto 0}
.tilebox .tut .ytl{display:block;text-align:center;margin-top:8px;color:var(--dim);font-size:13px}`;
document.head.append(st);
for (const [id, t] of Object.entries(TOPICS)) {
  const box = el('div', '', 'card tilebox'), tut = el('div', '', 'tut');
  const scheme = Object.assign(el('button', 'Схема', 'go'), { onclick: () => {
    topic = id; count = t.min; home.hidden = true; work.hidden = false; reset(); draw();
  } });
  const guide = Object.assign(el('button', 'Туториал', 'go ghost'), { onclick: () => {
    const open = box.classList.toggle('open');
    if (open && !tut.firstChild) {
      const f = el('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${t.yt}?rel=0`;
      f.allow = 'encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      const a = Object.assign(el('a', 'Не играет? Открыть в браузере', 'ytl'), { href: '#', onclick: e => { e.preventDefault(); window.open('https://www.youtube.com/watch?v=' + t.yt); } });
      tut.append(f, a);
    }
    guide.textContent = open ? 'Скрыть туториал' : 'Туториал';
  } });
  box.append(el('b', t.name), scheme, guide, tut);
  $('w_home').append(box);
}
$('w_back').onclick = () => { home.hidden = false; work.hidden = true; };
$('w_minus').onclick = () => { count = Math.max(TOPICS[topic].min, count - 1); draw(); };
$('w_plus').onclick = () => { count = Math.min(TOPICS[topic].max, count + 1); draw(); };
$('w_reset').onclick = reset;

let drag = null;
field.addEventListener('pointerdown', e => {
  if (e.button > 1) return; // колесо или левая кнопка
  e.preventDefault(); field.setPointerCapture(e.pointerId);
  drag = { x: e.clientX - view.x, y: e.clientY - view.y };
});
field.addEventListener('pointermove', e => { if (drag) { view.x = e.clientX - drag.x; view.y = e.clientY - drag.y; place(); } });
field.addEventListener('pointerup', () => drag = null);
field.addEventListener('pointercancel', () => drag = null);
field.addEventListener('wheel', e => {
  e.preventDefault();
  const r = field.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  const z = Math.min(2.5, Math.max(0.35, view.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
  view.x = mx - (mx - view.x) * z / view.z; view.y = my - (my - view.y) * z / view.z; view.z = z; place();
}, { passive: false });
})();
