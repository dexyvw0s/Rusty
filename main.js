const { app, BrowserWindow, ipcMain, screen, shell, net, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const dgram = require('dgram');
const dns = require('dns').promises;
let win, rust;

function a2sPacket(host, port, payload, timeoutMs = 2500) {
  return new Promise(resolve => {
    const sock = dgram.createSocket('udp4');
    let done = false;
    const finish = val => { if (!done) { done = true; clearTimeout(timer); try { sock.close(); } catch {} resolve(val); } };
    const timer = setTimeout(() => finish(null), timeoutMs);
    sock.on('error', () => finish(null));
    sock.on('message', msg => {
      if (msg.length >= 9 && msg[4] === 0x41) {
        sock.send(Buffer.concat([payload.slice(0, 5), payload.length > 9 ? payload.slice(5) : Buffer.alloc(0), msg.slice(5, 9)]), port, host);
        return;
      }
      finish(msg);
    });
    sock.send(payload, port, host);
  });
}

function parseA2sInfo(msg) {
  if (!msg || msg.length < 10 || msg[4] !== 0x49) return null;
  let off = 6;
  const readStr = () => { const end = msg.indexOf(0, off); if (end < 0) return ''; const s = msg.toString('utf8', off, end); off = end + 1; return s; };
  const name = readStr(), map = readStr(); readStr(); readStr();
  if (off + 4 > msg.length) return { name, map, players: null, max: null };
  off += 2; // appId
  return { name, map, players: msg.readUInt8(off), max: msg.readUInt8(off + 1) };
}

function parseA2sRules(msg) {
  if (!msg || msg.length < 7 || msg[4] !== 0x45) return {};
  const count = msg.readUInt16LE(5), out = {};
  let off = 7;
  for (let i = 0; i < count && off < msg.length; i++) {
    const kEnd = msg.indexOf(0, off); if (kEnd < 0) break;
    const k = msg.toString('utf8', off, kEnd); off = kEnd + 1;
    const vEnd = msg.indexOf(0, off); if (vEnd < 0) break;
    out[k] = msg.toString('utf8', off, vEnd); off = vEnd + 1;
  }
  return out;
}

async function queryRustServer(host, port) {
  const infoReq = Buffer.from([0xFF, 0xFF, 0xFF, 0xFF, 0x54, ...Buffer.from('Source Engine Query\0')]);
  const rulesReq = Buffer.from([0xFF, 0xFF, 0xFF, 0xFF, 0x56, 0xFF, 0xFF, 0xFF, 0xFF]);
  const [infoMsg, rulesMsg] = await Promise.all([a2sPacket(host, port, infoReq), a2sPacket(host, port, rulesReq)]);
  const info = parseA2sInfo(infoMsg);
  if (!info) return null;
  const rules = parseA2sRules(rulesMsg);
  return {
    attributes: {
      name: info.name, ip: host, port, players: info.players, maxPlayers: info.max,
      details: {
        map: info.map, src: 'a2s',
        rust_world_seed: rules['world.seed'] || null,
        rust_world_size: rules['world.size'] || null,
        map_image_url: rules.map_image_url || null
      }
    }
  };
}


// ---- список игроков сервера (A2S_PLAYER), с поддержкой ответов из нескольких пакетов ----
function parsePlayers(m) {
  const out = []; let off = 6;
  while (off + 2 < m.length) {
    off++; // индекс игрока
    const end = m.indexOf(0, off); if (end < 0) break;
    const name = m.toString('utf8', off, end); off = end + 1;
    if (off + 8 > m.length) break;
    const duration = m.readFloatLE(off + 4); off += 8;
    if (name) out.push({ name, duration });
  }
  return out;
}
function a2sPlayers(host, port, timeoutMs = 4000) {
  return new Promise(resolve => {
    const sock = dgram.createSocket('udp4'), frags = new Map();
    let done = false;
    const finish = v => { if (!done) { done = true; clearTimeout(timer); try { sock.close(); } catch {} resolve(v); } };
    const timer = setTimeout(() => finish(null), timeoutMs);
    const req = ch => Buffer.concat([Buffer.from([0xFF, 0xFF, 0xFF, 0xFF, 0x55]), ch]);
    const handle = m => {
      if (m.length < 5 || m.readInt32LE(0) !== -1) return;
      if (m[4] === 0x41) sock.send(req(m.slice(5, 9)), port, host);
      else if (m[4] === 0x44) finish(parsePlayers(m));
    };
    sock.on('error', () => finish(null));
    sock.on('message', msg => {
      if (msg.length < 5) return;
      if (msg.readInt32LE(0) === -2) {
        const id = msg.readUInt32LE(4), total = msg[8], num = msg[9];
        if (id & 0x80000000) return finish(null); // сжатые пакеты не поддерживаем
        let f = frags.get(id); if (!f) { f = { total, parts: [] }; frags.set(id, f); }
        f.parts[num] = msg.slice(12);
        if (f.parts.filter(Boolean).length === f.total) handle(Buffer.concat(f.parts));
      } else handle(msg);
    });
    sock.send(req(Buffer.from([0xFF, 0xFF, 0xFF, 0xFF])), port, host);
  });
}

async function searchServersFree(rawQuery) {
  const q = String(rawQuery || '').trim().replace(/^connect\s+/i, '');
  const doFetch = net?.fetch ? net.fetch.bind(net) : fetch;
  const hostPort = q.match(/^([a-z0-9.-]+\.[a-z0-9-]+)(?::(\d+))?$/i);
  if (hostPort) {
    let ip = hostPort[1];
    if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip)) {
      try { ip = (await dns.lookup(ip)).address; } catch {}
    }
    const p = Number(hostPort[2]);
    const ports = p > 0 ? [p, p + 1] : [28015, 28016, 28017, 28020, 28025];
    const hits = (await Promise.all(ports.map(pt => queryRustServer(ip, pt)))).filter(Boolean);
    if (hits.length) return { data: hits };
  }
  const r = await doFetch('https://just-wiped.net/rust_servers?q=' + encodeURIComponent(q), {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const html = await r.text();
  const ids = [];
  for (const m of html.matchAll(/href="\/rust_servers\/(\d+)"[^>]*>([^<]+)<\/a>/g)) {
    if (!ids.some(x => x.id === m[1])) ids.push({ id: m[1], name: m[2].trim() });
    if (ids.length >= 6) break;
  }
  const details = await Promise.all(ids.map(async s => {
    try {
      const dr = await doFetch('https://just-wiped.net/rust_servers/' + s.id, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
      });
      if (!dr.ok) return null;
      const dt = await dr.text();
      const conn = dt.match(/connect\s+([\w.-]+):(\d+)/i);
      const seed = dt.match(/seed[^0-9]{0,20}(\d{4,})/i)?.[1];
      const size = dt.match(/size[^0-9]{0,20}(\d{4})/i)?.[1];
      const rmRef = dt.match(/rustmaps\.com\/(?:[a-z]{2}\/)?map\/([0-9a-f]{32}|\d{3,4}_\d+)/i)?.[1] || null;
      if (conn) {
        const live = await queryRustServer(conn[1], Number(conn[2]));
        if (live) { if (rmRef) live.attributes.details.rust_maps = { url: 'https://rustmaps.com/map/' + rmRef }; return live; }
      }
      return {
        attributes: {
          name: s.name, ip: conn?.[1] || '', port: conn ? Number(conn[2]) : '', players: null, maxPlayers: null,
          details: { map: 'Procedural Map', src: 'jw', rust_world_seed: seed || null, rust_world_size: size || null, rust_maps: rmRef ? { url: 'https://rustmaps.com/map/' + rmRef } : undefined }
        }
      };
    } catch { return null; }
  }));
  return { data: details.filter(Boolean) };
}
// protobuf возвращает 64-битные числа и байты объектами - приводим к простым типам
const plain = o => JSON.parse(JSON.stringify(o, function (k, v) {
  const raw = this[k];
  if (raw && raw.constructor && raw.constructor.name === 'Long') return raw.toString();
  if (raw instanceof Uint8Array) return Buffer.from(raw).toString('base64');
  return v;
}));
const emit = e => win && !win.isDestroyed() && win.webContents.send('rust', e);

