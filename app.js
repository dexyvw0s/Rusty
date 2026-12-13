'use strict';
// $, load, save объявлены в index.html
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? '', className: cls || '' });
const btn = (text, fn) => Object.assign(el('button', text, 'go'), { onclick: fn });
const line = (...nodes) => { const d = el('div', '', 'row'); d.append(...nodes); return d; };
const bridge = window.api;
const cfg = load('cfg', { prefix: '!', lang: 'ru', notify: true });
let devices = load('devices', []), players = load('players', []), feed = load('feed', []);
let connected = false, info, mapData, mapImg, team = [], notes = [], markers = [], placing = null;
const afk = {};

// ---------- настройки ----------
for (const k of ['steamKey', 'tgToken', 'prefix', 'lang', 'notify', 'toastTeam']) {
  const i = $('s_' + k), prop = i.type === 'checkbox' ? 'checked' : 'value';
  if (cfg[k] !== undefined) i[prop] = cfg[k];
  i.onchange = () => { cfg[k] = i[prop]; save('cfg', cfg); };
}
for (const k of ['ip', 'port', 'playerId', 'playerToken']) $('c_' + k).value = cfg[k] || '';

// ---------- привязка к серверу ----------
const pairBusy = on => { $('p_reg').disabled = $('p_listen').disabled = on; $('p_stop').disabled = !on; };
async function regState() {
  const s = bridge ? await bridge.pairStatus() : { registered: false };
  $('p_regstate').textContent = s.registered
    ? `✓ Регистрация выполнена${s.steamId ? ` (SteamID: ${s.steamId})` : ''}`
    : 'Регистрация не выполнена';
  return s;
}
function pairRun(mode) {
  if (!bridge) return $('p_log').textContent = 'Привязка работает только в приложении, не в браузере.';
  $('p_log').textContent = ''; pairBusy(true); bridge.pairStart(mode).catch(e => { pairBusy(false); $('p_log').textContent = e.message; });
}
$('p_reg').onclick = () => pairRun('fcm-register');
$('p_listen').onclick = () => pairRun('fcm-listen');
$('p_stop').onclick = () => { bridge?.pairStop(); pairBusy(false); };
pairBusy(false);
regState().then(s => { if (s.registered && !s.listening) pairRun('fcm-listen'); });

// ---------- подключение ----------
const state = t => $('c_state').textContent = t;
const request = data => bridge.request(data);
async function connectServer() {
  if (!bridge) return state('Rust+ работает только в приложении (start.bat), не в браузере.');
  for (const k of ['ip', 'port', 'playerId', 'playerToken']) cfg[k] = $('c_' + k).value.trim();
  save('cfg', cfg); state('Подключаюсь…');
  info = mapData = mapImg = null; team = [];
  try { await bridge.connect(cfg); } catch (e) { state(e.message); }
}
$('c_go').onclick = connectServer;
if (bridge && cfg.ip && cfg.port && cfg.playerId && cfg.playerToken) connectServer();
bridge?.on(async e => {
  if (e.type === 'pairlog') { const l = $('p_log'); if (l.textContent === 'Журнал пуст.') l.textContent = ''; l.textContent = (l.textContent + e.text).slice(-6000); l.scrollTop = l.scrollHeight; }
  if (e.type === 'pairexit') {
    pairBusy(false);
    if (e.mode === 'fcm-register') {
      const s = await regState();
      if (!e.code && s.registered) pairRun('fcm-listen');
    }
    if (e.code) $('p_log').textContent += `\nПроцесс завершился с ошибкой (${e.code}). ${e.mode === 'fcm-register' ? 'Проверьте, что установлен Google Chrome.' : 'Сначала выполните шаг 1.'}`;
  }
  if (e.type === 'paired') {
    for (const k of ['ip', 'port', 'playerId', 'playerToken']) if (e[k]) { $('c_' + k).value = e[k]; cfg[k] = e[k]; }
    save('cfg', cfg);
    if (!$('c_ip').value.trim() || !$('c_port').value.trim()) {
      toast(`Сервер ${e.name || ''} привязан. Впишите IP и порт Rust+ ниже и нажмите «Подключиться»`);
      $('p_log').textContent += '\n⚠ Уведомление пришло без IP и порта. playerId и playerToken заполнены — впишите IP сервера и порт Rust+ (обычно порт игры + 67, например 28015 → 28082; точный — командой app.info в консоли F1) и нажмите «Подключиться».\n';
      $('c_ip').focus();
    } else {
      toast(`Сервер ${e.name || e.ip} привязан, подключаюсь…`);
      await connectServer();
    }
  }
  if (e.type === 'entity') { $('d_id').value = e.id; if (e.name) $('d_name').value = e.name.replace(/\s+/g, '_'); toast('Получено устройство ' + e.id); }
  if (e.type === 'error') state('Ошибка: ' + e.text);
  if (e.type === 'disconnected') { connected = false; state('Отключено'); }
  if (e.type === 'connected') { connected = true; state(e.proxy ? 'Подключено (через прокси Facepunch)' : 'Подключено'); await start(); }
  if (e.type !== 'broadcast') return;
  const { teamMessage, entityChanged } = e.data;
  if (teamMessage) onChat(teamMessage.message);
  if (entityChanged) onEntity(entityChanged.entityId, entityChanged.payload);
});
async function start() {
  try {
    mapData = (await request({ getMap: {} })).map;
    mapImg = new Image(); mapImg.onload = drawMap; mapImg.src = 'data:image/jpeg;base64,' + mapData.jpgImage;
    await poll();
    for (const d of devices) await readDevice(d);
    $('ch_log').textContent = '';
    ((await request({ getTeamChat: {} })).teamChat?.messages || []).forEach(showChat);
  } catch (e) { state('Ошибка: ' + (e.message || e.error)); }
}

