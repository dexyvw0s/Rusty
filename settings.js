// Раздел «Настройки»: темы, уведомления и звук (перенесены из «Тревог»), свой фон, шрифты.
// Подключается из theme.js. Старые элементы не копируются, а переносятся целиком, поэтому все их обработчики продолжают работать.
(() => {
  'use strict';
  if (window.__rustySettings) return; window.__rustySettings = true;
  const root = document.documentElement, nav = document.querySelector('nav'), main = document.querySelector('main') || document.body;
  if (!nav) return;
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // ---------- стили ----------
  const css = document.createElement('style');
  css.textContent = `
  #settings .stgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(400px,100%),1fr));gap:var(--gap,14px);align-items:start}
  #settings .stcol{display:flex;flex-direction:column;gap:6px;min-width:0}
  main{min-width:0}
  #settings .stg>h3{margin:0 0 8px;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:var(--acc)}
  #settings .stg .card{margin:0 0 12px}
  #settings .row{display:flex;justify-content:flex-start!important;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}
  #settings .chp{cursor:pointer;border:1px solid var(--line);border-radius:999px;padding:5px 14px;background:var(--field,transparent);color:var(--text);font:inherit;font-size:14px}
  #settings .chp.on{border-color:var(--acc);color:var(--acc);background:var(--pill)}
  #settings .sw{width:34px;height:34px;border-radius:50%;border:2px solid var(--line);cursor:pointer;padding:0}
  #settings .sw.on,#settings .cpick.on{outline:2px solid var(--text);outline-offset:2px}
  #settings .cl{display:inline-flex;align-items:center;gap:8px;margin:0;color:var(--dim);font-size:13px}
  #settings .cpick{width:34px;height:34px;padding:0;border:2px solid var(--line);border-radius:50%;background:none;cursor:pointer;overflow:hidden}
  #settings .cpick::-webkit-color-swatch-wrapper{padding:0}#settings .cpick::-webkit-color-swatch{border:0;border-radius:50%}
  #settings .pr{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 10px;margin:6px 0;border:1px solid var(--line);border-radius:12px;background:var(--field,transparent)}
  #settings .pr .sn{flex:1 1 120px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
  #settings textarea{width:100%;height:56px;min-height:40px;text-transform:none!important;letter-spacing:0!important;resize:vertical;font:12px/1.4 Consolas,monospace}
  #settings .dim{color:var(--dim);font-size:13px}
  #settings .bgprev{width:100%;height:140px;border:1px dashed var(--line);border-radius:12px;display:grid;place-items:center;color:var(--dim);background-size:cover;background-position:center;overflow:hidden;position:relative}
  #settings .bgprev video,#settings .bgprev img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  #settings .fpv{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:12px;font-size:16px}
  #settings .soon{opacity:.45;filter:grayscale(1);pointer-events:none;user-select:none;position:relative}
  #settings .soon .badge{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:999px;border:1px solid currentColor;font-size:12px}
  #user-bg{position:fixed;inset:0;z-index:-3;pointer-events:none;overflow:hidden;background:var(--bg)}
  #user-bg .m{position:absolute;inset:-24px;width:calc(100% + 48px);height:calc(100% + 48px);object-fit:cover}
  #user-bg .dimmer{position:absolute;inset:0;background:#000}
  html[data-theme="light"] #user-bg .dimmer{background:#fff}
  `;
  document.head.append(css);

  // ---------- кнопка меню и раздел ----------
  const btn = el('button', '', '<i class="ic">⚙️</i><span>Настройки</span>'); btn.dataset.t = 'settings';
  nav.insertBefore(btn, nav.querySelector('.nv-foot') || null);
  const sec = el('section'); sec.id = 'settings';
  sec.innerHTML = '<h2>Настройки</h2><div class="stgrid"></div>';
  main.append(sec);
  const grid = sec.querySelector('.stgrid');
  const colL = el('div', 'stcol'), colR = el('div', 'stcol'); grid.append(colL, colR);
  btn.onclick = () => {
    document.querySelectorAll('nav button, section').forEach(e => e.classList.remove('on'));
    btn.classList.add('on'); sec.classList.add('on');
  };
  const group = (title, ...nodes) => { const col = nodes[0] === 'R' ? colR : colL; if (nodes[0] === 'R' || nodes[0] === 'L') nodes.shift(); const g = el('div', 'stg'); g.append(el('h3', '', title), ...nodes); col.append(g); return g; };
  const card = (...nodes) => { const c = el('div', 'card'); c.append(...nodes); return c; };

  // ---------- 1. тема ----------
  const modeRow = el('div', 'row');
  const mode = m => { if (root.dataset.theme !== m) document.querySelector('.nv-foot button')?.click(); setTimeout(syncMode, 30); };
  const mDark = el('button', 'chp', '🌙 Тёмная'), mLight = el('button', 'chp', '☀️ Светлая');
  mDark.onclick = () => mode('dark'); mLight.onclick = () => mode('light');
  const syncMode = () => { mDark.classList.toggle('on', root.dataset.theme === 'dark'); mLight.classList.toggle('on', root.dataset.theme === 'light'); };
  new MutationObserver(syncMode).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  modeRow.append(mDark, mLight);
  const PRESETS = [
    ['Лёд', null, null], ['Золото', ['#E5C07B', '#2a1d05'], ['#8A5F12', '#ffffff']], ['Хвоя', ['#10B981', '#052e22'], ['#047857', '#ffffff']],
    ['Сирень', ['#C4A7F5', '#2a1550'], ['#6D3FC7', '#ffffff']], ['Рубин', ['#FB7185', '#3b0612'], ['#BE123C', '#ffffff']]
  ];
  const accStyle = el('style'); document.head.append(accStyle);
  const hexOk = h => /^#[0-9a-f]{6}$/i.test(h || '');
  const lum = h => { const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); };
  const onCol = h => lum(h) > .4 ? '#0b1020' : '#ffffff';
  const applyAcc = (i, custom) => {
    if (i === -1 && hexOk(custom)) {
      const o = onCol(custom);
      accStyle.textContent = `html[data-theme="dark"],html[data-theme="light"]{--acc:${custom};--onacc:${o};--pill:color-mix(in srgb,${custom} 16%,transparent)}`;
      return;
    }
    const p = PRESETS[i] || PRESETS[0];
    accStyle.textContent = p[1] ? `html[data-theme="dark"]{--acc:${p[1][0]};--onacc:${p[1][1]};--pill:color-mix(in srgb,${p[1][0]} 16%,transparent)}html[data-theme="light"]{--acc:${p[2][0]};--onacc:${p[2][1]};--pill:color-mix(in srgb,${p[2][0]} 12%,transparent)}` : '';
  };
  const swRow = el('div', 'row');
  const swCol = ['#7DD3FC', '#E5C07B', '#10B981', '#C4A7F5', '#FB7185'];
  const customIn = el('input'); customIn.type = 'color'; customIn.className = 'cpick'; customIn.title = 'Любой свой цвет';
  const markAcc = i => { swRow.querySelectorAll('.sw').forEach((x, j) => x.classList.toggle('on', j === i)); customIn.classList.toggle('on', i === -1); };
  PRESETS.forEach((p, i) => { const b = el('button', 'sw'); b.style.background = swCol[i]; b.title = p[0]; b.onclick = () => { lsSet('rusty_acc', i); applyAcc(i); markAcc(i); }; swRow.append(b); });
  let accI = lsGet('rusty_acc', 0), accC = lsGet('rusty_acc_custom', '');
  customIn.value = hexOk(accC) ? accC : '#7DD3FC';
  customIn.oninput = () => { accC = customIn.value; lsSet('rusty_acc_custom', accC); lsSet('rusty_acc', -1); applyAcc(-1, accC); markAcc(-1); };
  const cLabel = el('label', 'cl', 'Свой цвет'); cLabel.append(customIn);
  swRow.append(cLabel);
  applyAcc(accI, accC); markAcc(accI);
  // эффекты (снег, свечение): переключатель живёт в настройках
  const fxBtn = el('button', 'chp');
  const syncFx = () => { const on = !root.classList.contains('nofx'); fxBtn.classList.toggle('on', on); fxBtn.textContent = '❄️ Эффекты: ' + (on ? 'вкл' : 'выкл'); };
  fxBtn.onclick = () => { document.querySelector('.nv-fx')?.click(); setTimeout(syncFx, 30); };
  new MutationObserver(syncFx).observe(root, { attributes: true, attributeFilter: ['class'] });
  const langRow = el('div', 'row');
  const I = window.RustyI18n;
  if (I) {
    I.LANGS.forEach(([k, n]) => { const b = el('button', 'chp'); b.textContent = n; b.dataset.l = k; b.onclick = () => I.setLang(k); langRow.append(b); });
    const markL = () => langRow.querySelectorAll('.chp').forEach(b => b.classList.toggle('on', b.dataset.l === I.lang));
    window.addEventListener('rusty-lang', markL); markL();
  }
  group('Тема', 'L', card(el('div', 'dim', 'Язык'), langRow, el('div', 'dim', 'Режим'), modeRow, el('div', 'dim', 'Цвет акцента'), swRow, el('div', 'dim', 'Анимации'), el('div', 'row', ''), fxBtn));
  syncMode(); syncFx();
  const presetGroup = group('Пре-сеты', 'L');

  // ---------- 2. уведомления, звук, Telegram (переносим готовые блоки из «Тревог») ----------
  const nCard = document.getElementById('n_screen')?.closest('.card');
  const sCard = document.getElementById('a_file')?.closest('.card');
    if (nCard) group('Уведомления: место, размер, цвет', 'R', nCard);
  if (sCard) {
    const g = group('Звук тревоги', 'R', sCard);
    // ---- список своих звуков: добавить, послушать, выбрать звуком тревоги ----
    const SDB = 'rusty_sounds_db';
    const sdb = () => new Promise((res, rej) => { const r = indexedDB.open(SDB, 1); r.onupgradeneeded = () => r.result.createObjectStore('s', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const sAll = async () => { const d = await sdb(); return new Promise(res => { const q = d.transaction('s').objectStore('s').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); };
    const sPut = async v => { const d = await sdb(); return new Promise((res, rej) => { const t = d.transaction('s', 'readwrite'); t.objectStore('s').put(v); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
    const sDel = async id => { const d = await sdb(); return new Promise(res => { const t = d.transaction('s', 'readwrite'); t.objectStore('s').delete(id); t.oncomplete = res; }); };
    const toData = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
    const listBox = el('div'); const smsg = el('div', 'dim');
    const addIn = el('input'); addIn.type = 'file'; addIn.accept = 'audio/*'; addIn.multiple = true; addIn.style.display = 'none';
    const addBtn = el('button', 'chp', '＋ Добавить звук в список'); addBtn.onclick = () => addIn.click();
    let player = null, playingId = null;
    const stop = () => { if (player) { player.pause(); player = null; } playingId = null; };
    const draw = async () => {
      const items = await sAll(); const active = lsGet('rusty_sound_active', null);
      listBox.replaceChildren();
      if (!items.length) listBox.append(el('div', 'dim', 'Список пуст. Добавь свои звуки (до 2 МБ каждый).'));
      for (const it of items.sort((a, b) => a.t - b.t)) {
        const row = el('div', 'srow' + (active === it.id ? ' act' : ''));
        const nm = el('span', 'sn'); nm.textContent = it.name; nm.title = it.name;
        const pl = el('button', 'sb', playingId === it.id ? '⏹' : '▶'); pl.title = 'Послушать';
        pl.onclick = () => {
          if (playingId === it.id) { stop(); return draw(); }
          stop(); const u = URL.createObjectURL(it.blob); player = new Audio(u); playingId = it.id;
          player.onended = () => { stop(); draw(); }; player.play().catch(() => { stop(); draw(); }); draw();
        };
        const use = el('button', 'sb', active === it.id ? '✓ звук тревоги' : 'Сделать звуком тревоги');
        use.onclick = async () => { try { localStorage.setItem('sound', JSON.stringify(await toData(it.blob))); lsSet('rusty_sound_active', it.id); smsg.textContent = 'Звук тревоги: ' + it.name; } catch { smsg.textContent = 'Не удалось выбрать звук (файл слишком большой).'; } draw(); };
        const del = el('button', 'sb', '✕'); del.title = 'Удалить из списка';
        del.onclick = async () => { if (active === it.id) { try { localStorage.removeItem('sound'); } catch {} lsSet('rusty_sound_active', null); } if (playingId === it.id) stop(); await sDel(it.id); draw(); };
        row.append(pl, nm, use, del); listBox.append(row);
      }
      const def = el('button', 'sb', 'Вернуть стандартный звук'); def.onclick = () => { try { localStorage.removeItem('sound'); } catch {} lsSet('rusty_sound_active', null); smsg.textContent = 'Стандартный звук возвращён.'; draw(); };
      listBox.append(def);
    };
    addIn.onchange = async () => {
      for (const f of [...addIn.files]) {
        if (!f.type.startsWith('audio/')) { smsg.textContent = f.name + ': это не звук.'; continue; }
        if (f.size > 2e6) { smsg.textContent = f.name + ': больше 2 МБ, выбери файл поменьше.'; continue; }
        try { await sPut({ id: Date.now() + Math.random().toString(36).slice(2, 6), name: f.name.replace(/\.[^.]+$/, ''), blob: f, t: Date.now() }); smsg.textContent = 'Добавлено: ' + f.name; } catch { smsg.textContent = 'Не удалось сохранить ' + f.name; }
      }
      addIn.value = ''; draw();
    };
    const lc = card(el('b', '', 'Мои звуки'), listBox, el('div', 'row'), addBtn, addIn, smsg);
    g.append(lc); draw();
    const st2 = document.createElement('style');
    st2.textContent = `#settings .srow{display:flex;align-items:center;gap:8px;padding:6px 8px;margin:6px 0;border:1px solid var(--line);border-radius:12px;background:var(--field,transparent)}
    #settings .srow.act{border-color:var(--acc);background:var(--pill)}
    #settings .srow .sn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #settings .sb{cursor:pointer;border:1px solid var(--line);border-radius:999px;padding:3px 10px;background:transparent;color:var(--text);font:inherit;font-size:13px}
    #settings .sb:hover{border-color:var(--acc);color:var(--acc)}`;
    document.head.append(st2);
  }

  // ---------- 3. свой фон ----------
  const DB = 'rusty_bg_db';
  const idb = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idbGet = async () => { try { const d = await idb(); return await new Promise(res => { const q = d.transaction('f').objectStore('f').get('bg'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch { return null; } };
  const idbSet = async v => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('f', 'readwrite'); v ? t.objectStore('f').put(v, 'bg') : t.objectStore('f').delete('bg'); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
  const layer = el('div'); layer.id = 'user-bg'; layer.style.display = 'none'; document.body.prepend(layer);
  let url = null;
  const bgs = lsGet('rusty_bgset', { dim: 35, blur: 0 });
  const paintBg = file => {
    if (url) { URL.revokeObjectURL(url); url = null; }
    layer.replaceChildren(); prev.replaceChildren(prevText);
    if (!file) { layer.style.display = 'none'; root.classList.remove('hasbg'); return; }
    url = URL.createObjectURL(file);
    const isVid = file.type.startsWith('video/');
    const mk = () => { const m = isVid ? el('video', 'm') : el('img', 'm'); m.src = url; if (isVid) { m.muted = true; m.loop = true; m.autoplay = true; m.playsInline = true; m.play?.().catch(() => {}); } return m; };
    const m = mk(); const dm = el('div', 'dimmer'); layer.append(m, dm); layer.style.display = '';
    prev.replaceChildren(mk());
    root.classList.add('hasbg'); applyBgSet();
  };
  const applyBgSet = () => {
    const m = layer.querySelector('.m'), d = layer.querySelector('.dimmer');
    if (m) m.style.filter = `blur(${bgs.blur}px)`; if (d) d.style.opacity = bgs.dim / 100;
  };
  const prevText = el('span', '', 'Фон не выбран'); const prev = el('div', 'bgprev'); prev.append(prevText);
  const file = el('input'); file.type = 'file'; file.accept = 'image/*,video/*,.gif'; file.style.display = 'none';
  const pick = el('button', 'go', 'Выбрать фото, GIF или видео'); pick.onclick = () => file.click();
  const clr = el('button', 'chp', 'Убрать фон');
  const bmsg = el('div', 'dim');
  file.onchange = async () => {
    const f = file.files[0]; if (!f) return;
    if (!/^(image|video)\//.test(f.type)) return bmsg.textContent = 'Нужна картинка, GIF или видео.';
    if (f.size > 300e6) return bmsg.textContent = 'Файл больше 300 МБ, выбери поменьше.';
    try { await idbSet(f); paintBg(f); bmsg.textContent = 'Фон сохранён и будет при каждом запуске.'; } catch { bmsg.textContent = 'Не удалось сохранить файл.'; }
    file.value = '';
  };
  clr.onclick = async () => { try { await idbSet(null); } catch {} paintBg(null); bmsg.textContent = 'Фон убран.'; };
  const slider = (label, key, max, unit) => {
    const l = el('label', '', label + ' <b></b>'); const r = el('input'); r.type = 'range'; r.min = 0; r.max = max; r.value = bgs[key]; l.append(r);
    const v = l.querySelector('b'); const show = () => v.textContent = bgs[key] + unit; show();
    r.oninput = () => { bgs[key] = +r.value; lsSet('rusty_bgset', bgs); show(); applyBgSet(); };
    return l;
  };
  group('Свой фон', card(prev, el('div', 'row'), pick, file, clr, slider('Затемнение', 'dim', 80, '%'), slider('Размытие', 'blur', 20, ' px'), bmsg,
    el('div', 'dim', 'Видео играет без звука по кругу. Тяжёлые видео и GIF могут нагружать компьютер: если приложение тормозит, выбери фото.')));
  idbGet().then(f => { if (f) paintBg(f); });

  // ---------- 4. шрифты ----------
  const FONTS = [
    ['По умолчанию', ''], ['Segoe UI', '"Segoe UI"'], ['Tahoma', 'Tahoma'], ['Verdana', 'Verdana'], ['Trebuchet MS', '"Trebuchet MS"'],
    ['Arial', 'Arial'], ['Georgia (с засечками)', 'Georgia'], ['Times New Roman', '"Times New Roman"'], ['Consolas (моно)', 'Consolas'], ['Courier New (моно)', '"Courier New"']
  ];
  const fStyle = el('style'); document.head.append(fStyle);
  const applyFont = f => { fStyle.textContent = f ? `body,button,input,select,textarea{font-family:${f},"Segoe UI",system-ui,sans-serif!important}` : ''; };
  const fSel = el('select'); FONTS.forEach(([n, v]) => fSel.append(new Option(n, v)));
  const fPrev = el('div', 'fpv', 'Съешь ещё этих мягких французских булок, да выпей чаю. Rusty 0123456789');
  const fSaved = lsGet('rusty_font', ''); fSel.value = fSaved; if (fSel.value !== fSaved) fSel.value = ''; applyFont(fSel.value);
  const pv = () => { fPrev.style.fontFamily = fSel.value || ''; };
  fSel.onchange = () => { lsSet('rusty_font', fSel.value); applyFont(fSel.value); pv(); }; pv();
  const own = el('div', 'soon', '<div><b>Свой шрифт</b><span class="badge">в разработке</span></div><div class="dim" style="margin:6px 0">Загрузка собственного файла шрифта (.ttf, .otf) появится позже.</div>');
  const ownIn = el('input'); ownIn.type = 'file'; ownIn.disabled = true; own.append(ownIn);
  group('Шрифт', card(el('label', '', 'Шрифт интерфейса '), fSel, fPrev, el('div', 'dim', 'Только шрифты, которые уже есть в Windows.')), card(own));
  fSel.parentElement.querySelector('label')?.append(fSel);

  // ---------- пре-сеты: сохранить оформление, поделиться файлом или кодом ----------
  const PRE = 'rusty-preset:1:';
  const pdb = () => new Promise((res, rej) => { const r = indexedDB.open('rusty_presets_db', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const pAll = async () => { const d = await pdb(); return new Promise(res => { const q = d.transaction('p').objectStore('p').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); };
  const pPut = async v => { const d = await pdb(); return new Promise((res, rej) => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').put(v); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
  const pDel = async id => { const d = await pdb(); return new Promise(res => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').delete(id); t.oncomplete = res; }); };
  const blobToData = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  const b64enc = str => { const u = new TextEncoder().encode(str); let s2 = ''; u.forEach(c => s2 += String.fromCharCode(c)); return btoa(s2); };
  const b64dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
  const rawGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const TOAST = ['toastStyle', 'toastScale', 'toastColor', 'toastPos'];

  // light = для кода/ссылки (без картинки фона и звука), full = для файла и списка
  async function capture(name, full) {
    const cfg = lsGet('cfg', {}), toast = {}; for (const k of TOAST) if (cfg[k] !== undefined) toast[k] = cfg[k];
    const p = { v: 1, name, theme: rawGet('rusty_theme') || 'dark', fx: rawGet('rusty_fx') || 'on', acc: lsGet('rusty_acc', 0), accC: lsGet('rusty_acc_custom', ''), font: lsGet('rusty_font', ''), bgset: lsGet('rusty_bgset', { dim: 35, blur: 0 }), toast };
    if (full) {
      const snd = lsGet('sound', null); if (typeof snd === 'string' && snd.length < 3e6) p.sound = snd;
      const f = await idbGet(); if (f && f.size <= 20e6) p.bg = { name: f.name || 'bg', type: f.type, data: await blobToData(f) }; else if (f) p.bgSkipped = true;
    }
    return p;
  }
  // всё, что пришло извне, проверяется: берём только известные поля нужных типов
  function sanitize(o) {
    if (!o || typeof o !== 'object' || o.v !== 1) throw new Error('Это не пре-сет Rusty.');
    const num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
    const p = { v: 1, name: String(o.name || 'Пре-сет').slice(0, 60) };
    p.theme = o.theme === 'light' ? 'light' : 'dark';
    p.fx = o.fx === 'off' ? 'off' : 'on';
    p.acc = o.acc === -1 ? -1 : num(o.acc, 0, PRESETS.length - 1, 0);
    p.accC = hexOk(o.accC) ? o.accC : '';
    if (p.acc === -1 && !p.accC) p.acc = 0;
    p.font = FONTS.some(f => f[1] === o.font) ? o.font : '';
    p.bgset = { dim: num(o.bgset?.dim, 0, 80, 35), blur: num(o.bgset?.blur, 0, 20, 0) };
    p.toast = {}; const t = o.toast || {};
    if (typeof t.toastStyle === 'string' && /^[a-z]{2,12}$/.test(t.toastStyle)) p.toast.toastStyle = t.toastStyle;
    if (t.toastScale !== undefined) p.toast.toastScale = num(t.toastScale, .7, 1.8, 1);
    if (hexOk(t.toastColor)) p.toast.toastColor = t.toastColor;
    if (t.toastPos && typeof t.toastPos === 'object') p.toast.toastPos = { x: num(t.toastPos.x, 0, 1, 1), y: num(t.toastPos.y, 0, 1, 1) };
    if (typeof o.sound === 'string' && /^data:audio\//.test(o.sound) && o.sound.length < 3e6) p.sound = o.sound;
    if (o.bg && typeof o.bg.data === 'string' && /^data:(image|video)\//.test(o.bg.data)) p.bg = { name: String(o.bg.name || 'bg').slice(0, 80), type: o.bg.data.slice(5, o.bg.data.indexOf(';')), data: o.bg.data };
    return p;
  }
  async function applyPreset(raw) {
    const p = sanitize(raw);
    try {
      localStorage.setItem('rusty_theme', p.theme); localStorage.setItem('rusty_fx', p.fx);
      lsSet('rusty_acc', p.acc); lsSet('rusty_acc_custom', p.accC); lsSet('rusty_font', p.font); lsSet('rusty_bgset', p.bgset);
      const cfg = lsGet('cfg', {}); for (const k of TOAST) delete cfg[k]; Object.assign(cfg, p.toast); lsSet('cfg', cfg);
      if (p.sound) { localStorage.setItem('sound', JSON.stringify(p.sound)); lsSet('rusty_sound_active', null); }
      if (p.bg) { const blob = await (await fetch(p.bg.data)).blob(); await idbSet(new File([blob], p.bg.name, { type: p.bg.type })); }
    } catch (e) { throw new Error('Не удалось применить: ' + (e.message || e)); }
    location.reload();
  }
  const download = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name.replace(/[^\w.а-яё -]/gi, '_') + '.rustypreset'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const copyText = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };

  const pName = el('input'); pName.type = 'text'; pName.placeholder = 'Название пре-сета'; pName.style.width = '100%'; pName.maxLength = 60;
  const pSave = el('button', 'go', 'Сохранить пре-сет'); pSave.style.marginTop = '8px';
  const pList = el('div'); const pMsg = el('div', 'dim');
  const pDraw = async () => {
    const items = (await pAll()).sort((a, b) => a.t - b.t); pList.replaceChildren();
    if (!items.length) pList.append(el('div', 'dim', 'Пока нет своих пре-сетов. Настрой оформление выше и нажми «Сохранить пре-сет».'));
    for (const it of items) {
      const row = el('div', 'pr'); const nm = el('span', 'sn'); nm.textContent = it.p.name; nm.title = it.p.name;
      const ap = el('button', 'sb', 'Применить'); ap.onclick = () => applyPreset(it.p).catch(e => pMsg.textContent = e.message);
      const fl = el('button', 'sb', 'Файл'); fl.title = 'Скачать файл, чтобы отправить другу'; fl.onclick = () => { download(it.p.name, JSON.stringify(it.p)); pMsg.textContent = 'Файл сохранён. Отправь его другу, пусть загрузит через «Загрузить файл».'; };
      const cd = el('button', 'sb', 'Код'); cd.title = 'Скопировать короткий код без фона и звука';
      cd.onclick = async () => { const light = await capture(it.p.name, false); Object.assign(light, { theme: it.p.theme, fx: it.p.fx, acc: it.p.acc, accC: it.p.accC, font: it.p.font, bgset: it.p.bgset, toast: it.p.toast }); const code = PRE + b64enc(JSON.stringify(light)); pMsg.textContent = (await copyText(code)) ? 'Код скопирован. Фон и звук в код не входят, для них нужен файл.' : 'Не удалось скопировать код.'; };
      const dl = el('button', 'sb', '✕'); dl.title = 'Удалить'; dl.onclick = async () => { await pDel(it.id); pDraw(); };
      row.append(nm, ap, fl, cd, dl); pList.append(row);
    }
  };
  pSave.onclick = async () => {
    const name = pName.value.trim() || ('Пре-сет ' + new Date().toLocaleDateString('ru'));
    try { const p = await capture(name, true); await pPut({ id: Date.now() + '', t: Date.now(), p }); pName.value = ''; pMsg.textContent = 'Сохранено: ' + name + (p.bgSkipped ? '. Фон больше 20 МБ и в пре-сет не вошёл.' : ''); pDraw(); }
    catch (e) { pMsg.textContent = 'Не удалось сохранить пре-сет.'; }
  };
  const addPreset = async (obj, label) => { const p = sanitize(obj); await pPut({ id: Date.now() + '', t: Date.now(), p }); pMsg.textContent = 'Добавлено: ' + p.name + '. Нажми «Применить».'; pDraw(); };
  const pFile = el('input'); pFile.type = 'file'; pFile.accept = '.rustypreset,.json,application/json'; pFile.style.display = 'none';
  pFile.onchange = async () => { const f = pFile.files[0]; pFile.value = ''; if (!f) return; if (f.size > 40e6) return pMsg.textContent = 'Файл слишком большой.'; try { await addPreset(JSON.parse(await f.text())); } catch (e) { pMsg.textContent = e.message || 'Не удалось прочитать файл.'; } };
  const pLoad = el('button', 'chp', '📂 Загрузить файл'); pLoad.onclick = () => pFile.click();
  const pCode = el('textarea'); pCode.placeholder = 'Или вставь код пре-сета сюда (rusty-preset:1:…)';
  const pCodeBtn = el('button', 'chp', 'Добавить по коду');
  pCodeBtn.onclick = async () => { const t = pCode.value.trim(); if (!t.startsWith(PRE)) return pMsg.textContent = 'Код должен начинаться с rusty-preset:1:'; try { await addPreset(JSON.parse(b64dec(t.slice(PRE.length)))); pCode.value = ''; } catch (e) { pMsg.textContent = e.message || 'Код повреждён.'; } };
  presetGroup.append(
    card(el('b', '', 'Свой пре-сет'), el('div', 'dim', 'Запоминает тему, цвет, эффекты, шрифт, фон, вид уведомлений и звук тревоги.'), pName, pSave),
    card(el('b', '', 'Мои пре-сеты'), pList),
    card(el('b', '', 'Получить пре-сет от друга'), el('div', 'row'), pLoad, pFile, pCode, pCodeBtn, pMsg,
      el('div', 'dim', 'Файл содержит всё, включая фон и звук. Код короче и удобен для чата, но без фона и звука. После «Применить» приложение перезапустит экран.')));
  pDraw();
})();
