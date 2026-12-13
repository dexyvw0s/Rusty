// Раздел «Карта»: карта сервера по IP / названию (RustMaps + BattleMetrics), фильтры фарма и лута, туториалы.
// Подключается из main.js после загрузки страницы. Ничего не ломает: старое содержимое раздела только скрывается.
(() => {
  'use strict';
  if (window.__rustyMapSec) return; window.__rustyMapSec = true;
  const bridge = window.api;
  const sec = document.getElementById('map');
  if (!sec) return;

  // ---------- что спрятать (код остаётся, просто убрано из меню) ----------
  const HIDE_TABS = ['conn', 'tracker', 'power', 'alarms', 'chat', 'cams'];

  // ---------- данные по монументам (по общим гайдам; версии игры меняются) ----------
  // cat: 'rt' (монументы), 'ore' (спавн руды и добыча), 'infra' (метро, ЛЭП, природные точки)
  const MON = [
    { re: /^launch site/, en: 'Launch Site', ru: 'Космодром (Launch Site)', size: 150, need: 'red', diesel: 0, note: 'Лучший лут, 3 элитных ящика, танк Bradley. Нужна красная карта.' },
    { re: /^military tunnel/, en: 'Military Tunnels', ru: 'Военные туннели', size: 110, need: 'red', diesel: 2, note: 'Нужна красная карта, элитные учёные, топ-лут.' },
    { re: /^power ?plant/, en: 'Power Plant', ru: 'Электростанция', size: 140, need: 'blue', gives: ['red'], diesel: 3, note: 'Красная карта в главном здании (нужны синяя + зелёная карты и предохранитель).' },
    { re: /^water treatment/, en: 'Water Treatment Plant', ru: 'Водоочистная станция', size: 140, need: 'blue', gives: ['red'], diesel: 3, note: 'Красная карта в центральном здании (нужна синяя карта и предохранитель).' },
    { re: /^airfield/, en: 'Airfield', ru: 'Аэродром', size: 150, need: 'blue', gives: ['red'], diesel: 4, note: 'Красная карта в подземном маршруте (зелёная + синяя карты, 2 предохранителя).' },
    { re: /^train ?yard/, en: 'Train Yard', ru: 'Ж/д депо (Train Yard)', size: 130, need: 'blue', gives: ['red'], note: 'Красная карта в главном здании после переключения рубильника на башне (нужна синяя карта).' },
    { re: /^arctic/, en: 'Arctic Research Base', ru: 'Арктическая база', size: 100, need: 'blue', gives: ['red'], note: 'Красная карта в гараже (нужна синяя карта).' },
    { re: /^large oil/, en: 'Large Oil Rig', ru: 'Большая нефтяная вышка', size: 60, gives: ['blue'], diesel: 4, note: 'Синяя карта у учёных, запертый ящик, нужен патрульный вертолёт рядом.' },
    { re: /^small oil/, en: 'Oil Rig', ru: 'Малая нефтяная вышка', size: 50, gives: ['blue'], diesel: 4, note: 'Синяя карта у учёных, запертый ящик.' },
    { re: /^nuclear missile|^missile/, en: 'Missile Silo', ru: 'Ракетная шахта', size: 80, diesel: 3, note: 'Дизель в бочках, ящики и учёные.' },
    { re: /^underwater lab/, en: 'Underwater Lab', ru: 'Подводная лаборатория', size: 60, need: 'green', gives: ['blue'], note: 'Нужна подводная лодка и зелёная/синяя карты.' },
    { re: /^ferry/, en: 'Ferry Terminal', ru: 'Паромный терминал', size: 90, gives: ['green'], recycler: true, note: 'Переработчик, зелёная карта, ящики.' },
    { re: /^satellite/, en: 'Satellite Dish', ru: 'Спутниковая тарелка', size: 100, need: 'green', gives: ['blue'], recycler: true, note: 'Синяя карта в домике-пазле (зелёная карта + предохранитель).' },
    { re: /^sphere tank/, en: 'The Dome', ru: 'Купол (Dome)', size: 70, need: 'green', recycler: true, diesel: 3, note: 'Дизель в бочках.' },
    { re: /^sewer/, en: 'Sewer Branch', ru: 'Канализация (Sewer Branch)', size: 80, need: 'green', gives: ['blue'], recycler: true, note: 'Синяя карта (зелёная карта + предохранитель).' },
    { re: /harbor/, en: 'Harbor', ru: 'Гавань (Harbor)', size: 120, need: 'green', gives: ['blue'], recycler: true, note: 'Синяя карта в боковом домике (зелёная карта + предохранитель), переработчик.' },
    { re: /^junkyard/, en: 'Junkyard', ru: 'Свалка (Junkyard)', size: 90, gives: ['green'], recycler: true, diesel: 4, note: 'Зелёная карта в офисе на мосту, 4 места с дизелем, переработчик.' },
    { re: /^gas ?station/, en: 'Gas Station', ru: 'Заправка', size: 45, gives: ['green'], recycler: true, note: 'Зелёная карта в офисе у кассы, переработчик, бочки у дороги.' },
    { re: /^super ?market/, en: 'Supermarket', ru: 'Супермаркет', size: 45, gives: ['green'], recycler: true, note: 'Зелёная карта в задней комнате, переработчик, бочки.' },
    { re: /^outpost/, en: 'Outpost', ru: 'Аванпост (Outpost)', size: 120, gives: ['blue'], recycler: true, note: 'Безопасная зона: синюю карту можно купить за 100 скрапа, переработчик, продают дизель.' },
    { re: /^bandit/, en: 'Bandit Camp', ru: 'Лагерь бандитов', size: 120, gives: ['green'], recycler: true, note: 'Безопасная зона: зелёную карту можно купить за 20 скрапа, переработчик.' },
    { re: /^light ?house/, en: 'Lighthouse', ru: 'Маяк', size: 40, note: 'Мелкая точка с бочками.' },
    { re: /^fishing village/, en: 'Fishing Village', ru: 'Рыбацкая деревня', size: 60, note: 'Рыбалка и мелкий лут.' },
    { re: /^military base/, en: 'Abandoned Military Base', ru: 'Заброшенная военная база', size: 100, note: 'Военный лут, ящики.' },
    { re: /^radtown/, en: 'Radtown', ru: 'Радтаун', size: 80, diesel: 2, note: 'Дизель: 2 места.' },
    { re: /^excavator/, en: 'Giant Excavator Pit', ru: 'Гигантский экскаватор', size: 130, note: 'Нужен дизель для запуска, даёт камень, серу, металл и МВК.' },
    { re: /^sulfur quarry/, en: 'Sulfur Quarry', ru: 'Серный карьер', size: 45, note: 'Добыча серы (нужен дизель).' },
    { re: /^hqm quarry/, en: 'HQM Quarry', ru: 'МВК карьер', size: 45, note: 'Добыча МВК (нужен дизель).' },
    { re: /^stone quarry/, en: 'Stone Quarry', ru: 'Каменный карьер', size: 45, note: 'Добыча камня и металла (нужен дизель).' },
    { re: /^warehouse/, en: 'Warehouse', ru: 'Склад', size: 40, note: 'Мелкий монумент с ящиками.' },
    { re: /^ranch/, en: 'Ranch', ru: 'Ранчо', size: 70, note: 'Лошади, ящики.' },
    { re: /^large barn/, en: 'Large Barn', ru: 'Большой амбар', size: 70, note: 'Лошади, ящики.' },
    { re: /^ziggurat/, en: 'Ziggurat', ru: 'Зиккурат', size: 70, note: 'Ящики и лут.' },
    { re: /^apartments/, en: 'Apartments Complex', ru: 'Жилой комплекс', size: 70, note: 'Ящики и лут.' },
  ];
  // Прочие названия RustMaps (по-русски, без данных о луте)
  const RU = [[/^cave/, 'Пещера'], [/god rock/, 'Скала (God Rock)'], [/wall rock/, 'Скала (3 Wall Rock)'], [/anvil rock/, 'Скала (Anvil Rock)'], [/^mountain/, 'Гора'],
    [/^swamp/, 'Болото'], [/^ice lake/, 'Ледяное озеро'], [/^lake/, 'Озеро'], [/^canyon/, 'Каньон'], [/^oasis/, 'Оазис'], [/^ruin/, 'Руины'],
    [/^water well/, 'Колодец'], [/^powerline/, 'ЛЭП'], [/^power substation/, 'Подстанция'], [/^tunnel entrance/, 'Вход в метро'], [/^iceberg/, 'Айсберг']];
  // Группы как в «Display Monuments» на RustMaps (точное деление в API не указано, поэтому числа могут отличаться на 1-2)
  const GROUPS = [['large', 'Large'], ['small', 'Small'], ['tiny', 'Tiny'], ['caves', 'Caves'], ['rocks', 'Rocks'], ['unique', 'Unique Environments']];
  const catOf = type => {
    const n = String(type || '').toLowerCase();
    if (/^cave/.test(n)) return 'caves';
    if (/god rock|wall rock|anvil rock|^mountain/.test(n)) return 'rocks';
    if (/^(swamp|ice lake|lake|canyon|oasis)/.test(n)) return 'unique';
    if (/water well|powerline|power substation|tunnel entrance|iceberg|^ruin/.test(n)) return 'tiny';
    if (/^(airfield|launch site|military tunnel|power ?plant|train ?yard|water treatment|excavator|arctic|large harbor|small harbor|outpost|bandit|nuclear missile|sphere tank|junkyard|satellite|sewer|large oil|small oil|ferry|underwater lab)/.test(n)) return 'large';
    return 'small';
  };
  const nameRu = type => { const n = String(type || '').toLowerCase(); const m = MON.find(x => x.re.test(n)); if (m) return m.ru; const r = RU.find(x => x[0].test(n)); return r ? r[1] : type; };
  const info = type => { const n = String(type || '').toLowerCase(); return MON.find(m => m.re.test(n)) || null; };
  const CARD = { green: ['Зелёная', '#4dff88'], blue: ['Синяя', '#3d9bff'], red: ['Красная', '#ff3d5c'] };
  const CELL = 146.28; // размер клетки сетки, м

  // ---------- стили ----------
  const st = document.createElement('style');
  st.textContent = `
  ${HIDE_TABS.map(t => `nav button[data-t="${t}"]`).join(',')}{display:none!important}
  main:has(#map.on){max-width:none!important}
  #rm *{box-sizing:border-box}
  #rm .rmrow{display:flex;gap:10px;flex-wrap:wrap;align-items:end}
  #rm input[type=text],#rm input[type=password],#rm input[type=number]{min-width:0}
  #rm .rmgrow{flex:1 1 260px}
  #rm .rmmsg{margin-top:8px;color:var(--dim);min-height:1.4em}
  #rm .rmmsg.bad{color:var(--bad)}
  #rm .rmres{display:flex;flex-direction:column;gap:6px;margin-top:8px}
  #rm .rmres button{text-align:left;cursor:pointer;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:8px 10px}
  #rm .rmres button:hover{border-color:var(--acc);box-shadow:0 0 10px rgba(47,243,255,.25)}
  #rm .rmmain{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}
  #rm .rmstagebox{flex:1 1 520px;min-width:300px}
  #rm .rmstage{position:relative;width:100%;aspect-ratio:1/1;max-height:80vh;margin:0 auto;overflow:hidden;border:1px solid var(--line);border-radius:10px;background:#02070a;cursor:grab;touch-action:none}
  #rm .rmstage.drag{cursor:grabbing}
  #rm .rmwrap{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
  #rm .rmwrap img{position:absolute;inset:0;width:100%;height:100%;user-select:none;-webkit-user-drag:none;pointer-events:none}
  #rm .rmwrap svg{position:absolute;inset:0;width:100%;height:100%}
  #rm .rmside{flex:0 0 300px;max-width:100%}
  #rm .rmside h3{margin:14px 0 6px;font-size:14px;letter-spacing:2px;text-transform:uppercase;color:var(--acc)}
  #rm .rmside h3:first-child{margin-top:0}
  #rm .rmside label{display:flex;gap:8px;align-items:center;margin:0 0 6px;color:var(--text);cursor:pointer}
  #rm .chips{display:flex;flex-wrap:wrap;gap:6px}
  #rm .chip{cursor:pointer;border:1px solid var(--line);border-radius:999px;padding:3px 10px;background:var(--bg);color:var(--text);font:inherit;font-size:13px}
  #rm .chip.on{border-color:var(--acc);color:var(--acc);box-shadow:0 0 10px rgba(47,243,255,.3)}
  #rm .dim{color:var(--dim);font-size:13px}
  #rm .soon{opacity:.45;filter:grayscale(1);pointer-events:none;user-select:none}
  #rm .howto{margin:10px 0;padding-left:20px;color:var(--text);font-size:14px;line-height:1.5}
  #rm .howto li{margin:4px 0}
  #rm .rmcard{border:1px solid var(--line);border-radius:10px;padding:10px;margin-top:10px;background:rgba(0,0,0,.25)}
  #rm .rmcard b{color:var(--acc)}
  #rm .tag{display:inline-block;margin:2px 4px 2px 0;padding:1px 8px;border-radius:999px;font-size:12px;border:1px solid currentColor}
  #rm .tutwrap{overflow:hidden;max-height:0;opacity:0;transition:max-height .6s cubic-bezier(.2,.8,.2,1),opacity .5s;margin-top:8px}
  #rm .tutwrap.open{max-height:520px;opacity:1}
  #rm .tutwrap iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:8px;background:#000;display:block}
  #rm .ring{animation:rmpulse 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes rmpulse{0%,100%{opacity:.9;transform:scale(1)}50%{opacity:.3;transform:scale(1.5)}}
  #rm .rmfit{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:8px}
  #rm details summary{cursor:pointer;color:var(--dim)}
  #rm .spy .rmrow{margin-top:8px}
  #rm .spy .wchips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  #rm .spy .wc{display:flex;align-items:center;gap:8px;padding:5px 10px;border:1px solid var(--line);border-radius:999px;background:var(--bg)}
  #rm .spy .wc .dot{width:9px;height:9px;border-radius:50%;background:#7c8798}
  #rm .spy .wc.on .dot{background:#35d27a;box-shadow:0 0 8px #35d27a}
  #rm .spy .wc button{all:unset;cursor:pointer;color:var(--dim);padding:0 2px}
  #rm .spy .wc button:hover{color:var(--bad)}
  #rm .spy .log{margin-top:10px;max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:10px}
  #rm .spy .ev{display:flex;gap:12px;padding:7px 12px;border-bottom:1px solid var(--line)}
  #rm .spy .ev:last-child{border-bottom:0}
  #rm .spy .ev .tm{color:var(--dim);white-space:nowrap;font-variant-numeric:tabular-nums}
  #rm .spy .ev.join b{color:#35d27a}#rm .spy .ev.leave b{color:var(--bad)}#rm .spy .ev.online b{color:var(--acc)}
  #rm .dm{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 5px!important;padding:7px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
  #rm .dm i{font-style:normal;color:var(--dim);margin-left:6px;font-size:13px}
  #rm .dm.off{opacity:.55;cursor:default}
  #rm .rmside h3.lootH{margin-top:18px;padding-top:12px;border-top:1px solid var(--line)}

  #rm .rmmain{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:14px;align-items:start}
  @media(max-width:1150px){#rm .rmmain{grid-template-columns:1fr}}
  #rm .rmside{display:flex;flex-direction:column;gap:12px;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;padding-right:2px}
  #rm .rmside .card{margin:0}
  #rm .rmside h3{margin:0 0 10px}
  #rm .rmph{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;color:var(--dim);line-height:1.5;padding:20px}
  #rm .grp{border-top:1px solid var(--line);padding:8px 0}
  #rm .grp:first-of-type{border-top:0}
  #rm .grp>summary{font-weight:600;color:var(--text);padding:2px 0 6px}
  #rm .fbox .grp:last-child{padding-bottom:0}
  #rm .spy .log{max-height:220px}
  #rm .rmgrow{display:flex!important;flex-direction:column;align-items:stretch!important;gap:4px}
  @media(prefers-reduced-motion:reduce){#rm .ring{animation:none}}
  `;
  document.head.append(st);

  // ---------- разметка ----------
  for (const el of [...sec.children]) if (el.tagName !== 'H2') el.style.display = 'none';
  const root = document.createElement('div'); root.id = 'rm';
  root.innerHTML = `
  <div class="rmmain" id="rm_main">
    <div class="rmstagebox card" style="padding:10px">
      <div class="rmstage" id="rm_stage">
        <div class="rmph" id="rm_ph"><div style="font-size:42px">🗺️</div><div>Добавь сервер справа: вставь ссылку с RustMaps,<br>и здесь появится его карта</div></div>
        <div class="rmwrap" id="rm_wrap"><img id="rm_img" alt=""><svg id="rm_svg" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg></div>
      </div>
      <div class="rmfit">
        <span class="dim">Колесо: масштаб, зажать и тянуть: двигать карту.</span>
        <button class="chip" id="rm_reset">Сбросить вид</button>
      </div>
    </div>
    <div class="rmside">
      <div class="card sbox">
        <h3>Добавить сервер</h3>
        <div class="rmrow">
          <button class="go" id="rm_open_rm">Открыть RustMaps</button>
          <button class="go" id="rm_open_bm" style="background:var(--card);color:var(--acc);border:1px solid var(--acc)">Открыть Rust BattleMetrics</button>
        </div>
        <ol class="howto">
          <li>Нажми на кнопку «Открыть RustMaps», откроется сайт RustMaps.</li>
          <li>На нём нажми на кнопку Server Search, туда введи название нужного сервера.</li>
          <li>Скопируй ссылку на страницу RustMaps и вставь в поле ниже.</li>
        </ol>
        <div class="rmrow">
          <label class="rmgrow">Ссылка RustMaps<input type="text" id="rm_link" style="width:100%" placeholder="https://rustmaps.com/map/…"></label>
          <button class="go" id="rm_loadlink">Добавить</button>
        </div>
        <div class="dim" id="rm_congrats" style="margin-top:8px;display:none">Поздравляю, вы добавили сервер в приложение. Приятной игры и хорошего вайпа :)</div>
        <div class="chips" id="rm_recent" style="margin-top:8px"></div>
        <div class="rmres" id="rm_res"></div>
        <div style="display:none"><input id="rm_q"><button id="rm_find"></button>
          <details id="rm_manual"><summary></summary><input id="rm_seed"><input id="rm_size"><button id="rm_load"></button></details></div>
        <details style="margin-top:8px" id="rm_keybox"><summary>Ключ RustMaps API</summary>
          <div class="rmrow" style="margin-top:8px">
            <label class="rmgrow">Ключ<input type="password" id="rm_key" style="width:100%" autocomplete="off"></label>
            <button class="go" id="rm_keysave">Сохранить</button>
            <button class="go" id="rm_keyget" style="background:var(--card);color:var(--acc);border:1px solid var(--acc)">Получить ключ</button>
          </div>
          <div class="dim" style="margin-top:6px">Ключ хранится только на этом компьютере и никуда, кроме api.rustmaps.com, не отправляется.</div>
        </details>
        <div class="rmmsg" id="rm_msg"></div>
      </div>
      <div class="card fbox">
        <h3>Функции карты</h3>
        <details class="grp" open><summary>Вид карты</summary>
          <select id="rm_view" style="display:none"></select>
          <details><summary>Подгонка маркеров</summary>
            <div class="rmfit">
              <label style="margin:0"><input type="checkbox" id="rm_flip"> Перевернуть Y</label>
              <label style="margin:0">Масштаб <input type="range" id="rm_scale" min="0.8" max="1.2" step="0.005" value="1"></label>
            </div>
            <div class="dim" id="rm_diag"></div>
            <div class="dim">Если иконки стоят не на тех местах, выбери вид «С иконками RustMaps» и подгони.</div>
          </details>
          <div class="rmfit"><label style="margin:0"><input type="checkbox" id="l_grid" checked> Сетка</label><label style="margin:0"><input type="checkbox" id="l_names" checked> Подписи</label></div>
        </details>
        <details class="grp" open><summary>Display Monuments</summary>
          <div id="dm_list"><div class="dim">Появится после загрузки карты.</div></div>
        </details>
        <details class="grp" open><summary>Лут</summary>
          <select id="f_mon" style="width:100%"></select>
          <div class="chips" style="margin-top:8px" id="f_chips"></div>
          <div id="f_info"></div>
        </details>
        <details class="grp"><summary>База</summary>
          <label><input type="checkbox" id="f_nb"> Радиус монументов (где нельзя строить)</label>
          <div class="dim">Радиусы условные. Ровную землю для базы лучше искать глазами на карте: зелёное и жёлтое без гор и воды вне красных кругов.</div>
        </details>
        <details class="grp"><summary>Heatmaps</summary>
          <div class="dim">Тепловые карты RustMaps (звери, ягоды, пенька, руда, спавн игроков, уровни лута) через API недоступны, поэтому здесь их показать нельзя.</div>
          <button class="go" id="hm_open" style="margin-top:8px;width:100%">Открыть эту карту на RustMaps</button>
        </details>
  <details class="grp spy soon" id="sp_card"><summary>Слежка 👀 <span class="dim" id="sp_srv">· находится на стадии разработки</span></summary>
                <div class="dim" id="sp_stat"></div>
        <div class="rmrow">
          <label class="rmgrow">Ник игрока или SteamID64<input type="text" id="sp_in" style="width:100%" placeholder="например  Agent Smith  или  76561198000000000"></label>
          <button class="go" id="sp_add">Добавить</button>
          <button class="go" id="sp_now" style="background:var(--card);color:var(--acc);border:1px solid var(--acc)">Опросить сейчас</button>
        </div>
        <div class="wchips" id="sp_chips"></div>
        <label style="margin-top:10px;display:flex;gap:8px;align-items:center"><input type="checkbox" id="sp_pop" checked> Всплывающее уведомление, когда следимый заходит или выходит</label>
        <details style="margin-top:6px"><summary>Ключ Steam API (нужен только для SteamID64)</summary>
          <div class="rmrow"><label class="rmgrow">Ключ<input type="password" id="sp_key" style="width:100%" autocomplete="off"></label><button class="go" id="sp_keysave">Сохранить</button></div>
          <div class="dim" style="margin-top:6px">По SteamID64 приложение узнаёт имя профиля Steam. Если в игре у человека другой ник, добавь ещё и игровой ник.</div>
        </details>
        <div class="log" id="sp_log"></div>
        <div class="dim" style="margin-top:8px">Сервер опрашивается раз в 30 секунд, пока приложение открыто. Время точное до ~30 секунд. То, что было до запуска слежки, неизвестно, кроме «в сети с…» для тех, кто уже играет.</div>
      </details>
      </div>
    </div>
  </div>`;
  sec.append(root);
  const $ = id => root.querySelector('#' + id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const msg = (t, bad) => { const m = $('rm_msg'); m.textContent = t || ''; m.classList.toggle('bad', !!bad); };

  let key = ls.get('rm_key', '');
  $('rm_key').value = key;
  if (!key) $('rm_keybox').open = true;
  $('rm_keysave').onclick = () => { key = $('rm_key').value.trim(); ls.set('rm_key', key); msg(key ? 'Ключ сохранён.' : 'Ключ удалён.'); };
  $('rm_keyget').onclick = () => window.open('https://rustmaps.com/dashboard');

  // ---------- запросы ----------
  const get = async url => { if (!bridge?.http) throw new Error('Карта работает только в приложении, не в браузере.'); return bridge.http(url); };
  const num = v => { const n = Number(v); return Number.isFinite(n) ? n : null; };

  // ссылка / ID RustMaps: https://rustmaps.com/map/<32 hex>, .../map/<размер>_<seed>, голый ID, «размер_seed» или «размер seed»
  function parseMapRef(t) {
    t = String(t || '').trim(); if (!t) return null;
    let m = t.match(/rustmaps\.com\/[^\s?#]*?([0-9a-f]{32})/i) || t.match(/^([0-9a-f]{32})$/i);
    if (m) return { id: m[1].toLowerCase() };
    m = t.match(/rustmaps\.com\/[^\s?#]*?(\d{4})_(-?\d+)/i) || t.match(/^(\d{3,4})[_\s:/-]+(-?\d{1,12})$/);
    if (m && +m[1] >= 1000 && +m[1] <= 6000) return { size: m[1], seed: m[2] };
    return null;
  }
  const refs = ls.get('rm_refs', {});      // ip:port -> ID карты, найденный пользователем
  let curSrv = null;

  async function findServer() {
    const q = $('rm_q').value.trim(); if (!q) return msg('Впиши IP или название сервера.', true);
    const direct = parseMapRef(q);
    if (direct) { curSrv = null; return direct.id ? loadMap(0, 0, '', '', { id: direct.id }) : loadMap(direct.size, direct.seed, '', ''); }
    const res = $('rm_res'); res.innerHTML = ''; msg('Ищу сервер…');
    try {
      const url = 'https://api.battlemetrics.com/servers?filter[game]=rust&filter[search]=' + encodeURIComponent(q) + '&page[size]=10&sort=-players';
      const j = await get(url), list = (j.data || []).map(s => {
        const a = s.attributes || {}, d = a.details || {}, rm = d.rust_maps || {};
        return { name: a.name, ip: a.ip, port: a.port, players: a.players, max: a.maxPlayers, seed: num(d.rust_world_seed ?? rm.seed), size: num(d.rust_world_size ?? rm.size), map: d.map || rm.mapName || '', src: d.src || '', img: d.map_image_url || '', ref: parseMapRef(rm.url || '') };
      });
      if (!list.length) return msg('Сервер не найден. Попробуй часть названия или впиши seed и размер вручную.', true);
      msg('Выбери сервер:');
      for (const s of list) {
        const b = document.createElement('button');
        b.innerHTML = `<b>${esc(s.name)}</b><br><span class="dim">${esc(s.ip)}:${esc(s.port)} · ${s.players ?? '?'}/${s.max ?? '?'} игроков · ${s.seed && s.size ? 'seed ' + s.seed + ', размер ' + s.size : 'seed неизвестен'}${s.map && !/procedural/i.test(s.map) ? ' · карта: ' + esc(s.map) : ''}</span>`;
        b.onclick = () => {
          spySetServer({ ip: s.ip, port: s.port, name: s.name });
          curSrv = s;
          const known = refs[s.ip + ':' + s.port] || s.ref?.id;
          if (s.seed && s.size) { $('rm_seed').value = s.seed; $('rm_size').value = s.size; }
          if (known) return loadMap(s.size || 0, s.seed || 0, s.name, s.src, { id: known });
          if (!(s.seed && s.size)) { $('rm_manual').open = true; return msg('Сервер не сообщил seed и размер. Вставь ссылку на карту с rustmaps.com (поле ниже) или впиши seed и размер вручную (в игре F1: server.seed и server.worldsize).', true); }
          if (s.map && !/procedural/i.test(s.map)) {
            msg('Сервер на кастомной карте («' + s.map + '»). Лучше всего вставить ссылку на неё с rustmaps.com. Если ссылки нет, можно попробовать по seed, но RustMaps может показать другую карту.', true);
            $('rm_manual').open = true;
            const bb = document.createElement('button'); bb.className = 'go'; bb.textContent = 'Попробовать по seed'; bb.onclick = () => loadMap(s.size, s.seed, s.name, s.src); $('rm_res').append(bb); return;
          }
          loadMap(s.size, s.seed, s.name, s.src);
        };
        res.append(b);
      }
    } catch (e) { msg('Не удалось найти сервер: ' + e.message, true); }
  }
  $('rm_find').onclick = findServer;
  $('rm_q').onkeydown = e => { if (e.key === 'Enter') findServer(); };
  $('rm_open_rm').onclick = () => window.open('https://rustmaps.com/');
  $('rm_open_bm').onclick = () => window.open('https://www.battlemetrics.com/servers/rust');
  const recent = ls.get('rm_recent', []);
  const drawRecent = () => {
    const box = $('rm_recent'); box.replaceChildren();
    for (const r of recent) { const b = document.createElement('button'); b.className = 'chip'; b.textContent = r.label; b.title = 'Открыть ещё раз'; b.onclick = () => r.id ? loadMap(0, 0, '', '', { id: r.id }) : loadMap(r.size, r.seed, '', ''); box.append(b); }
  };
  const rememberMap = (ref, label) => {
    const key2 = ref.id || ref.size + '_' + ref.seed;
    const i = recent.findIndex(r => (r.id || r.size + '_' + r.seed) === key2); if (i >= 0) recent.splice(i, 1);
    recent.unshift({ ...ref, label }); recent.length = Math.min(recent.length, 8); ls.set('rm_recent', recent); drawRecent();
  };
  drawRecent();
  $('rm_loadlink').onclick = () => {
    const r = parseMapRef($('rm_link').value);
    if (!r) return msg('Не похоже на ссылку RustMaps. Скопируй адрес страницы с сайта rustmaps.com (после поиска через Server Search) и вставь целиком.', true);
    r.id ? loadMap(0, 0, curSrv?.name || '', '', { id: r.id }) : loadMap(r.size, r.seed, curSrv?.name || '', '');
  };
  $('rm_link').onkeydown = e => { if (e.key === 'Enter') $('rm_loadlink').click(); };
  $('rm_load').onclick = () => {
    const seed = $('rm_seed').value.trim(), size = $('rm_size').value.trim();
    if (!/^\d+$/.test(seed) || !/^\d{4}$/.test(size)) return msg('Seed это число, размер от 1000 до 6000.', true);
    loadMap(size, seed, '');
  };

  // ---------- карта ----------
  let M = null; // { size, seed, data, mons:[{type,x,y,px,py,info}] }
  const view = { s: 1, x: 0, y: 0 };
  let active = { mon: '', cards: new Set(), diesel: false, recycler: false };
  const dmOn = ls.get('dm_on', { large: true, small: true, tiny: false, caves: false, rocks: false, unique: false });

  async function loadMap(size, seed, title, src, o = {}) {
    if (!key) { $('rm_keybox').open = true; return msg('Сначала вставь ключ RustMaps API (раздел «Ключ RustMaps API») и нажми «Сохранить».', true); }
    const byId = !!o.id;
    msg(byId ? 'Загружаю карту по ID ' + o.id.slice(0, 8) + '…' : 'Загружаю карту ' + size + ' / ' + seed + '…');
    try {
      const path = byId ? `https://api.rustmaps.com/v4/maps/${o.id}` : `https://api.rustmaps.com/v4/maps/${size}/${seed}?staging=false`;
      let j;
      try { j = await get(path + `#key=${encodeURIComponent(key)}`); }
      catch (e) {
        // сохранённый ID не сработал: пробуем по seed и размеру
        if (byId && /404/.test(e.message || '') && size && seed) { delete refs[(curSrv?.ip || '') + ':' + (curSrv?.port || '')]; ls.set('rm_refs', refs); return loadMap(size, seed, title, src); }
        throw e;
      }
      const d = j?.data; if (!d) throw new Error('Пустой ответ RustMaps');
      const realSize = Number(d.size) || Number(size), realSeed = d.seed ?? seed;
      build(d, realSize, title); $('rm_congrats').style.display = '';
      rememberMap(byId ? { id: o.id } : { size: String(realSize), seed: String(realSeed) }, (title ? title + ' · ' : '') + realSize + (realSeed ? ' / ' + realSeed : '') + (byId ? ' · ' + o.id.slice(0, 6) : ''));
      if (byId) { $('rm_seed').value = realSeed || ''; $('rm_size').value = realSize || ''; if (curSrv) { refs[curSrv.ip + ':' + curSrv.port] = o.id; ls.set('rm_refs', refs); } }
      msg((title ? title + ' · ' : '') + 'карта ' + realSize + (realSeed ? ' / seed ' + realSeed : '') + (byId ? ' (по ссылке)' : '') + ' · монументов: ' + M.mons.length + (!byId && src === 'jw' ? ' · ⚠ seed взят с сайта just-wiped, он может быть устаревшим' : ''), !byId && src === 'jw');
      const chk = document.createElement('div'); chk.className = 'dim'; chk.style.cssText = 'font-size:12px;margin-top:6px';
      chk.textContent = 'Не сходится с игрой? Нажми F1 в игре и введи server.seed и server.worldsize, либо добавь сервер заново: найди его через Server Search на RustMaps и вставь ссылку в поле выше.';
      const lk = document.createElement('button'); lk.textContent = 'Открыть эту карту на RustMaps (сверить)'; lk.style.marginTop = '6px';
      lk.onclick = () => window.open(d.url || (byId ? 'https://rustmaps.com/map/' + o.id : 'https://rustmaps.com/map/' + size + '_' + seed));
      $('rm_res').append(chk, lk);
    } catch (e) {
      const t = e.message || '';
      if (/401/.test(t)) msg('RustMaps не принял ключ (401). Проверь ключ.', true);
      else if (/404/.test(t)) fallback404(size, seed, title, byId, o.id);
      else if (/400/.test(t)) msg('RustMaps: недопустимый размер карты (от 1000 до 6000).', true);
      else if (/409/.test(t)) msg('Карта ещё готовится на RustMaps. Попробуй через пару минут.', true);
      else if (/429/.test(t)) msg('Лимит запросов RustMaps. Подожди и повтори.', true);
      else msg('Не удалось загрузить карту: ' + t, true);
    }
  }

  // 404: это кастомная карта (например, Atlas) или seed неверный. Даём выход, а не тупик.
  function fallback404(size, seed, title, byId, id) {
    $('rm_manual').open = true;
    if (size) $('rm_size').value = size; if (seed) $('rm_seed').value = seed;
    const res = $('rm_res');
    res.querySelectorAll('.fb').forEach(x => x.remove());
    const box = document.createElement('div'); box.className = 'rmcard fb';
    box.innerHTML = byId
      ? `<b>RustMaps не нашёл карту с таким ID.</b><div class="dim" style="margin-top:6px">Проверь ссылку целиком (rustmaps.com/map/…). Если карта приватная или чужая, API её не отдаст.</div>`
      : `<b>RustMaps не знает карту по seed ${esc(seed)} и размеру ${esc(size)}.</b><div class="dim" style="margin-top:6px">По seed находятся только стандартные карты. Кастомные (как у Atlas и других модовых серверов) ищутся по ссылке. Открой rustmaps.com, найди карту сервера, скопируй адрес страницы и вставь в поле «Ссылка RustMaps» выше.</div>`;
    const row = document.createElement('div'); row.className = 'rmrow'; row.style.marginTop = '8px';
    const o1 = document.createElement('button'); o1.className = 'go'; o1.textContent = 'Открыть rustmaps.com'; o1.onclick = () => window.open('https://rustmaps.com/');
    row.append(o1);
    if (curSrv?.img) { const o2 = document.createElement('button'); o2.className = 'go'; o2.textContent = 'Показать картинку карты с сервера'; o2.onclick = () => { build({ size: Number(size) || 4000, monuments: [], rawImageUrl: curSrv.img }, Number(size) || 4000, title); msg('Показана картинка, которую отдаёт сам сервер, без монументов и фильтров.'); }; row.append(o2); }
    box.append(row); res.append(box);
    msg('RustMaps не нашёл эту карту (404). Вставь ссылку на неё ниже.', true);
    $('rm_link').focus();
  }

  function build(d, size, title) {
    const raw = (d.monuments || []).filter(m => m && m.coordinates);
    const xs = raw.map(m => +m.coordinates.x), ys = raw.map(m => +m.coordinates.y);
    const centered = raw.length && (Math.min(...xs) < 0 || Math.min(...ys) < 0);
    M = { size, d, centered, mons: raw.map(m => ({ type: m.nameOverride || m.type, rtype: m.type, x: +m.coordinates.x, y: +m.coordinates.y, info: info(m.type), cat: catOf(m.type), ru: nameRu(m.nameOverride || m.type) })) };
    $('rm_diag').textContent = raw.length ? `Режим координат: ${centered ? 'от центра (метры)' : 'от угла'}; x ${Math.min(...xs).toFixed(0)}…${Math.max(...xs).toFixed(0)}, y ${Math.min(...ys).toFixed(0)}…${Math.max(...ys).toFixed(0)}` : 'Монументов нет в данных';
    // варианты картинки
    const opts = [];
    if (d.rawImageUrl) opts.push(['raw', 'Чистая карта', d.rawImageUrl]);
    if (d.imageUrl) opts.push(['img', 'С иконками RustMaps', d.imageUrl]);
    if (d.imageIconUrl) opts.push(['icon', 'Иконки отдельно', d.imageIconUrl]);
    M.imgs = opts;
    $('rm_view').innerHTML = opts.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('');
    const def = opts.find(o => o[0] === 'img') || opts[0] || [];   // по умолчанию «С иконками RustMaps»
    if (def[0]) $('rm_view').value = def[0];
    $('rm_img').src = def[2] || '';
    if (!opts.length) msg('RustMaps не дал картинку карты, видны только маркеры.', true);
    // список монументов
    const types = new Map();
    for (const m of M.mons) if (m.info) types.set(m.info.ru, (types.get(m.info.ru) || 0) + 1);
    $('f_mon').innerHTML = '<option value="">Любой монумент</option>' + [...types].sort((a, b) => a[0].localeCompare(b[0], 'ru')).map(([k, n]) => `<option value="${esc(k)}">${esc(k)} (${n})</option>`).join('');
    active = { mon: '', cards: new Set(), diesel: false, recycler: false };
    drawDM(); drawChips(); $('f_info').innerHTML = '';
    $('rm_ph').style.display = 'none';
    resetView(); render();
  }

  function pos(m) {
    const k = +$('rm_scale').value || 1, flip = $('rm_flip').checked, S = M.size;
    let px, py;
    if (M.centered) { px = m.x / S * k + .5; py = .5 - (m.y / S * k) * (flip ? -1 : 1); }
    else { px = m.x / S; py = flip ? m.y / S : 1 - m.y / S; px = (px - .5) * k + .5; py = (py - .5) * k + .5; }
    return [px * 1000, py * 1000];
  }

  const gridName = i => { let s = ''; i++; while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; };

  const lootOn = () => !!(active.mon || active.cards.size || active.diesel || active.recycler);
  // подсветка по фильтрам «Лут»: null — фильтры не включены
  function matches(m) {
    if (!lootOn()) return null;
    const f = active, i = m.info; if (!i) return false;
    let ok = true;
    if (f.mon) ok = ok && i.ru === f.mon;
    for (const c of f.cards) ok = ok && !!i.gives?.includes(c);
    if (f.diesel) ok = ok && !!i.diesel;
    if (f.recycler) ok = ok && !!i.recycler;
    return ok;
  }

  function drawDM() {
    const cnt = {}; for (const m of M.mons) cnt[m.cat] = (cnt[m.cat] || 0) + 1;
    const wp = M.d.waterPipes;
    $('dm_list').innerHTML = GROUPS.map(([k, t]) => `<label class="dm"><span>${t}<i>${cnt[k] || 0}</i></span><input type="checkbox" data-k="${k}"${dmOn[k] ? ' checked' : ''}></label>`).join('')
      + `<label class="dm off" title="RustMaps отдаёт только количество, без координат"><span>Water Pipes<i>${wp ?? '—'}</i></span><input type="checkbox" disabled></label>`;
    $('dm_list').querySelectorAll('input[data-k]').forEach(c => c.onchange = () => { dmOn[c.dataset.k] = c.checked; ls.set('dm_on', dmOn); render(); });
  }
  $('hm_open').onclick = () => window.open((M && M.d.url) || 'https://rustmaps.com/');

  function render() {
    if (!M) return;
    const svg = $('rm_svg'), s = view.s, parts = [];
    // сетка
    if ($('l_grid').checked) {
      const n = M.size / CELL, step = 1000 / n;
      for (let i = 0; i <= n; i++) { const v = i * step; parts.push(`<line x1="${v}" y1="0" x2="${v}" y2="1000" stroke="rgba(255,255,255,.18)" stroke-width="${.8 / s}"/><line x1="0" y1="${v}" x2="1000" y2="${v}" stroke="rgba(255,255,255,.18)" stroke-width="${.8 / s}"/>`); }
      const fs = 9 / s;
      for (let i = 0; i < n; i++) parts.push(`<text x="${i * step + 2 / s}" y="${fs + 1 / s}" font-size="${fs}" fill="rgba(255,255,255,.7)">${gridName(i)}</text><text x="${2 / s}" y="${i * step + fs + 1 / s}" font-size="${fs}" fill="rgba(255,255,255,.7)">${i}</text>`);
    }
    // радиусы больших и малых монументов
    if ($('f_nb').checked) for (const m of M.mons) if (m.cat === 'large' || m.cat === 'small') { const r = (m.info?.size || 50) / M.size * 1000, [x, y] = pos(m); parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,61,92,.18)" stroke="rgba(255,61,92,.7)" stroke-width="${1 / s}"/>`); }
    // монументы по группам Display Monuments; найденные фильтром «Лут» видны всегда
    const names = $('l_names').checked, loot = lootOn();
    for (let idx = 0; idx < M.mons.length; idx++) {
      const m = M.mons[idx], hit = matches(m), shown = !!dmOn[m.cat];
      if (hit !== true && !shown) continue;
      const [x, y] = pos(m), dim = loot && hit === false;
      const big = m.cat === 'large', r = (hit === true ? 6.5 : big ? 5.2 : m.cat === 'small' ? 4.2 : 3) / s;
      const col = m.info?.gives?.length ? CARD[m.info.gives[0]][1] : big ? '#2ff3ff' : m.cat === 'small' ? '#ffd23d' : '#9aa6bd';
      parts.push(`<g data-m="${idx}" style="cursor:pointer" opacity="${dim ? .22 : 1}">`);
      if (hit === true) parts.push(`<circle class="ring" cx="${x}" cy="${y}" r="${r * 1.9}" fill="none" stroke="${col}" stroke-width="${1.6 / s}"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#000" stroke-width="${1 / s}"><title>${esc(m.ru)}</title></circle>`);
      if (names && (hit === true || (!loot && (big ? s >= .99 : s >= 2.2)))) parts.push(`<text x="${x + r + 3 / s}" y="${y + 3 / s}" font-size="${10 / s}" fill="#fff" stroke="#000" stroke-width="${2.6 / s}" paint-order="stroke">${esc(m.ru)}</text>`);
      parts.push('</g>');
    }
    svg.innerHTML = parts.join('');
    svg.querySelectorAll('g[data-m]').forEach(g => g.onclick = () => {
      const m = M.mons[+g.dataset.m]; if (!m?.info) return;
      active.mon = m.info.ru; $('f_mon').value = active.mon;
      render(); showInfo();
    });
  }

  // ---------- масштаб и перемещение ----------
  const stage = $('rm_stage'), wrap = $('rm_wrap');
  const sz = () => stage.clientWidth;
  function apply() { wrap.style.width = wrap.style.height = sz() + 'px'; wrap.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.s})`; }
  function clamp() { const w = sz(); view.x = Math.min(0, Math.max(w - w * view.s, view.x)); view.y = Math.min(0, Math.max(w - w * view.s, view.y)); }
  function resetView() { view.s = 1; view.x = view.y = 0; apply(); }
  let raf = 0; const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
  stage.addEventListener('wheel', e => {
    e.preventDefault(); const r = stage.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top;
    const ns = Math.min(8, Math.max(1, view.s * (e.deltaY < 0 ? 1.18 : 1 / 1.18)));
    view.x = cx - (cx - view.x) * ns / view.s; view.y = cy - (cy - view.y) * ns / view.s; view.s = ns; clamp(); apply(); later();
  }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  stage.addEventListener('pointermove', e => { if (!drag) return; view.x = drag.vx + e.clientX - drag.x; view.y = drag.vy + e.clientY - drag.y; clamp(); apply(); });
  const end = () => { drag = null; stage.classList.remove('drag'); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  addEventListener('resize', () => { if (M) { apply(); } });
  $('rm_reset').onclick = () => { resetView(); render(); };
  $('rm_view').onchange = () => { const o = M.imgs.find(o => o[0] === $('rm_view').value); if (o) $('rm_img').src = o[2]; };
  for (const id of ['rm_flip', 'rm_scale', 'l_grid', 'l_names', 'f_nb']) $(id).oninput = $(id).onchange = render;

  // ---------- фильтры лута ----------
  function drawChips() {
    const defs = [['green', 'Зелёная карта'], ['blue', 'Синяя карта'], ['red', 'Красная карта'], ['diesel', 'Дизель'], ['recycler', 'Переработчик']];
    $('f_chips').innerHTML = defs.map(([k, t]) => {
      const on = k === 'diesel' ? active.diesel : k === 'recycler' ? active.recycler : active.cards.has(k);
      return `<button class="chip${on ? ' on' : ''}" data-k="${k}">${t}</button>`;
    }).join('');
    $('f_chips').querySelectorAll('.chip').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'diesel') active.diesel = !active.diesel; else if (k === 'recycler') active.recycler = !active.recycler;
      else active.cards.has(k) ? active.cards.delete(k) : active.cards.add(k);
      drawChips(); render();
    });
  }
  $('f_mon').onchange = () => {
    active.mon = $('f_mon').value; render(); showInfo();
  };

  let tutIds = [], tutI = 0, tutFor = '';
  function showInfo() {
    const box = $('f_info'); box.innerHTML = '';
    if (!active.mon) return;
    const ms = M.mons.filter(m => m.info?.ru === active.mon), i = ms[0]?.info;
    const tags = [];
    if (i?.gives) for (const c of i.gives) tags.push(`<span class="tag" style="color:${CARD[c][1]}">${CARD[c][0]} карта</span>`);
    if (i?.diesel) tags.push(`<span class="tag" style="color:#ffd23d">Дизель: ${i.diesel}</span>`);
    if (i?.recycler) tags.push(`<span class="tag" style="color:#2ff3ff">Переработчик</span>`);
    if (i?.need) tags.push(`<span class="tag" style="color:${CARD[i.need][1]}">Нужна ${CARD[i.need][0].toLowerCase()} карта</span>`);
    // где на сетке
    const cells = ms.map(m => { const [x, y] = pos(m); const n = M.size / CELL; return gridName(Math.min(n - 1, Math.floor(x / 1000 * n))) + Math.min(Math.floor(n) , Math.floor(y / 1000 * n)); });
    box.innerHTML = `<div class="rmcard"><b>${esc(active.mon)}</b> · на карте: ${ms.length}<div style="margin:6px 0">${tags.join('') || '<span class="dim">Данных о луте нет.</span>'}</div>
      <div class="dim">${esc(i?.note || '')}</div>
      <div class="dim" style="margin-top:6px">Клетки сетки: ${esc(cells.join(', '))}</div>
      <div class="dim" style="margin-top:6px">Данные по общим гайдам, после обновлений игры могут отличаться.</div>
      <button class="go" id="tut_btn" style="margin-top:8px">Туториал</button>
      <div class="tutwrap" id="tut"><div id="tut_body" class="dim"></div></div></div>`;
    $('f_info').querySelector('#tut_btn').onclick = () => openTutorial(i?.en || active.mon);
  }

  async function openTutorial(name) {
    const tut = root.querySelector('#tut'), body = root.querySelector('#tut_body');
    if (tut.classList.contains('open') && tutFor === name) { tut.classList.remove('open'); return; }
    tut.classList.add('open'); body.textContent = 'Ищу видео…';
    try {
      if (tutFor !== name) {
        const q = encodeURIComponent('Rust ' + name + ' monument guide');
        const r = await get('https://www.youtube.com/results?search_query=' + q);
        tutIds = r.ids || []; tutI = 0; tutFor = name;
      }
      const draw = () => {
        if (!tutIds.length) { body.innerHTML = `Видео не нашлось. <button class="chip" id="tut_web">Искать на YouTube</button>`; root.querySelector('#tut_web').onclick = () => window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent('Rust ' + name + ' monument guide')); return; }
        const id = tutIds[tutI];
        body.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
          <div class="rmfit"><button class="chip" id="tut_prev">←</button><span class="dim">${tutI + 1} / ${tutIds.length}</span><button class="chip" id="tut_next">→</button><button class="chip" id="tut_web">Открыть в браузере</button></div>`;
        root.querySelector('#tut_prev').onclick = () => { tutI = (tutI + tutIds.length - 1) % tutIds.length; draw(); };
        root.querySelector('#tut_next').onclick = () => { tutI = (tutI + 1) % tutIds.length; draw(); };
        root.querySelector('#tut_web').onclick = () => window.open('https://www.youtube.com/watch?v=' + id);
      };
      draw();
    } catch (e) {
      body.innerHTML = `Не удалось загрузить видео (${esc(e.message)}). <button class="chip" id="tut_web">Искать на YouTube</button>`;
      root.querySelector('#tut_web').onclick = () => window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent('Rust ' + name + ' monument guide'));
    }
  }


  // ---------- Слежка: кто зашёл и вышел ----------
  let srv = null, cur = null, timer = 0, lastPoll = 0, lastErr = '';
  let watch = ls.get('sp_watch', []), evs = ls.get('sp_log', []);
  let steamKey = ls.get('sp_key', '');
  $('sp_key').value = steamKey;
  const hm = t => new Date(t).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dt = t => { const d = new Date(t), today = new Date(); return (d.toDateString() === today.toDateString() ? 'сегодня' : d.toLocaleDateString('ru', { day: '2-digit', month: '2-digit' })) + ' ' + hm(t); };
  const saveSpy = () => { ls.set('sp_watch', watch); ls.set('sp_log', evs.slice(-300)); };
  const matchW = name => watch.find(w => name.toLowerCase().includes(w.nick.toLowerCase()));
  const pop = text => { if ($('sp_pop').checked) { try { bridge.popup?.(text, { x: 1, y: 0 }, {}); } catch {} } };

  function spySetServer(s) {
    srv = s; // Слежка пока в разработке: опрос сервера отключён
  }

  async function poll() {
    if (!srv) return;
    if (!watch.length) { lastPoll = Date.now(); drawSpy(); return; }
    try {
      const r = await get(`https://a2s.rusty/players?ip=${encodeURIComponent(srv.ip)}&port=${srv.port}`);
      const now = Date.now(), next = new Map();
      for (const p of r.players || []) { const w = matchW(p.name); if (w) next.set(p.name, { w, since: now - (p.duration || 0) * 1000 }); }
      const first = cur === null, name = srv.name || srv.ip;
      for (const [n, v] of next) if (!cur?.has(n)) {
        if (first) { const last = [...evs].reverse().find(e => e.nick === n && e.srv === name); if (!(last && (last.type === 'online' || last.type === 'join'))) evs.push({ t: v.since, nick: n, type: 'online', srv: name }); }
        else { evs.push({ t: now, nick: n, type: 'join', srv: name }); pop(n + ' зашёл на сервер'); }
      }
      if (cur) for (const [n] of cur) if (!next.has(n)) { evs.push({ t: now, nick: n, type: 'leave', srv: name }); pop(n + ' вышел с сервера'); }
      cur = next; lastErr = ''; lastPoll = now; saveSpy();
    } catch (e) { lastErr = e.message || String(e); lastPoll = Date.now(); }
    drawSpy();
  }

  function drawSpy() {
    $('sp_stat').textContent = !watch.length ? 'Добавь ник или SteamID64 того, за кем следить.' : lastErr ? 'Сервер не ответил: ' + lastErr + '. Повторю через 30 секунд.' : lastPoll ? 'Последний опрос в ' + hm(lastPoll) + (cur ? ' · сейчас в сети из списка: ' + cur.size : '') : 'Опрашиваю…';
    $('sp_chips').innerHTML = watch.map((w, i) => {
      const on = cur && [...cur.values()].some(v => v.w === w);
      return `<span class="wc${on ? ' on' : ''}"><span class="dot"></span>${esc(w.nick)}${w.steam ? ' <span class="dim">(Steam)</span>' : ''}<button data-i="${i}" title="Убрать">✕</button></span>`;
    }).join('');
    $('sp_chips').querySelectorAll('button').forEach(b => b.onclick = () => { watch.splice(+b.dataset.i, 1); cur = null; saveSpy(); drawSpy(); poll(); });
    const L = { join: 'зашёл', leave: 'вышел', online: 'уже в сети с этого времени' };
    const rows = evs.filter(e => watch.some(w => e.nick.toLowerCase().includes(w.nick.toLowerCase()))).slice(-100).reverse();
    $('sp_log').innerHTML = rows.length ? rows.map(e => `<div class="ev ${e.type}"><span class="tm">${esc(dt(e.t))}</span><span><b>${esc(e.nick)}</b> ${L[e.type]} <span class="dim">· ${esc(e.srv || '')}</span></span></div>`).join('') : '<div class="ev"><span class="dim">Пока событий нет.</span></div>';
  }

  async function addWatch() {
    let v = $('sp_in').value.trim(); if (!v) return;
    let steam = false;
    if (/^\d{17}$/.test(v)) {
      if (!steamKey) { $('sp_key').closest('details').open = true; return msg('Для SteamID64 нужен ключ Steam API (поле ниже) либо впиши игровой ник.', true); }
      try {
        const j = await get(`https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${encodeURIComponent(steamKey)}&steamids=${v}`);
        const name = j?.response?.players?.[0]?.personaname;
        if (!name) return msg('Игрок с таким SteamID64 не найден.', true);
        v = name; steam = true;
      } catch (e) { return msg('Не удалось узнать имя по SteamID64: ' + e.message, true); }
    }
    if (watch.some(w => w.nick.toLowerCase() === v.toLowerCase())) return msg('Этот игрок уже в списке.', true);
    watch.push({ nick: v, steam }); $('sp_in').value = ''; cur = null; saveSpy(); msg('Добавлено: ' + v); drawSpy(); poll();
  }
  $('sp_add').onclick = addWatch;
  $('sp_in').onkeydown = e => { if (e.key === 'Enter') addWatch(); };
  $('sp_now').onclick = poll;
  $('sp_keysave').onclick = () => { steamKey = $('sp_key').value.trim(); ls.set('sp_key', steamKey); msg(steamKey ? 'Ключ Steam сохранён.' : 'Ключ Steam удалён.'); };
  drawSpy();

  // перерисовка при открытии вкладки (размеры карты зависят от видимости)
  document.querySelector('nav button[data-t="map"]')?.addEventListener('click', () => setTimeout(() => { if (M) { apply(); render(); } }, 60));
  // открыть раздел «Карта» первым, если старые разделы спрятаны
  console.log('Rusty: раздел «Карта» (RustMaps) подключён');
})();