// ---------- карта и команда ----------
const CELL = 146.25;
function grid(x, y) {
  let col = Math.floor(x / CELL), name = '';
  do { name = String.fromCharCode(65 + col % 26) + name; col = Math.floor(col / 26) - 1; } while (col >= 0);
  return name + Math.max(0, Math.floor((info.mapSize - y) / CELL));
}
async function poll() {
  if (!connected) return;
  try {
    info = (await request({ getInfo: {} })).info;
    const time = (await request({ getTime: {} })).time;
    const t = (await request({ getTeamInfo: {} })).teamInfo;
    markers = (await request({ getMapMarkers: {} })).mapMarkers?.markers || [];
    watchTeam(t.members || []); team = t.members || []; notes = t.mapNotes || [];
    const h = Math.floor(time.time), m = Math.floor(time.time % 1 * 60);
    $('m_info').textContent = `${info.name} · онлайн ${info.players}/${info.maxPlayers} (очередь ${info.queuedPlayers || 0}) · в игре ${h}:${String(m).padStart(2, '0')}`;
    drawMap();
  } catch (e) { state('Ошибка: ' + (e.message || e.error)); }
}
const MARKS = { 2: 'взрыв', 3: 'магазин', 4: 'чинук', 5: 'карго', 6: 'ящик', 8: 'вертолёт' };
function toPixel(x, y) {
  const c = $('m_canvas'), margin = mapData.oceanMargin;
  return [(margin + x / info.mapSize * (mapData.width - 2 * margin)) * c.width / mapData.width,
          c.height - (margin + y / info.mapSize * (mapData.height - 2 * margin)) * c.height / mapData.height];
}
function drawMap() {
  if (!mapData || !info || !mapImg?.complete) return;
  const c = $('m_canvas'), g = c.getContext('2d');
  c.height = Math.round(c.width * mapData.height / mapData.width);
  g.drawImage(mapImg, 0, 0, c.width, c.height);
  g.font = '12px Consolas';
  const dot = (x, y, color, text) => { const [px, py] = toPixel(x, y); g.fillStyle = color; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill(); g.fillText(text, px + 8, py + 4); };
  if ($('l_grid').checked) {
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.fillStyle = '#000';
    for (let x = 0; x < info.mapSize; x += CELL) for (let y = info.mapSize; y > 0; y -= CELL) {
      const [px, py] = toPixel(x, y), [qx, qy] = toPixel(x + CELL, y - CELL);
      g.strokeRect(px, py, qx - px, qy - py); g.fillText(grid(x + 1, y - 1), px + 2, py + 12);
    }
  }
  if ($('l_mon').checked) for (const m of mapData.monuments || []) dot(m.x, m.y, '#fff', m.token.replace(/_(display_name|monument_name)/, '').replace(/_/g, ' '));
  if ($('l_mark').checked) {
    for (const m of markers) if (MARKS[m.type]) dot(m.x, m.y, '#ffd23d', MARKS[m.type]);
    for (const n of notes) dot(n.x, n.y, '#c77dff', 'метка');
  }
  if ($('l_team').checked) for (const p of team) dot(p.x, p.y, !p.isAlive ? '#ff3d7f' : p.isOnline ? '#2ff3ff' : '#777', p.name);
  if ($('l_dev').checked) for (const d of devices) if (d.pos) dot(d.pos.x, d.pos.y, '#4dff88', d.name);
}
document.querySelectorAll('#map input').forEach(i => i.onchange = drawMap);
$('m_canvas').onclick = e => {
  if (!placing || !mapData || !info) return;
  const c = $('m_canvas'), r = c.getBoundingClientRect(), m = mapData.oceanMargin;
  const ix = (e.clientX - r.left) / r.width * mapData.width, iy = (e.clientY - r.top) / r.height * mapData.height;
  placing.pos = { x: (ix - m) / (mapData.width - 2 * m) * info.mapSize, y: (mapData.height - iy - m) / (mapData.height - 2 * m) * info.mapSize };
  placing = null; save('devices', devices); drawMap();
};

