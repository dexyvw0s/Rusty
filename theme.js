// Новый интерфейс Rusty: боковая панель как на эскизе, светлая и тёмная тема, экран загрузки, без тряски.
// Подключается из main.js сразу после разбора страницы. Старый код приложения не меняется.
(() => {
  'use strict';
  if (window.__rustyTheme) return; window.__rustyTheme = true;
  const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const root = document.documentElement;
  root.dataset.theme = ls.get('rusty_theme', 'dark');
  root.classList.add('boot');
  if (ls.get('rusty_nav', 'open') === 'closed') root.classList.add('navmin');

  // ---------- убираем тряску ----------
  // эффект «скремблер» заголовков запускается через setInterval(…, 30): просто не даём ему стартовать
  const si = window.setInterval;
  window.setInterval = function (f, t, ...a) { return t === 30 ? 0 : si.call(window, f, t, ...a); };

  // «лаг» каждые 3-8 секунд: старый код вешает на страницу класс lag, от которого окно дёргается. Снимаем его сразу.
  const unlag = () => { if (document.body.classList.contains('lag')) document.body.classList.remove('lag'); };
  new MutationObserver(unlag).observe(document.body, { attributes: true, attributeFilter: ['class'] }); unlag();

  const css = document.createElement('style');
  css.textContent = `
  /* ===== темы ===== */
  html[data-theme="dark"]{--bg:#070d2b;--card:#0e1a5c;--line:#22328f;--text:#e9eeff;--dim:#8f9bd8;--acc:#2f8cff;--bad:#ff5c7a;--navbg:#0b1783;--pill:rgba(47,140,255,.2);--hover:rgba(255,255,255,.06);--shadow:0 12px 40px rgba(0,0,8,.45);--onacc:#fff}
  html[data-theme="light"]{--bg:#eaf0fb;--card:#ffffff;--line:#dbe3f3;--text:#18223f;--dim:#6a7798;--acc:#1c8cff;--bad:#e5484d;--navbg:#ffffff;--pill:rgba(28,140,255,.13);--hover:rgba(24,34,63,.05);--shadow:0 12px 36px rgba(60,80,140,.16);--onacc:#fff}
  :root{--nw:262px;--gap:16px}
  html.navmin{--nw:84px}
  html{color-scheme:dark}html[data-theme="light"]{color-scheme:light}
  body{font-family:"Segoe UI",Poppins,system-ui,sans-serif;background:var(--bg)!important;background-image:none!important;color:var(--text);padding-left:calc(var(--nw) + var(--gap)*2)!important;transition:padding-left .4s cubic-bezier(.2,.8,.2,1),background .35s,color .35s}
  body::before,body::after{display:none!important}

  /* ===== без тряски и глитчей ===== */
  h2::before,h2::after{display:none!important}
  .lag h2::before,.lag h2::after{display:none!important}
  .lag section.on{animation:enter .4s cubic-bezier(.2,.8,.2,1)!important}
  .lag nav b{text-shadow:none!important}
  .go:hover,.go:active{animation:none!important}
  nav button:enabled:hover{text-shadow:none!important}
  #r_machine.on{animation:rmglow 1.4s ease-in-out infinite!important}
  @keyframes rmglow{50%{filter:drop-shadow(0 0 22px var(--acc))}}
  #r_machine{filter:drop-shadow(0 0 10px rgba(47,140,255,.3))!important}

  /* ===== карточки и поля ===== */
  h2{text-transform:none!important;letter-spacing:.2px!important;font-size:24px!important;font-weight:700;margin:6px 0 16px}
  .card{background:var(--card)!important;border:1px solid var(--line)!important;border-radius:18px!important;box-shadow:var(--shadow)!important;transition:transform .25s,border-color .25s}
  .card::before,.card::after{display:none!important}
  .card:hover{border-color:var(--acc)!important;box-shadow:var(--shadow)!important}
  input,select,textarea{background:var(--bg)!important;color:var(--text)!important;border:1px solid var(--line)!important;border-radius:12px!important}
  input:focus,select:focus,textarea:focus{border-color:var(--acc)!important;box-shadow:0 0 0 3px var(--pill)!important}
  .go{background:var(--acc)!important;color:var(--onacc)!important;clip-path:none!important;border-radius:12px!important;text-transform:none!important;letter-spacing:0!important;font-weight:600;box-shadow:none!important;transition:transform .15s,filter .2s}
  .go:hover{filter:brightness(1.1);transform:translateY(-1px)}
  .go:active{transform:scale(.97)}
  .go:disabled{filter:grayscale(.6);opacity:.55}
  .row:hover{background:var(--hover)!important}
  .slot,.chip{border-radius:12px!important}
  .slot:hover{box-shadow:0 6px 18px rgba(47,140,255,.3)!important}
  #p_log{border-radius:12px}
  main{max-width:none!important;margin:0 auto}
  section>*:not(h2){max-width:1100px}

  /* ===== боковая панель ===== */
  nav{position:fixed!important;left:var(--gap)!important;top:var(--gap)!important;bottom:var(--gap)!important;width:var(--nw)!important;padding:18px 14px 14px!important;display:flex!important;flex-direction:column;overflow-x:hidden;overflow-y:auto;z-index:20;background:var(--navbg)!important;border:1px solid var(--line)!important;border-radius:22px!important;box-shadow:var(--shadow)!important;backdrop-filter:none!important;transition:width .4s cubic-bezier(.2,.8,.2,1),background .35s}
  nav:hover,nav:focus-within{width:var(--nw)!important;box-shadow:var(--shadow)!important}
  nav::-webkit-scrollbar{width:0}
  nav b{display:flex!important;align-items:center;gap:12px;margin:0 0 18px!important;padding:0 2px;text-transform:none!important;letter-spacing:0!important;font-size:19px!important;font-weight:700;color:var(--text)!important;text-shadow:none!important}
  nav b{position:sticky;top:-18px;z-index:3;background:var(--navbg);padding-top:2px!important}
  nav b .ic{animation:none!important;display:grid!important;place-items:center;width:42px!important;min-width:42px;height:42px;flex:none;border-radius:12px;background:var(--acc);color:#fff!important;text-shadow:none!important;font-size:20px;filter:none!important;box-shadow:0 6px 16px rgba(47,140,255,.4)}
  nav b span{flex:1;opacity:1!important;transform:none!important}
  #nv_tog{all:unset;box-sizing:border-box;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;cursor:pointer;color:var(--dim);font-size:18px;transition:background .2s,color .2s}
  #nv_tog:hover{background:var(--hover);color:var(--text)}
  nav button[data-t]{display:flex!important;align-items:center;gap:14px;width:100%;margin:0 0 2px!important;padding:9px 12px!important;border:0!important;border-radius:12px!important;background:none;color:var(--dim)!important;text-transform:none!important;letter-spacing:0!important;font:inherit;font-size:15px!important;font-weight:500;cursor:pointer;white-space:nowrap;position:relative;box-shadow:none!important;transition:background .2s,color .2s}
  nav button[data-t]:hover{background:var(--hover)!important;color:var(--text)!important}
  nav button[data-t].on{background:var(--pill)!important;color:var(--acc)!important;font-weight:600}
  nav button[data-t].on::after{display:none!important}
  nav button[data-t].on::before{content:""!important;position:absolute;left:-14px;top:22%;bottom:22%;width:4px;border-radius:0 4px 4px 0;background:var(--acc)}
  nav .ic{width:24px!important;filter:none!important;font-size:19px!important;transition:transform .2s!important}
  nav button:enabled:hover .ic{transform:scale(1.12)!important}
  nav button[data-t] span{opacity:1!important;transform:none!important;transition:opacity .25s!important}
  .nv-foot button span{opacity:1!important;transform:none!important}
  html.navmin nav button[data-t] span,html.navmin nav b span,html.navmin .nv-foot span{opacity:0!important;width:0;overflow:hidden}
  html.navmin nav b{flex-direction:column;gap:10px}
  html.navmin nav button[data-t]{justify-content:center;padding:11px 0!important}
  html.navmin nav button[data-t].on::before{left:-14px}
  .nv-foot{position:sticky;bottom:-14px;z-index:3;background:var(--navsolid);border-radius:0 0 18px 18px;margin-top:auto;padding:12px 0 2px;border-top:1px solid var(--line)}
  .nv-foot button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:14px;width:100%;padding:6px 12px;border-radius:12px;cursor:pointer;color:var(--dim);font-size:15px;white-space:nowrap;transition:background .2s,color .2s}
  .nv-foot button:hover{background:var(--hover);color:var(--text)}
  .nv-foot .ic{width:24px;text-align:center}
  html.navmin .nv-foot button{justify-content:center;padding:10px 0}
  .nv-ver{margin:8px 12px 0;font-size:11px;color:var(--dim);white-space:nowrap;overflow:hidden}
  html.navmin .nv-ver{display:none}
  #garland{left:calc(var(--nw) + var(--gap)*2)!important;transition:left .4s}
  @media(max-width:900px){html{--nw:84px}html:not(.navmin) nav button[data-t] span{display:none}}

  /* ===== экран загрузки ===== */
  html.boot body>*:not(#intro){opacity:0}
  html.boot.show body>*:not(#intro){opacity:1;transition:opacity .55s ease .35s}
  html.boot.show main{animation:appin .7s cubic-bezier(.2,.8,.2,1) .3s backwards}
  html.boot.show nav{animation:navin .7s cubic-bezier(.2,.8,.2,1) .25s backwards}

  #intro{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;color:#3b2a63;background:radial-gradient(70% 60% at 50% 40%,#EFE6FB,#DCCBF2 70%,#CDB8EA);opacity:1;animation:introIn .6s ease;transition:opacity 1s ease}
  #intro.out{opacity:0!important;pointer-events:none;animation:none}
  @keyframes introIn{from{opacity:0}}
  #intro .gl{position:absolute;left:0;top:0;width:100%;height:130px;pointer-events:none}
  #intro .gl path{fill:none;stroke:#6b5a8e;stroke-width:2;opacity:.7}
  #intro .gl circle{animation:introTw 2.4s ease-in-out infinite}
  @keyframes introTw{0%,100%{opacity:1}50%{opacity:.35}}
  #intro.nofx .gl circle{animation:none}
  #intro .langs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:26px;opacity:0;animation:introLang .6s ease 1.3s forwards}
  @keyframes introLang{to{opacity:1}}
  #intro .lh{font-size:13px;color:#6b5a8e;margin-top:22px;opacity:0;animation:introLang .6s ease 1.2s forwards}
  #intro .lg{cursor:pointer;border:1px solid rgba(75,47,134,.35);border-radius:999px;padding:6px 16px;background:rgba(255,255,255,.55);color:#3b2a63;font:inherit;font-size:14px;transition:background .2s,transform .2s}
  #intro .lg:hover{background:#fff;transform:translateY(-1px)}
  #intro .lg.on{background:#4b2f86;color:#fff;border-color:#4b2f86}
  #intro .tx{display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;position:relative}
  #intro .t1{font-size:44px;font-weight:700;letter-spacing:1px;background:linear-gradient(100deg,#4b2f86,#8a5bd6 55%,#b8872e);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;opacity:0;transform:translateY(-60vh);animation:introTop 1.1s cubic-bezier(.2,.9,.25,1) .5s forwards}
  #intro .t2{font-size:19px;letter-spacing:3px;color:#5a4a82;opacity:0;transform:translateY(60vh);animation:introBot 1.1s cubic-bezier(.2,.9,.25,1) .5s forwards}
  @keyframes introTop{to{opacity:1;transform:none}}
  @keyframes introBot{to{opacity:1;transform:none}}
  html.boot.show body>*:not(#intro){opacity:1;transition:opacity .7s ease .1s}
  @keyframes appin{from{opacity:0;transform:translateY(24px) scale(.985)}}
  @keyframes navin{from{opacity:0;transform:translateX(-30px)}}

  /* ===== Winter Luxury / Midnight Frost ===== */
  html[data-theme="dark"]{--bg:#0B101B;--card:rgba(20,29,46,.55);--line:rgba(255,255,255,.12);--text:#E8EEF8;--dim:#98A6BD;--acc:#7DD3FC;--onacc:#04243a;--gold:#E5C07B;--pine:#10B981;--bad:#FB7185;--navbg:rgba(14,21,36,.62);--navsolid:#0f1726;--pill:rgba(125,211,252,.14);--hover:rgba(255,255,255,.06);--field:rgba(255,255,255,.05);--shadow:0 14px 44px rgba(0,0,0,.45);--rim:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -22px 30px -26px rgba(125,211,252,.28);--snow:255,255,255}
  html[data-theme="light"]{--bg:#F8FAFC;--card:rgba(255,255,255,.66);--line:rgba(15,23,42,.12);--text:#0F172A;--dim:#526079;--acc:#0369A1;--onacc:#ffffff;--gold:#8A5F12;--pine:#047857;--bad:#BE123C;--navbg:rgba(255,255,255,.7);--navsolid:#f4f7fb;--pill:rgba(3,105,161,.10);--hover:rgba(15,23,42,.05);--field:rgba(15,23,42,.04);--shadow:0 12px 36px rgba(71,85,105,.16);--rim:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -22px 30px -26px rgba(56,189,248,.35);--snow:120,150,190}
  html{background:var(--bg)}
  body{background:transparent!important}
  #snow,#garland{display:none!important}
  #frost-bg{position:fixed;inset:0;z-index:-2;pointer-events:none;overflow:hidden}
  #frost-bg::before{content:"";position:absolute;inset:-12%;background:
    radial-gradient(46% 40% at 14% 8%,rgba(125,211,252,.20),transparent 70%),
    radial-gradient(40% 36% at 86% 16%,rgba(229,192,123,.12),transparent 70%),
    radial-gradient(48% 44% at 72% 96%,rgba(16,185,129,.12),transparent 70%),
    radial-gradient(14% 14% at 30% 62%,rgba(125,211,252,.10),transparent 70%),
    radial-gradient(10% 10% at 58% 34%,rgba(229,192,123,.09),transparent 70%);
    animation:frostdrift 42s ease-in-out infinite alternate;will-change:transform}
  html[data-theme="light"] #frost-bg::before{opacity:.75}
  #frost-bg::after{content:"";position:absolute;inset:0;opacity:.06;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
  @keyframes frostdrift{to{transform:translate3d(3%,2%,0) scale(1.06)}}
  #frost-snow{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
  #frost-burst{position:fixed;inset:0;width:100%;height:100%;z-index:9998;pointer-events:none}
  html.nofx #frost-snow,html.nofx #frost-burst{display:none}
  html.nofx #frost-bg::before{animation:none}

  .card,.tilebox{position:relative;background:var(--card)!important;-webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%);border:1px solid var(--line)!important;box-shadow:var(--shadow),var(--rim)!important}
  .card::before{content:""!important;display:block!important;position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(125,211,252,.16),transparent 62%)}
  html[data-theme="light"] .card::before{background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(56,189,248,.20),transparent 62%)}
  .card:hover::before{opacity:1}
  html.nofx .card::before{display:none!important}
  .card:hover{border-color:rgba(125,211,252,.38)!important}
  html[data-theme="light"] .card:hover{border-color:rgba(3,105,161,.35)!important}
  input,select,textarea{background:var(--field)!important}
  h2{background:linear-gradient(100deg,var(--text) 0%,var(--acc) 38%,var(--gold) 58%,var(--text) 82%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:frostshim 12s linear infinite}
  html.nofx h2{animation:none;background:none;-webkit-text-fill-color:var(--text);color:var(--text)}
  @keyframes frostshim{to{background-position:-260% 0}}
  nav{background:var(--navbg)!important;-webkit-backdrop-filter:blur(22px) saturate(150%)!important;backdrop-filter:blur(22px) saturate(150%)!important;box-shadow:var(--shadow),var(--rim)!important}
  nav b .ic{background:linear-gradient(135deg,#7DD3FC,#E5C07B)!important;color:#0B101B!important;box-shadow:0 6px 18px rgba(125,211,252,.35)!important}
  nav button[data-t].on::before{background:var(--gold)!important}
  .go{box-shadow:0 6px 18px -8px rgba(125,211,252,.55)!important}
  html[data-theme="light"] .go{box-shadow:0 6px 18px -8px rgba(3,105,161,.5)!important}
  .toast{animation:frostpop .55s cubic-bezier(.34,1.56,.64,1)!important}
  @keyframes frostpop{from{opacity:0;transform:translateY(14px) scale(.92)}}
  nav b{background:transparent!important}
  .nv-foot,.nv-ver{display:none!important}
  .nv-fx.off .ic{opacity:.45}
  @media(prefers-reduced-motion:reduce){#frost-bg::before,h2{animation:none!important}}
  `;
  document.head.append(css);

  // ---------- боковая панель: кнопка сворачивания, нижний блок ----------
  const nav = document.querySelector('nav');
  if (nav) {
    const b = nav.querySelector('b');
    const tog = document.createElement('button'); tog.id = 'nv_tog'; tog.title = 'Свернуть / развернуть меню'; tog.textContent = '☰';
    tog.onclick = () => { const m = root.classList.toggle('navmin'); ls.set('rusty_nav', m ? 'closed' : 'open'); };
    b?.append(tog);
    // подсказки в свёрнутом виде
    nav.querySelectorAll('button[data-t]').forEach(x => x.title = x.querySelector('span')?.textContent || '');
    const foot = document.createElement('div'); foot.className = 'nv-foot';
    const t = document.createElement('button');
    const upd = () => { t.innerHTML = root.dataset.theme === 'dark' ? '<i class="ic">☀️</i><span>Светлая тема</span>' : '<i class="ic">🌙</i><span>Тёмная тема</span>'; };
    t.onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; ls.set('rusty_theme', root.dataset.theme); upd(); };
    upd(); foot.append(t);
    const fx = document.createElement('button'); fx.className = 'nv-fx'; fx.title = 'Reduce Festive Effects';
    const updFx = () => { const on = !root.classList.contains('nofx'); fx.classList.toggle('off', !on); fx.innerHTML = '<i class="ic">❄️</i><span>Эффекты: ' + (on ? 'вкл' : 'выкл') + '</span>'; };
    fx.onclick = () => { root.classList.toggle('nofx'); ls.set('rusty_fx', root.classList.contains('nofx') ? 'off' : 'on'); updFx(); };
    updFx(); foot.append(fx);
    const v = document.createElement('div'); v.className = 'nv-ver'; v.textContent = 'Rusty';
    foot.append(v); nav.append(foot);
  }


  // ---------- Midnight Frost: фон, снегопад, блики, искры, переключатель эффектов ----------
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ls.get('rusty_fx', reduceMotion ? 'off' : 'on') === 'off') root.classList.add('nofx');
  const fxOn = () => !root.classList.contains('nofx');
  const bg = document.createElement('div'); bg.id = 'frost-bg'; document.body.prepend(bg);
  const sc = document.createElement('canvas'); sc.id = 'frost-snow'; bg.after(sc);
  const bc = document.createElement('canvas'); bc.id = 'frost-burst'; document.body.append(bc);
  const sg = sc.getContext('2d'), bg2 = bc.getContext('2d');
  let W = 0, H = 0, DPR = 1, flakes = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function sizeCanvases() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    for (const c of [sc, bc]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
    const k = Math.max(.5, Math.min(1.6, W * H / (1920 * 1080)));
    const L = [{ n: 90, r: [.6, 1.2], v: [.12, .32], a: .45, d: .25, blur: 0 }, { n: 45, r: [1.2, 2.2], v: [.35, .7], a: .6, d: .6, blur: 0 }, { n: 12, r: [2.8, 4.4], v: [.9, 1.5], a: .32, d: 1.2, blur: 6 }];
    flakes = []; for (const l of L) for (let i = 0; i < Math.round(l.n * k); i++) flakes.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(...l.r), v: rnd(...l.v), a: l.a, d: l.d, blur: l.blur, ph: rnd(0, 6.28), sp: rnd(.4, 1) });
  }
  sizeCanvases(); addEventListener('resize', sizeCanvases);
  let wind = 0, windT = 0;
  addEventListener('pointermove', e => { windT = (e.clientX / Math.max(1, W) - .5) * 2.2; }, { passive: true });
  let last = performance.now();
  function snowLoop(t) {
    requestAnimationFrame(snowLoop);
    if (!fxOn() || document.hidden) { if (sg._clean !== true) { sg.clearRect(0, 0, sc.width, sc.height); sg._clean = true; } last = t; return; }
    sg._clean = false;
    const dt = Math.min(40, t - last) / 16.7; last = t;
    wind += (windT - wind) * .03;
    sg.setTransform(DPR, 0, 0, DPR, 0, 0); sg.clearRect(0, 0, W, H);
    const col = getComputedStyle(root).getPropertyValue('--snow').trim() || '255,255,255';
    for (const f of flakes) {
      f.ph += .012 * f.sp * dt;
      f.y += f.v * dt; f.x += (Math.sin(f.ph) * .25 + wind * f.d * .8) * dt;
      if (f.y > H + 8) { f.y = -8; f.x = rnd(0, W); }
      if (f.x > W + 8) f.x = -8; else if (f.x < -8) f.x = W + 8;
      sg.beginPath(); sg.fillStyle = `rgba(${col},${f.a})`;
      if (f.blur) { sg.shadowBlur = f.blur; sg.shadowColor = `rgba(${col},.6)`; } else sg.shadowBlur = 0;
      sg.arc(f.x, f.y, f.r, 0, 6.2832); sg.fill();
    }
  }
  requestAnimationFrame(snowLoop);

  // блик, следующий за курсором, на карточках
  let spotEv = null, spotRaf = 0;
  addEventListener('pointermove', e => {
    spotEv = e; if (spotRaf) return;
    spotRaf = requestAnimationFrame(() => {
      spotRaf = 0; const c = spotEv.target.closest?.('.card'); if (!c || !fxOn()) return;
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (spotEv.clientX - r.left) + 'px'); c.style.setProperty('--my', (spotEv.clientY - r.top) + 'px');
    });
  }, { passive: true });

  // искры шампанского и снежная пыльца при нажатии главных кнопок
  let sparks = [], sparkRaf = 0;
  function sparkLoop() {
    bg2.setTransform(DPR, 0, 0, DPR, 0, 0); bg2.clearRect(0, 0, W, H);
    sparks = sparks.filter(p => p.life > 0);
    for (const p of sparks) {
      p.life -= 1; p.vy += .06; p.x += p.vx; p.y += p.vy; p.vx *= .985;
      bg2.globalAlpha = Math.max(0, p.life / p.max); bg2.fillStyle = p.c; bg2.beginPath(); bg2.arc(p.x, p.y, p.r, 0, 6.2832); bg2.fill();
    }
    bg2.globalAlpha = 1;
    sparkRaf = sparks.length ? requestAnimationFrame(sparkLoop) : 0;
    if (!sparks.length) bg2.clearRect(0, 0, W, H);
  }
  addEventListener('click', e => {
    if (!fxOn() || !e.target.closest?.('button.go, .go')) return;
    const cols = ['#E5C07B', '#F3DDA6', '#7DD3FC', '#ffffff'];
    for (let i = 0; i < 20; i++) { const a = rnd(0, 6.2832), v = rnd(1, 3.4); sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, r: rnd(1, 2.4), c: cols[i % 4], life: 38 + (i % 12), max: 50 }); }
    if (!sparkRaf) sparkRaf = requestAnimationFrame(sparkLoop);
  }, true);


  // ---------- убрать разделы «Память вайпа» и «Компактный вид» ----------
  const KILL = /память\s+вайпа|компактн/i;
  function killSections() {
    document.querySelectorAll('nav button').forEach(b => {
      if (!KILL.test(b.textContent || '')) return;
      const id = b.dataset.t; b.style.setProperty('display','none','important');
      if (id) { const sec = document.getElementById(id); if (sec) sec.style.setProperty('display','none','important'); }
    });
    document.querySelectorAll('section,.card,details,label,button').forEach(x => {
      if (x.closest('nav') || x.dataset.killed) return;
      const h = x.querySelector(':scope > b, :scope > h2, :scope > h3, :scope > summary');
      const own = h ? h.textContent : '';
      if (KILL.test(own) && !x.querySelector('section')) { x.style.setProperty('display','none','important'); x.dataset.killed = '1'; }
    });
  }
  killSections();
  new MutationObserver(() => killSections()).observe(document.body, { childList: true, subtree: true });

  // ---------- порядок разделов в меню ----------
  (function () {
    const nav = document.querySelector('nav'), foot = nav && nav.querySelector('.nv-foot'); if (!nav || !foot) return;
    const order = ['Карта', 'Электрика', 'Переработчик', 'Калькуляторы', 'Гниение', 'Примерочная', 'Предметы', 'Скрещивание'];
    const btns = [...nav.querySelectorAll('button[data-t]')];
    for (const name of order) {
      const b = btns.find(x => (x.querySelector('span')?.textContent || x.textContent).trim() === name);
      if (b) nav.insertBefore(b, foot);
    }
  })();

  // ---------- раздел «Настройки» ----------
  try { const ij = document.createElement('script'); ij.src = 'i18n.js'; ij.onload = ij.onerror = () => { const sj = document.createElement('script'); sj.src = 'settings.js'; document.body.append(sj); }; document.body.append(ij); } catch {}

  // ---------- вступительная сцена (до 5 секунд) ----------
  const intro = document.createElement('div'); intro.id = 'intro';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (root.classList.contains('nofx')) intro.classList.add('nofx');
  const W0 = Math.max(600, innerWidth), cols = ['#E5C07B', '#F59ABF', '#7DD3FC', '#ffffff', '#A7F3D0'];
  let gp = '', gb = '';
  for (let row = 0; row < 2; row++) {
    const y0 = 8 + row * 30, sag = 34 - row * 8, n = 7;
    for (let i = 0; i < n; i++) {
      const x1 = i * W0 / n, x2 = (i + 1) * W0 / n, cx = (x1 + x2) / 2;
      gp += `<path d="M${x1} ${y0} Q${cx} ${y0 + sag * 2} ${x2} ${y0}"/>`;
      for (let k = 1; k <= 3; k++) { const t = k / 4, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0, c = cols[(i * 3 + k + row) % cols.length]; gb += `<circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="5" fill="${c}" style="animation-delay:${((i + k + row) % 5) * .4}s;filter:drop-shadow(0 0 5px ${c})"/>`; }
    }
  }
  intro.innerHTML = `<svg class="gl" viewBox="0 0 ${W0} 130" preserveAspectRatio="none">${gp}${gb}</svg><div class="tx"><div class="t1">Rusty представляет</div><div class="t2">By: dexyvw</div><div class="lh">Выберите язык</div><div class="langs"></div></div>`;
  document.body.append(intro);
  const goMap = () => { try { document.querySelector('nav button[data-t="map"]')?.click(); } catch {} };
  let started = false;
  const run = (hold = 3500) => {
    if (started) return; started = true;
    goMap();   // старт сразу на «Карте»
    setTimeout(() => { root.classList.add('show'); intro.classList.add('out'); }, hold);   // сцена плавно гаснет, открывается интерфейс
    setTimeout(() => { intro.remove(); root.classList.remove('boot', 'show'); }, hold + 1200);
  };
  // выбор языка прямо в заставке
  const LNG = [['en', 'English'], ['ru', 'Русский'], ['zh', '中文'], ['de', 'Deutsch'], ['uk', 'Українська']];
  const savedLang = (() => { try { return localStorage.getItem('rusty_lang') || ''; } catch { return ''; } })();
  const lbox = intro.querySelector('.langs');
  const markLang = l => lbox.querySelectorAll('.lg').forEach(b => b.classList.toggle('on', b.dataset.l === l));
  for (const [k, n] of LNG) {
    const b = document.createElement('button'); b.className = 'lg'; b.dataset.l = k; b.textContent = n;
    b.onclick = () => { window.RustyI18n?.setLang(k); try { localStorage.setItem('rusty_lang', k); } catch {} markLang(k); if (!savedLang) { intro.querySelector('.lh').style.visibility = 'hidden'; run(2200); } };
    lbox.append(b);
  }
  markLang(savedLang || 'ru');
  if (still) { intro.remove(); root.classList.remove('boot'); goMap(); }
  else if (savedLang) { if (document.readyState === 'complete') run(); else addEventListener('load', () => run(), { once: true }); }
  else { root.classList.remove('show'); }   // первый запуск: ждём, пока человек выберет язык
})();