let connectTimer = null;
function openRust(c, useProxy) {
  const RustPlus = require('@liamcottle/rustplus.js');
  clearTimeout(connectTimer);
  if (rust) { rust.removeAllListeners(); rust.on('error', () => {}); rust.disconnect(); }
  const client = new RustPlus(c.ip, c.port, c.playerId, c.playerToken, useProxy);
  rust = client;
  let opened = false, fellBack = false;
  const fallback = reason => {
    if (rust !== client || opened || fellBack || useProxy) return false;
    fellBack = true;
    clearTimeout(connectTimer);
    emit({ type: 'pairlog', text: `⟳ Прямое подключение (${c.ip}:${c.port}) не удалось (${reason}), пробую через прокси Facepunch...\n` });
    openRust(c, true);
    return true;
  };
  if (!useProxy) connectTimer = setTimeout(() => fallback('таймаут'), 5000);
  client.on('connected', () => {
    if (rust !== client) return;
    opened = true; clearTimeout(connectTimer);
    emit({ type: 'connected', proxy: useProxy });
  });
  client.on('disconnected', () => {
    if (rust !== client) return;
    clearTimeout(connectTimer);
    if (!fallback('разрыв')) emit({ type: 'disconnected' });
  });
  client.on('error', e => {
    if (rust !== client) return;
    clearTimeout(connectTimer);
    const msg = String(e.message || e);
    if (!fallback(msg)) emit({ type: 'error', text: msg });
  });
  client.on('message', m => rust === client && m.broadcast && emit({ type: 'broadcast', data: plain(m.broadcast) }));
  client.connect();
}