// ---------- чат и бот ----------
const TEXT = {
  ru: { join: n => `${n} зашёл`, leave: n => `${n} вышел`, afk: n => `${n} в АФК`, back: n => `${n} вернулся из АФК`, died: (n, g) => `${n} погиб в ${g}`,
    time: (now, what, m) => `Сейчас ${now}. До ${what ? 'ночи' : 'рассвета'} примерно ${m} мин`, pop: (a, b, q) => `Онлайн ${a}/${b}, очередь ${q}`,
    timer: m => `Таймер на ${m} мин`, done: t => `Таймер: ${t}`, on: n => `${n}: включено`, off: n => `${n}: выключено`, none: 'Нет такого устройства', seen: n => `${n} в сети` },
  en: { join: n => `${n} connected`, leave: n => `${n} disconnected`, afk: n => `${n} is AFK`, back: n => `${n} is back`, died: (n, g) => `${n} died at ${g}`,
    time: (now, what, m) => `It is ${now}. About ${m} min until ${what ? 'night' : 'dawn'}`, pop: (a, b, q) => `Online ${a}/${b}, queue ${q}`,
    timer: m => `Timer set: ${m} min`, done: t => `Timer: ${t}`, on: n => `${n}: on`, off: n => `${n}: off`, none: 'No such device', seen: n => `${n} is online` }
};
const T = () => TEXT[cfg.lang] || TEXT.ru;
let queue = Promise.resolve();
function say(message) { // не чаще сообщения в 2 секунды, чтобы сервер не отключил
  if (!connected) return;
  queue = queue.then(() => request({ sendTeamMessage: { message: message.slice(0, 128) } })).catch(() => {}).then(() => new Promise(r => setTimeout(r, 2000)));
}
function event(text) {
  if (cfg.notify) say(text);
  if (cfg.toastTeam) toast(text);
}
function watchTeam(members) {
  for (const p of members) {
    const old = team.find(o => o.steamId === p.steamId), a = afk[p.steamId] ||= { since: Date.now(), x: p.x, y: p.y };
    if (Math.hypot(p.x - a.x, p.y - a.y) > 1 || !p.isOnline || !p.isAlive) {
      if (a.away && p.isOnline && p.isAlive) event(T().back(p.name));
      Object.assign(a, { since: Date.now(), x: p.x, y: p.y, away: false });
    }
    const away = !a.away && Date.now() - a.since > 5 * 60000;
    if (away) a.away = true;
    if (!old) continue;
    if (p.isOnline !== old.isOnline) event(p.isOnline ? T().join(p.name) : T().leave(p.name));
    if (old.isAlive && !p.isAlive) event(T().died(p.name, grid(p.x, p.y)));
    if (away) event(T().afk(p.name));
  }
}
function showChat(m) {
  const log = $('ch_log'); log.append(el('div', `${m.name}: ${m.message}`)); log.scrollTop = log.scrollHeight;
}
async function onChat(m) {
  showChat(m);
  if (!m.message.startsWith(cfg.prefix || '!')) return;
  const [cmd, ...args] = m.message.slice((cfg.prefix || '!').length).trim().split(/\s+/);
  try {
    if (cmd === 'time') {
      const t = (await request({ getTime: {} })).time, day = t.time >= t.sunrise && t.time < t.sunset;
      const hours = ((day ? t.sunset : t.sunrise) - t.time + 24) % 24;
      say(T().time(`${Math.floor(t.time)}:${String(Math.floor(t.time % 1 * 60)).padStart(2, '0')}`, day, Math.round(hours / 24 * t.dayLengthMinutes)));
    } else if (cmd === 'pop') {
      const i = (await request({ getInfo: {} })).info; say(T().pop(i.players, i.maxPlayers, i.queuedPlayers || 0));
    } else if (cmd === 'timer') {
      const min = Number(args[0]);
      if (min > 0 && min <= 1440) { say(T().timer(min)); setTimeout(() => say(T().done(args.slice(1).join(' ') || min)), min * 60000); }
    } else if (cmd === 'on' || cmd === 'off') {
      const name = args.join(' ').toLowerCase();
      const list = devices.filter(d => d.type === 1 && [d.name, d.group].some(n => n?.toLowerCase() === name));
      if (!list.length) return say(T().none);
      for (const d of list) await setSwitch(d, cmd === 'on');
      say(T()[cmd](args.join(' ')));
    } else if (cmd === 'help') say(['time', 'pop', 'timer 5', 'on name', 'off name'].map(c => cfg.prefix + c).join(', '));
  } catch (e) { state('Ошибка: ' + (e.message || e.error)); }
}
$('ch_send').onclick = () => { const t = $('ch_text').value.trim(); if (t) { say(t); $('ch_text').value = ''; } };
$('ch_text').onkeydown = e => e.key === 'Enter' && $('ch_send').click();

// ---------- электрика ----------
const KIND = { 1: 'переключатель', 2: 'сигнализация', 3: 'хранилище' };
async function readDevice(d) {
  if (!connected) return;
  try {
    const i = (await request({ entityId: d.id, getEntityInfo: {} })).entityInfo;
    Object.assign(d, { type: i.type, value: !!i.payload?.value, items: i.payload?.items || [], error: '' });
  } catch (e) { d.error = e.message || e.error || 'не найдено'; }
  save('devices', devices); drawDevices();
}
async function setSwitch(d, value) {
  await request({ entityId: d.id, setEntityValue: { value } });
  d.value = value; save('devices', devices); drawDevices();
}
function onEntity(id, payload) {
  const d = devices.find(x => String(x.id) === String(id));
  if (!d) return;
  d.value = !!payload.value;
  if (d.type === 3) d.items = payload.items || [];
  if (d.type === 2 && d.value) alarm(`${d.name}${d.pos && info ? ' (' + grid(d.pos.x, d.pos.y) + ')' : ''}`);
  save('devices', devices); drawDevices();
}
function drawDevices() {
  const box = $('d_list'); box.textContent = '';
  for (const d of [...devices].sort((a, b) => (a.group || '').localeCompare(b.group || ''))) {
    const card = el('div', '', 'card');
    card.append(el('b', `${d.group ? d.group + ' / ' : ''}${d.name} `), el('span', `${KIND[d.type] || 'не проверено'} · ${d.id} ${d.error || ''}`));
    if (d.type === 1) card.append(' ', btn(d.value ? 'Выключить' : 'Включить', () => setSwitch(d, !d.value).catch(e => state(e.message))));
    card.append(' ', btn('На карту', () => { placing = d; document.querySelector('[data-t=map]').click(); }), ' ',
      btn('Убрать', () => { devices = devices.filter(x => x !== d); save('devices', devices); drawDevices(); }));
    if (d.type === 3) for (const it of d.items || []) card.append(el('div', `${(typeof byId !== 'undefined' && byId[it.itemId]?.name) || 'предмет #' + it.itemId} × ${it.quantity}`));
    box.append(card);
  }
}
$('d_add').onclick = async () => {
  const id = Number($('d_id').value), name = $('d_name').value.trim();
  if (!id || !name || devices.some(d => d.id === id)) return;
  const d = { id, name, group: $('d_group').value.trim() };
  devices.push(d); save('devices', devices); drawDevices(); await readDevice(d);
};