ipcMain.handle('connect', (_, raw) => {
  let ip = String(raw?.ip || '').trim().replace(/^connect\s+/i, '');
  let port = Number(raw?.port);
  const hostPort = ip.match(/^([^:\s]+):(\d+)$/);
  if (hostPort && !port) { ip = hostPort[1]; port = Number(hostPort[2]); }
  const playerId = String(raw?.playerId || '').trim();
  const playerToken = Number(raw?.playerToken);
  if (!ip || !Number.isFinite(port) || port <= 0 || !playerId || !Number.isFinite(playerToken)) {
    throw new Error('Заполните IP, порт, playerId и playerToken');
  }
  openRust({ ip, port, playerId, playerToken }, false);
});
ipcMain.handle('request', async (_, data) => {
  if (!rust) throw new Error('Нет подключения');
  return plain(await rust.sendRequestAsync(data));
});
ipcMain.handle('http', async (_, url) => {
  const u = new URL(url);
  if (u.protocol !== 'https:') throw new Error('Адрес запрещён');
  // Карта: RustMaps (ключ передаётся во фрагменте #key=..., в сам адрес не попадает), BattleMetrics, поиск видео YouTube
  const doFetch = net?.fetch ? net.fetch.bind(net) : fetch;
  if (u.hostname === 'api.rustmaps.com') {
    const key = new URLSearchParams(u.hash.replace(/^#/, '')).get('key') || '';
    u.hash = '';
    const r = await doFetch(u, { headers: { 'X-API-Key': key, Accept: 'application/json' } });
    let body = null; try { body = await r.json(); } catch {}
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; e.retry = r.headers.get('retry-after'); e.body = body; throw Object.assign(e, { message: 'HTTP ' + r.status + (body?.meta?.errors?.length ? ': ' + body.meta.errors.join('; ') : '') }); }
    return body;
  }
  if (u.hostname === 'api.battlemetrics.com' && u.pathname.startsWith('/servers')) {
    return searchServersFree(u.searchParams.get('filter[search]') || '');
  }
  if (u.hostname === 'a2s.rusty' && u.pathname === '/players') {
    const ip = u.searchParams.get('ip') || '', port = Number(u.searchParams.get('port'));
    if (!/^[\d.]+$/.test(ip) || !(port > 0 && port < 65536)) throw new Error('Неверный адрес сервера');
    const players = await a2sPlayers(ip, port);
    if (!players) throw new Error('Сервер не ответил');
    return { players };
  }
  if (u.hostname === 'www.youtube.com' && u.pathname === '/results') {
    const r = await fetch(u, { headers: { 'Accept-Language': 'en-US,en;q=0.9', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = await r.text(), ids = [];
    for (const m of t.matchAll(/"videoRenderer":\{"videoId":"([\w-]{11})"/g)) if (!ids.includes(m[1])) ids.push(m[1]);
    return { ids: ids.slice(0, 6) };
  }
  const data = u.hostname === 'raw.githubusercontent.com' && u.pathname.startsWith('/bobosneefdev/rust-items-json/');
  if (!(data || ['api.telegram.org', 'api.steampowered.com'].includes(u.hostname))) throw new Error('Адрес запрещён');
  const r = await fetch(u);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
});
const popups = new Set();
// ---- привязка к серверу Rust+: регистрация через Chrome CLI и прямое прослушивание FCM ----
let pairProc = null, fcmClient = null, fcmKeepAlive = null;
const pairConfig = () => path.join(app.getPath('userData'), 'rustplus.config.json');
const readPairCfg = () => { try { return JSON.parse(fs.readFileSync(pairConfig(), 'utf8')); } catch { return {}; } };
const writePairCfg = patch => {
  try { fs.writeFileSync(pairConfig(), JSON.stringify({ ...readPairCfg(), ...patch }, null, 2), 'utf8'); } catch {}
};
const getSteamId = token => {
  try {
    const part = String(token || '').split('.')[0];
    return part ? (JSON.parse(Buffer.from(part, 'base64').toString('utf8')).steamId || '') : '';
  } catch { return ''; }
};
function stopPair() {
  clearInterval(fcmKeepAlive); fcmKeepAlive = null;
  if (fcmClient) { fcmClient.removeAllListeners(); fcmClient.destroy(); fcmClient = null; }
  if (pairProc) { pairProc.removeAllListeners('exit'); pairProc.kill(); pairProc = null; }
}
function flattenPush(obj, out = {}, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 3) return out;
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string' && v.trim().startsWith('{')) {
      try { flattenPush(JSON.parse(v), out, depth + 1); } catch {}
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      flattenPush(v, out, depth + 1);
    }
    if (v !== undefined && v !== null && typeof v !== 'object') out[k] = v;
  }
  return out;
}
function handlePushData(data) {
  const obj = data?.object || data;
  const map = {};
  for (const entry of obj?.appData || []) if (entry?.key) map[entry.key] = entry.value;
  if (obj?.persistentId) {
    const prev = Array.isArray(readPairCfg().persistent_ids) ? readPairCfg().persistent_ids : [];
    if (!prev.includes(obj.persistentId)) writePairCfg({ persistent_ids: [...prev, obj.persistentId].slice(-50) });
  }
  const p = flattenPush({ ...map, ...(typeof data?.notification === 'object' ? data.notification : {}) });
  try {
    const logPath = path.join(app.getPath('userData'), 'push.debug.log');
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${JSON.stringify({ map, notif: data?.notification || null })}\n`);
  } catch {}
  emit({ type: 'pairlog', text: `[${new Date().toLocaleTimeString('ru')}] Уведомление: ${p.title || p.name || p.type || 'Rust+'}\n` });
  if (p.playerId && p.playerToken && (p.type === 'server' || (p.ip && p.port))) {
    emit({ type: 'pairlog', text: `✓ Получен сервер: ${p.ip && p.port ? p.ip + ':' + p.port : '(адрес не указан в уведомлении)'}${p.name ? ' (' + p.name + ')' : ''}\n` });
    emit({ type: 'paired', ip: p.ip ? String(p.ip) : '', port: p.port ? String(p.port) : '', playerId: String(p.playerId), playerToken: String(p.playerToken), name: String(p.name || '') });
  } else if (p.entityId) {
    emit({ type: 'pairlog', text: `✓ Получено устройство: ${p.entityId}${p.entityName || p.name ? ' (' + (p.entityName || p.name) + ')' : ''}\n` });
    emit({ type: 'entity', id: String(p.entityId), name: String(p.entityName || p.name || '') });
  } else {
    emit({ type: 'pairlog', text: `ℹ Данные уведомления (не привязка): ${JSON.stringify(p).slice(0, 260)}\n` });
  }
}
async function registerPush(cfg) {
  const body = JSON.stringify({ AuthToken: cfg.rustplus_auth_token, DeviceId: 'rustplus.js', PushKind: 3, PushToken: cfg.expo_push_token });
  const doFetch = net?.fetch ? net.fetch.bind(net) : fetch;
  let lastErr;
  for (let i = 0; i < 2; i++) {
    try {
      return await doFetch('https://companion-rust.facepunch.com:443/api/push/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      });
    } catch (e) {
      lastErr = e;
      await new Promise(r => setTimeout(r, 800));
    }
  }
  throw lastErr;
}
async function startFcmListen() {
  const cfg = readPairCfg();
  if (!cfg.fcm_credentials?.gcm?.androidId || !cfg.fcm_credentials?.gcm?.securityToken) {
    throw new Error('Сначала выполните Шаг 1 (регистрация через Chrome).');
  }
  const steamId = getSteamId(cfg.rustplus_auth_token);
  if (cfg.rustplus_auth_token && cfg.expo_push_token) {
    try {
      const r = await registerPush(cfg);
      if (r.ok) emit({ type: 'pairlog', text: `✓ Привязка Facepunch активна (SteamID: ${steamId || 'неизвестен'})\n` });
      else emit({ type: 'pairlog', text: `⚠ Facepunch вернул HTTP ${r.status} — возможно, токен устарел. Повторите Шаг 1.\n` });
    } catch (e) {
      const detail = e?.cause?.message || e?.message || String(e);
      emit({ type: 'pairlog', text: `⚠ Не удалось проверить регистрацию Facepunch: ${detail}\n` });
    }
  }
  const PushReceiverClient = require('@liamcottle/push-receiver/src/client');
  const persistentIds = Array.isArray(cfg.persistent_ids) ? cfg.persistent_ids : [];
  const client = new PushReceiverClient(cfg.fcm_credentials.gcm.androidId, cfg.fcm_credentials.gcm.securityToken, persistentIds);
  fcmClient = client;
  client.on('connect', () => {
    if (fcmClient !== client) return;
    emit({ type: 'pairlog', text: '✓ Подключено к FCM. Зайдите на сервер в Rust → Esc → Rust+ → Pair with Server.\n' });
  });
  client.on('disconnect', () => {
    if (fcmClient !== client) return;
    emit({ type: 'pairlog', text: '⟳ Соединение с FCM прервано, переподключаюсь...\n' });
  });
  client.on('ON_DATA_RECEIVED', handlePushData);
  client.on('ON_NOTIFICATION_RECEIVED', handlePushData);
  // Периодический HeartbeatPing (tag 0, len 0), чтобы соединение с FCM не разрывалось
  fcmKeepAlive = setInterval(() => {
    try { if (client._socket && !client._socket.destroyed) client._socket.write(Buffer.from([0, 0])); } catch {}
  }, 120000);
  try {
    await client.connect();
  } catch (e) {
    if (fcmClient === client) {
      stopPair();
      emit({ type: 'pairlog', text: `✗ Ошибка подключения к FCM: ${e.message}\n` });
      emit({ type: 'pairexit', code: 1, mode: 'fcm-listen' });
    }
  }
}
ipcMain.handle('pair-status', () => {
  const cfg = readPairCfg();
  return { registered: !!cfg.fcm_credentials, steamId: getSteamId(cfg.rustplus_auth_token), listening: !!fcmClient };
});
ipcMain.handle('pair-start', async (_, mode) => {
  if (!['fcm-register', 'fcm-listen'].includes(mode)) throw new Error('Неизвестная команда');
  stopPair();
  if (mode === 'fcm-listen') return startFcmListen();
  const cli = require.resolve('@liamcottle/rustplus.js/cli/index.js');
  pairProc = spawn(process.execPath, [cli, '--config-file=' + pairConfig(), mode], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, windowsHide: true });
  const feed = d => emit({ type: 'pairlog', text: d.toString().replace(/\x1b\[[0-9;]*m/g, '') });
  pairProc.stdout.on('data', feed); pairProc.stderr.on('data', feed);
  pairProc.on('error', e => emit({ type: 'pairexit', code: -1, text: String(e.message) }));
  pairProc.on('exit', code => { pairProc = null; emit({ type: 'pairexit', code, mode }); });
});
ipcMain.handle('pair-stop', () => stopPair());
ipcMain.handle('httpx', async (_, url) => {
  const u = new URL(url);
  if (u.protocol !== 'https:' || u.hostname !== 'api.scmm.app') throw new Error('Адрес запрещён');
  const r = await fetch(u, { headers: { Accept: 'application/json' } });
  return { status: r.status, retry: r.headers.get('retry-after'), currency: r.headers.get('currency'), data: r.ok ? await r.json() : null };
});
ipcMain.handle('popup', (_, text, pos, look) => {
  const area = screen.getPrimaryDisplay().workArea;
  const clamp = v => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 1));
  const px = clamp(pos?.x), py = clamp(pos?.y);
  const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
  const scale = Math.min(2, Math.max(.6, Number(look?.scale) || 1));
  const L = { bg: hex(look?.bg, '#07151a'), fg: hex(look?.fg, '#c9fbff'), border: hex(look?.border, '#2ff3ff'), glow: hex(look?.glow, '#2ff3ff'),
    radius: Math.min(30, Math.max(0, Number(look?.radius) || 0)), mono: look?.font !== 'sans', icon: String(look?.icon || '◈').slice(0, 4) };
  const w = Math.round(420 * scale), h = Math.round(130 * scale), pad = Math.round(12 * scale);
  const x = Math.round(area.x + (area.width - w) * px);
  const y = Math.round(area.y + (area.height - h) * py + (py > 0.5 ? -1 : 1) * popups.size * (h + 6));
  const p = new BrowserWindow({ x, y, width: w, height: h, frame: false, transparent: true, hasShadow: false, alwaysOnTop: true, focusable: false, skipTaskbar: true, show: false });
  p.setAlwaysOnTop(true, 'screen-saver');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const font = L.mono ? 'Consolas,monospace' : '"Segoe UI",sans-serif';
  p.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(`<body style="margin:0;padding:${pad}px;box-sizing:border-box;width:100vw;height:100vh;overflow:hidden;background:transparent">
<div style="box-sizing:border-box;width:100%;height:100%;display:grid;place-items:center;padding:8px;text-align:center;overflow:hidden;background:${L.bg};color:${L.fg};border:2px solid ${L.border};border-radius:${L.radius}px;box-shadow:0 0 ${Math.round(14 * scale)}px ${L.glow};font:bold ${Math.round(18 * scale)}px ${font}">${esc(L.icon)} ${esc(text)}</div></body>`));
  popups.add(p); p.on('closed', () => popups.delete(p));
  p.once('ready-to-show', () => p.showInactive());
  setTimeout(() => !p.isDestroyed() && p.close(), 8000);
});

app.whenReady().then(() => {
  win = new BrowserWindow({ width: 1200, height: 820, autoHideMenuBar: true, show: false, backgroundColor: '#070d2b',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\/(steamcommunity\.com\/market\/|www\.youtube\.com\/(watch|results)|rustmaps\.com\/|www\.battlemetrics\.com\/)/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // YouTube не показывает встроенное видео странице без адреса сайта (file://) - подставляем Referer
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube.com/embed/*', 'https://www.youtube-nocookie.com/embed/*'] }, (d, cb) => {
    d.requestHeaders.Referer = 'https://rusty.app/'; cb({ requestHeaders: d.requestHeaders });
  });
  // новый раздел «Карта» подключается отдельным файлом mapsec.js
  // оформление (theme.js) подключаем сразу после разбора страницы, окно показываем уже с экраном загрузки
  let shown = false; const showWin = () => { if (!shown) { shown = true; win.show(); } };
  setTimeout(showWin, 4000);
  win.webContents.on('dom-ready', () => {
    let code = ''; try { code = fs.readFileSync(path.join(__dirname, 'theme.js'), 'utf8'); } catch {}
    (code ? win.webContents.executeJavaScript(code) : Promise.resolve()).catch(e => console.error('theme', e)).finally(showWin);
  });
  win.webContents.on('did-finish-load', () => {
    try { win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname, 'mapsec.js'), 'utf8')).catch(e => console.error('mapsec', e)); } catch (e) { console.error('mapsec', e); }
  });
  win.loadFile('index.html');
});
app.on('window-all-closed', () => { stopPair(); app.quit(); });