// ---------- всплывающие уведомления ----------
const spot = () => cfg.toastPos || { x: 1, y: 1 };
const LOOKS = {
  hud: { name: 'Нано HUD', bg: '#07151a', fg: '#c9fbff', border: '#2ff3ff', glow: '#2ff3ff', radius: 0, font: 'mono', icon: '◈' },
  alarm: { name: 'Тревога', bg: '#1a0710', fg: '#ffd6e4', border: '#ff3d7f', glow: '#ff3d7f', radius: 0, font: 'mono', icon: '⚠' },
  matrix: { name: 'Матрица', bg: '#020b04', fg: '#8dff9d', border: '#31ff5a', glow: '#31ff5a', radius: 0, font: 'mono', icon: '▮' },
  soft: { name: 'Мягкий', bg: '#17212b', fg: '#e8f1f5', border: '#4a6073', glow: '#4a6073', radius: 14, font: 'sans', icon: '●' },
  ice: { name: 'Лёд', bg: '#10303c', fg: '#eaffff', border: '#9fe9ff', glow: '#9fe9ff', radius: 16, font: 'sans', icon: '❄' }
};
const look = () => {
  const L = { ...(LOOKS[cfg.toastStyle] || LOOKS.hud), scale: Math.min(1.8, Math.max(.7, Number(cfg.toastScale) || 1)) };
  if (/^#[0-9a-f]{6}$/i.test(cfg.toastColor || '')) L.border = L.glow = cfg.toastColor;
  return L;
};
function makeToast(text, inline) {
  const L = look(), t = el('div', `${L.icon} ${text}`, 'toast');
  Object.assign(t.style, { width: 300 * L.scale + 'px', padding: 12 * L.scale + 'px', background: L.bg, color: L.fg, border: `1px solid ${L.border}`,
    borderRadius: L.radius + 'px', boxShadow: `0 0 ${18 * L.scale}px ${L.glow}66`, fontSize: 14 * L.scale + 'px',
    fontFamily: L.font === 'mono' ? 'Consolas,monospace' : '"Segoe UI",sans-serif' });
  if (inline) t.style.position = 'static';
  return t;
}
function toast(text) {
  const p = spot(), n = document.querySelectorAll('.toast:not([data-prev])').length, L = look();
  const t = makeToast(text), step = 64 * L.scale;
  t.style.left = `calc((100vw - ${300 * L.scale}px) * ${p.x})`;
  t.style.top = `calc((100vh - ${60 * L.scale}px) * ${p.y} ${p.y > .5 ? '-' : '+'} ${n * step}px)`;
  document.body.append(t); setTimeout(() => t.remove(), 6000);
  bridge?.popup(text, p, L);
}
function drawPreview() {
  const t = makeToast('Так будет выглядеть уведомление', true);
  t.dataset.prev = '1'; t.style.animation = 'none';
  $('n_prev').replaceChildren(t);
  $('n_scale_v').textContent = Math.round(look().scale * 100) + '%';
}
$('n_style').replaceChildren(...Object.entries(LOOKS).map(([k, v]) => new Option(v.name, k)));
$('n_style').value = LOOKS[cfg.toastStyle] ? cfg.toastStyle : 'hud';
$('n_scale').value = Math.round(look().scale * 100);
$('n_color').value = /^#[0-9a-f]{6}$/i.test(cfg.toastColor || '') ? cfg.toastColor : LOOKS[$('n_style').value].border;
$('n_style').onchange = () => { cfg.toastStyle = $('n_style').value; delete cfg.toastColor; $('n_color').value = LOOKS[cfg.toastStyle].border; save('cfg', cfg); drawPreview(); };
$('n_scale').oninput = () => { cfg.toastScale = $('n_scale').value / 100; save('cfg', cfg); drawPreview(); };
$('n_color').oninput = () => { cfg.toastColor = $('n_color').value; save('cfg', cfg); drawPreview(); };
$('n_reset').onclick = () => { delete cfg.toastColor; $('n_color').value = look().border; save('cfg', cfg); drawPreview(); };
drawPreview();
const drawSpot = () => Object.assign($('n_dot').style, { left: `calc((100% - 70px) * ${spot().x})`, top: `calc((100% - 22px) * ${spot().y})` });
$('n_screen').onclick = e => {
  const r = $('n_screen').getBoundingClientRect(), fit = (v, size, dot) => Math.min(1, Math.max(0, (v - dot / 2) / (size - dot)));
  cfg.toastPos = { x: fit(e.clientX - r.left, r.width, 70), y: fit(e.clientY - r.top, r.height, 22) };
  save('cfg', cfg); drawSpot(); toast('Уведомления будут здесь');
};
$('n_test').onclick = () => toast('Пример уведомления');
drawSpot();

// ---------- тревоги ----------
async function telegram(method, params = {}) {
  return bridge.http(`https://api.telegram.org/bot${cfg.tgToken}/${method}?${new URLSearchParams(params)}`);
}
function sound() {
  const own = load('sound', null);
  own ? new Audio(own).play().catch(beep) : beep();
}
function notify(text) {
  toast(text);
  if (cfg.tgToken && cfg.tgChat) telegram('sendMessage', { chat_id: cfg.tgChat, text: 'Rusty: ' + text }).catch(() => $('tg_state').textContent = 'Telegram: сообщение не отправлено');
}
function alarm(name) {
  feed.unshift(`${new Date().toLocaleString('ru')} — ${name}`); feed = feed.slice(0, 50); save('feed', feed); drawFeed();
  sound(); notify('Тревога: ' + name);
}
const drawFeed = () => { $('a_feed').textContent = ''; feed.forEach(f => $('a_feed').append(el('div', f))); };
$('a_test').onclick = () => alarm('проверка');
$('a_file').onchange = e => {
  const f = e.target.files[0];
  if (!f || f.size > 2e6) return $('tg_state').textContent = 'Звук должен быть меньше 2 МБ';
  const r = new FileReader(); r.onload = () => save('sound', r.result); r.readAsDataURL(f);
};
$('tg_link').onclick = async () => {
  if (!bridge || !cfg.tgToken) return $('tg_state').textContent = 'Нужны приложение и токен бота';
  const code = String(Math.floor(100000 + Math.random() * 900000));
  $('tg_state').textContent = `Отправьте своему боту код ${code} (жду 60 секунд)`;
  try {
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 3000));
      const hit = (await telegram('getUpdates', { offset: -20 })).result.find(u => u.message?.text?.trim() === code);
      if (hit) { cfg.tgChat = hit.message.chat.id; save('cfg', cfg); notify('Telegram привязан'); return $('tg_state').textContent = 'Привязано'; }
    }
    $('tg_state').textContent = 'Код не пришёл, попробуйте ещё раз';
  } catch (e) { $('tg_state').textContent = 'Ошибка Telegram: проверьте токен'; }
};
window.onRot = t => { sound(); notify('Сгнило: ' + t.name); say('Сгнило: ' + t.name); };

// ---------- трекер ----------
const day = () => new Date().toLocaleDateString('sv');
async function track() {
  if (!bridge || !cfg.steamKey || !players.length) return;
  try {
    const list = [];
    for (let i = 0; i < players.length; i += 100) {
      const ids = players.slice(i, i + 100).map(p => p.id).join(',');
      list.push(...(await bridge.http(`https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${encodeURIComponent(cfg.steamKey)}&steamids=${ids}`)).response.players);
    }
    for (const p of players) {
      const s = list.find(x => x.steamid === p.id);
      if (!s) continue;
      const online = s.personastate > 0 || !!s.gameid, now = Date.now();
      if (p.nicks.at(-1) !== s.personaname) p.nicks.push(s.personaname);
      if (online && p.online === false) {
        const text = T().seen(`${p.group ? '[' + p.group + '] ' : ''}${s.personaname}`);
        say(text); if (cfg.toastTeam) toast(text);
      }
      // считаем только время игры в Rust (appid 252490)
      const inRust = s.gameid === '252490';
      if (inRust && p.last && p.inRust && now - p.last < 150000) p.days[day()] = (p.days[day()] || 0) + (now - p.last);
      Object.assign(p, { online, inRust, last: now, server: s.gameserverip || '' });
    }
    save('players', players); drawPlayers(); $('t_state').textContent = 'Обновлено ' + new Date().toLocaleTimeString('ru');
  } catch (e) { $('t_state').textContent = 'Steam не ответил: проверьте ключ'; }
}
function drawPlayers() {
  const box = $('t_list'); box.textContent = '';
  for (const p of [...players].sort((a, b) => (a.group || '').localeCompare(b.group || ''))) {
    const card = el('div', '', 'card');
    card.append(el('b', `${p.group ? '[' + p.group + '] ' : ''}${p.nicks.at(-1) || p.id} `),
      el('span', p.inRust ? `в Rust ${p.server}` : p.online ? 'в сети' : 'не в сети или профиль скрыт'),
      el('div', 'Ники: ' + p.nicks.join(' → ')));
    for (const [d, ms] of Object.entries(p.days).slice(-7)) card.append(el('div', `${d}: ${Math.round(ms / 60000)} мин в Rust`));
    const note = Object.assign(el('input'), { value: p.note || '', placeholder: 'Заметка' });
    note.onchange = () => { p.note = note.value; save('players', players); };
    card.append(note, ' ', btn('Убрать', () => { players = players.filter(x => x !== p); save('players', players); drawPlayers(); }));
    box.append(card);
  }
}
$('t_add').onclick = () => {
  const id = $('t_id').value.trim();
  if (!/^7656\d{13}$/.test(id)) return $('t_state').textContent = 'SteamID64 — 17 цифр, начинается с 7656';
  if (!players.some(p => p.id === id)) players.push({ id, group: $('t_group').value.trim(), nicks: [], days: {} });
  save('players', players); drawPlayers(); track();
};

// ---------- камеры ----------
const CAMS = {
  'Airfield': 'AIRFIELDHELIPAD', 'Bandit Camp': 'CASINO TOWNWEAPONS', 'Dome': 'DOME1 DOMETOP',
  'Cargo Ship': 'CARGOBRIDGE CARGODECK CARGOSTERN CARGOHOLD1 CARGOHOLD2',
  'Ferry Terminal': 'COBALT1 FERRYDOCK FERRYPARKING FERRYUTILITIES FERRYLOGISTICS',
  'Small Oil Rig': 'OILRIG1HELI OILRIG1DOCK OILRIG1L1 OILRIG1L2 OILRIG1L3 OILRIG1L4',
  'Large Oil Rig': 'OILRIG2HELI OILRIG2DOCK OILRIG2EXHAUST OILRIG2L1 OILRIG2L2 OILRIG2L3A OILRIG2L3B OILRIG2L4 OILRIG2L5 OILRIG2L6A OILRIG2L6B OILRIG2L6C OILRIG2L6D',
  'Missile Silo': 'SILOEXIT1 SILOEXIT2 SILOMISSILE SILOSHIPPING SILOTOWER',
  'Outpost': 'COMPOUNDSTREET COMPOUNDMUSIC COMPOUNDCRUDE COMPOUNDCHILL',
  'Radtown': 'RADTOWNHOUSE RADTOWNSBL RADTOWNAPARTMENTS'
};
for (const [place, codes] of Object.entries(CAMS)) {
  const card = el('div', '', 'card'); card.append(el('b', place), el('br'));
  for (const code of codes.split(' ')) {
    const b = btn(code, () => navigator.clipboard.writeText(code).then(() => { b.textContent = 'Скопировано'; setTimeout(() => b.textContent = code, 900); }));
    card.append(b, ' ');
  }
  $('cam_list').append(card);
}

drawDevices(); drawPlayers(); drawFeed();
setInterval(poll, 10000); setInterval(track, 60000); track();
