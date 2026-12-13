// Языки интерфейса: English, Русский, 中文, Deutsch, Українська.
// Работает поверх готового интерфейса: ищет русские надписи и подменяет их выбранным языком. Что не переведено, остаётся по-русски.
(() => {
  'use strict';
  if (window.RustyI18n) return;
  const LANGS = [['en', 'English'], ['ru', 'Русский'], ['zh', '中文'], ['de', 'Deutsch'], ['uk', 'Українська']];
  const D = new Map();
  const add = (ru, en, zh, de, uk) => D.set(ru, { en, zh, de, uk });
  // порядок: русский, English, 中文, Deutsch, Українська
  // --- меню и разделы ---
  add('Карта', 'Map', '地图', 'Karte', 'Мапа');
  add('Электрика', 'Electricity', '电力', 'Elektrik', 'Електрика');
  add('Переработчик', 'Recycler', '回收机', 'Recycler', 'Переробник');
  add('Калькуляторы', 'Calculators', '计算器', 'Rechner', 'Калькулятори');
  add('Гниение', 'Decay', '腐朽', 'Verfall', 'Гниття');
  add('Примерочная', 'Fitting room', '试衣间', 'Umkleide', 'Приміряльня');
  add('Предметы', 'Items', '物品', 'Gegenstände', 'Предмети');
  add('Скрещивание', 'Crossbreeding', '杂交', 'Kreuzung', 'Схрещування');
  add('Настройки', 'Settings', '设置', 'Einstellungen', 'Налаштування');
  add('Помощник скрещивания', 'Crossbreeding helper', '杂交助手', 'Kreuzungshelfer', 'Помічник схрещування');
  add('Калькулятор гниения', 'Decay calculator', '腐朽计算器', 'Verfallsrechner', 'Калькулятор гниття');
  add('Свернуть / развернуть меню', 'Collapse / expand menu', '收起 / 展开菜单', 'Menü ein-/ausklappen', 'Згорнути / розгорнути меню');
  // --- интро ---
  add('Rusty представляет', 'Rusty presents', 'Rusty 荣誉呈现', 'Rusty präsentiert', 'Rusty представляє');
  add('Выберите язык', 'Choose your language', '请选择语言', 'Sprache wählen', 'Оберіть мову');
  // --- скрещивание ---
  add('Мои саженцы', 'My seedlings', '我的幼苗', 'Meine Setzlinge', 'Мої саджанці');
  add('Очистить', 'Clear', '清空', 'Leeren', 'Очистити');
  add('Цель', 'Target', '目标', 'Ziel', 'Мета');
  add('Найти план', 'Find a plan', '查找方案', 'Plan finden', 'Знайти план');
  add('Добавьте саженцы и нажмите «Найти план».', 'Add seedlings and press “Find a plan”.', '添加幼苗后点击“查找方案”。', 'Setzlinge hinzufügen und „Plan finden“ drücken.', 'Додайте саджанці та натисніть «Знайти план».');
  add('Пока пусто.', 'Nothing yet.', '暂无内容。', 'Noch leer.', 'Поки порожньо.');
  add('Нужно минимум 2 разных саженца.', 'At least 2 different seedlings are needed.', '至少需要 2 种不同的幼苗。', 'Mindestens 2 verschiedene Setzlinge nötig.', 'Потрібно щонайменше 2 різних саджанці.');
  add('Скрещивать нечего: добавьте другие саженцы.', 'Nothing to cross: add other seedlings.', '没有可杂交的幼苗，请添加其他幼苗。', 'Nichts zu kreuzen: andere Setzlinge hinzufügen.', 'Нічого схрещувати: додайте інші саджанці.');
  // --- гниение ---
  add('Квадрат', 'Square', '方格', 'Feld', 'Квадрат');
  add('Материал', 'Material', '材质', 'Material', 'Матеріал');
  add('Текущее HP', 'Current HP', '当前生命值', 'Aktuelle HP', 'Поточне HP');
  add('Макс. HP', 'Max HP', '最大生命值', 'Max. HP', 'Макс. HP');
  add('Множитель гниения сервера', 'Server decay multiplier', '服务器腐朽倍率', 'Verfall-Multiplikator des Servers', 'Множник гниття сервера');
  add('Поставить таймер', 'Set timer', '设置计时器', 'Timer setzen', 'Поставити таймер');
  add('Целей пока нет.', 'No targets yet.', '暂无目标。', 'Noch keine Ziele.', 'Цілей поки немає.');
  add('сгнило', 'decayed', '已腐朽', 'verfallen', 'згнило');
  add('Убрать', 'Remove', '移除', 'Entfernen', 'Прибрати');
  add('Солома', 'Thatch', '稻草', 'Stroh', 'Солома');
  add('Дерево', 'Wood', '木头', 'Holz', 'Дерево');
  add('Камень', 'Stone', '石头', 'Stein', 'Камінь');
  add('Металл', 'Metal', '金属', 'Metall', 'Метал');
  add('МВК', 'HQM', '高质量金属', 'HQM', 'МВК');
  // --- переработчик / предметы ---
  add('Тип', 'Type', '类型', 'Typ', 'Тип');
  add('Запустить', 'Start', '启动', 'Starten', 'Запустити');
  add('Стоп', 'Stop', '停止', 'Stopp', 'Стоп');
  add('Вход', 'Input', '输入', 'Eingabe', 'Вхід');
  add('Выход', 'Output', '输出', 'Ausgabe', 'Вихід');
  add('Компоненты и предметы', 'Components and items', '组件与物品', 'Komponenten und Gegenstände', 'Компоненти та предмети');
  add('поиск по-английски', 'search in English', '用英文搜索', 'Suche auf Englisch', 'пошук англійською');
  add('Поиск (по-английски)', 'Search (in English)', '搜索（英文）', 'Suche (auf Englisch)', 'Пошук (англійською)');
  add('Категория', 'Category', '分类', 'Kategorie', 'Категорія');
  add('Все категории', 'All categories', '所有分类', 'Alle Kategorien', 'Усі категорії');
  add('Обновить базу', 'Update database', '更新数据库', 'Datenbank aktualisieren', 'Оновити базу');
  add('Выберите предмет.', 'Select an item.', '请选择物品。', 'Gegenstand auswählen.', 'Оберіть предмет.');
  add('Загружаю базу…', 'Loading database…', '正在加载数据库…', 'Datenbank wird geladen…', 'Завантажую базу…');
  add('Все 6 слотов заняты', 'All 6 slots are full', '6 个槽位已满', 'Alle 6 Slots belegt', 'Усі 6 слотів зайняті');
  add('Перерабатываю…', 'Recycling…', '正在回收…', 'Recycle…', 'Переробляю…');
  add('Выход показан прогнозом. Жмите «Запустить».', 'The output is a forecast. Press “Start”.', '输出为预测值，请点击“启动”。', 'Die Ausgabe ist eine Prognose. „Starten“ drücken.', 'Вихід показано прогнозом. Натисніть «Запустити».');
  add('Готово. Результат в выходных слотах (примерно).', 'Done. The result is in the output slots (approximately).', '完成。结果在输出槽中（约数）。', 'Fertig. Ergebnis in den Ausgabeslots (ungefähr).', 'Готово. Результат у вихідних слотах (приблизно).');
  add('Клик по компоненту: +1, Shift: +10, правая кнопка: убрать.', 'Click a component: +1, Shift: +10, right click: remove.', '点击组件：+1，Shift：+10，右键：移除。', 'Klick auf Komponente: +1, Shift: +10, Rechtsklick: entfernen.', 'Клік по компоненту: +1, Shift: +10, права кнопка: прибрати.');
  // --- электрика ---
  add('Схема', 'Diagram', '示意图', 'Schaltplan', 'Схема');
  add('Туториал', 'Tutorial', '教程', 'Tutorial', 'Туторіал');
  add('Не играет? Открыть в браузере', 'Not playing? Open in browser', '无法播放？在浏览器中打开', 'Läuft nicht? Im Browser öffnen', 'Не грає? Відкрити в браузері');
  add('Скрыть туториал', 'Hide tutorial', '隐藏教程', 'Tutorial ausblenden', 'Сховати туторіал');
  add('Турели', 'Turrets', '炮塔', 'Geschütztürme', 'Турелі');
  add('Автосорт', 'Auto-sort', '自动分拣', 'Auto-Sortierung', 'Автосорт');
  add('Ферма', 'Farm', '农场', 'Farm', 'Ферма');
  add('Открывашки', 'Door openers', '开门装置', 'Türöffner', 'Відкривашки');
  add('Сколько турелей', 'How many turrets', '炮塔数量', 'Wie viele Türme', 'Скільки турелей');
  add('Сколько ящиков', 'How many boxes', '箱子数量', 'Wie viele Kisten', 'Скільки ящиків');
  add('Сколько грядок', 'How many planters', '种植箱数量', 'Wie viele Beete', 'Скільки грядок');
  add('Сколько гаражек с турелями', 'How many garage doors with turrets', '带炮塔的车库门数量', 'Wie viele Garagentore mit Türmen', 'Скільки гаражних воріт з турелями');
  add('← Назад', '← Back', '← 返回', '← Zurück', '← Назад');
  add('Вернуть вид', 'Reset view', '重置视图', 'Ansicht zurücksetzen', 'Повернути вигляд');
  add('Источник энергии', 'Power source', '电源', 'Energiequelle', 'Джерело енергії');
  add('Общий выключатель', 'Main switch', '总开关', 'Hauptschalter', 'Загальний вимикач');
  add('Умный выключатель', 'Smart switch', '智能开关', 'Smarter Schalter', 'Розумний вимикач');
  add('Малый аккумулятор', 'Small battery', '小型电池', 'Kleine Batterie', 'Малий акумулятор');
  add('Средний аккумулятор', 'Medium battery', '中型电池', 'Mittlere Batterie', 'Середній акумулятор');
  add('Большой аккумулятор', 'Large battery', '大型电池', 'Große Batterie', 'Великий акумулятор');
  add('Бочка с водой', 'Water barrel', '水桶', 'Wasserfass', 'Бочка з водою');
  add('в ящик', 'into the box', '放入箱子', 'in die Kiste', 'у ящик');
  add('вода', 'water', '水', 'Wasser', 'вода');
  add('провод', 'wire', '电线', 'Kabel', 'провід');
  add('труба', 'pipe', '管道', 'Rohr', 'труба');
  add('шланг', 'hose', '水管', 'Schlauch', 'шланг');
  add('Входной ящик + адаптер', 'Input box + adaptor', '输入箱 + 适配器', 'Eingangskiste + Adapter', 'Вхідний ящик + адаптер');
  add('В каждую турель положи оружие и патроны и авторизуйся в ней.', 'Put a weapon and ammo into each turret and authorize yourself in it.', '给每个炮塔放入武器和弹药，并在其中授权自己。', 'Lege in jeden Turm Waffe und Munition und autorisiere dich darin.', 'У кожну турель поклади зброю та патрони й авторизуйся в ній.');
  add('Перемещение: зажать колесо (или левую кнопку). Масштаб: крутить колесо.', 'Move: hold the wheel (or left button). Zoom: scroll the wheel.', '移动：按住滚轮（或左键）。缩放：滚动滚轮。', 'Verschieben: Rad (oder linke Taste) halten. Zoom: Rad drehen.', 'Переміщення: затисни колесо (або ліву кнопку). Масштаб: крути колесо.');
  // --- примерочная ---
  add('Валюта', 'Currency', '货币', 'Währung', 'Валюта');
  add('USD — доллары', 'USD — US dollars', 'USD — 美元', 'USD — US-Dollar', 'USD — долари');
  add('EUR — евро', 'EUR — euros', 'EUR — 欧元', 'EUR — Euro', 'EUR — євро');
  add('UAH — гривны', 'UAH — hryvnias', 'UAH — 格里夫纳', 'UAH — Hrywnja', 'UAH — гривні');
  add('CNY — юани', 'CNY — yuan', 'CNY — 人民币', 'CNY — Yuan', 'CNY — юані');
  add('RUB — рубли', 'RUB — rubles', 'RUB — 卢布', 'RUB — Rubel', 'RUB — рублі');
  add('Обновить цены', 'Update prices', '更新价格', 'Preise aktualisieren', 'Оновити ціни');
  add('Диагностика', 'Diagnostics', '诊断', 'Diagnose', 'Діагностика');
  add('Поиск', 'Search', '搜索', 'Suche', 'Пошук');
  add('Сортировка', 'Sort', '排序', 'Sortierung', 'Сортування');
  add('По названию', 'By name', '按名称', 'Nach Name', 'За назвою');
  add('Дороже', 'Most expensive', '价格从高到低', 'Teuerste zuerst', 'Дорожче');
  add('Дешевле', 'Cheapest', '价格从低到高', 'Günstigste zuerst', 'Дешевше');
  add('Показать ещё', 'Show more', '显示更多', 'Mehr anzeigen', 'Показати ще');
  add('Надеть', 'Wear', '穿上', 'Anziehen', 'Одягти');
  add('Снять', 'Take off', '脱下', 'Ausziehen', 'Зняти');
  add('ТП Steam', 'Steam Market', 'Steam 市场', 'Steam-Markt', 'ТП Steam');
  add('Ничего не найдено', 'Nothing found', '未找到任何内容', 'Nichts gefunden', 'Нічого не знайдено');
  add('Нажмите «Обновить цены», чтобы загрузить скины.', 'Press “Update prices” to load skins.', '点击“更新价格”以加载皮肤。', '„Preise aktualisieren“ drücken, um Skins zu laden.', 'Натисніть «Оновити ціни», щоб завантажити скіни.');
  add('Голова', 'Head', '头部', 'Kopf', 'Голова'); add('Верх', 'Top', '上装', 'Oberteil', 'Верх'); add('Низ', 'Bottom', '下装', 'Unterteil', 'Низ');
  add('Ноги', 'Feet', '脚部', 'Füße', 'Ноги'); add('Перчатки', 'Gloves', '手套', 'Handschuhe', 'Рукавички'); add('Оружие', 'Weapons', '武器', 'Waffen', 'Зброя');
  add('Инструменты', 'Tools', '工具', 'Werkzeuge', 'Інструменти'); add('Двери', 'Doors', '门', 'Türen', 'Двері');
  add('Мебель и ящики', 'Furniture and boxes', '家具和箱子', 'Möbel und Kisten', 'Меблі та ящики'); add('Другое', 'Other', '其他', 'Sonstiges', 'Інше');
  add('Данные: публичный API SCMM (rust.scmm.app)', 'Data: public SCMM API (rust.scmm.app)', '数据：SCMM 公共 API (rust.scmm.app)', 'Daten: öffentliche SCMM-API (rust.scmm.app)', 'Дані: публічний API SCMM (rust.scmm.app)');
  // --- карта ---
  add('Добавить сервер', 'Add a server', '添加服务器', 'Server hinzufügen', 'Додати сервер');
  add('Открыть RustMaps', 'Open RustMaps', '打开 RustMaps', 'RustMaps öffnen', 'Відкрити RustMaps');
  add('Открыть Rust BattleMetrics', 'Open Rust BattleMetrics', '打开 Rust BattleMetrics', 'Rust BattleMetrics öffnen', 'Відкрити Rust BattleMetrics');
  add('Нажми на кнопку «Открыть RustMaps», откроется сайт RustMaps.', 'Press the “Open RustMaps” button, the RustMaps website will open.', '点击“打开 RustMaps”按钮，将打开 RustMaps 网站。', 'Klicke auf „RustMaps öffnen“, die RustMaps-Website öffnet sich.', 'Натисни кнопку «Відкрити RustMaps», відкриється сайт RustMaps.');
  add('На нём нажми на кнопку Server Search, туда введи название нужного сервера.', 'On it press the Server Search button and enter the name of the server you need.', '在网站上点击 Server Search 按钮，输入所需服务器的名称。', 'Klicke dort auf Server Search und gib den Namen des gewünschten Servers ein.', 'На ньому натисни кнопку Server Search і введи назву потрібного сервера.');
  add('Скопируй ссылку на страницу RustMaps и вставь в поле ниже.', 'Copy the link to the RustMaps page and paste it in the field below.', '复制 RustMaps 页面的链接，粘贴到下方输入框。', 'Kopiere den Link der RustMaps-Seite und füge ihn unten ein.', 'Скопіюй посилання на сторінку RustMaps і встав у поле нижче.');
  add('Ссылка RustMaps', 'RustMaps link', 'RustMaps 链接', 'RustMaps-Link', 'Посилання RustMaps');
  add('Добавить', 'Add', '添加', 'Hinzufügen', 'Додати');
  add('Поздравляю, вы добавили сервер в приложение. Приятной игры и хорошего вайпа :)', 'Congratulations, you have added the server to the app. Have a great game and a good wipe :)', '恭喜，您已将服务器添加到应用中。祝游戏愉快，愿新一轮 wipe 顺利 :)', 'Glückwunsch, du hast den Server in die App eingefügt. Viel Spaß und einen guten Wipe :)', 'Вітаю, ви додали сервер у застосунок. Гарної гри та вдалого вайпу :)');
  add('Добавь сервер справа: вставь ссылку с RustMaps,\nи здесь появится его карта', 'Add a server on the right: paste a RustMaps link\nand its map will appear here', '在右侧添加服务器：粘贴 RustMaps 链接，\n地图将显示在此处', 'Server rechts hinzufügen: RustMaps-Link einfügen,\ndann erscheint hier die Karte', 'Додай сервер праворуч: встав посилання з RustMaps,\nі тут з’явиться його мапа');
  add('Добавь сервер справа: вставь ссылку с RustMaps,', 'Add a server on the right: paste a RustMaps link', '在右侧添加服务器：粘贴 RustMaps 链接，', 'Server rechts hinzufügen: RustMaps-Link einfügen,', 'Додай сервер праворуч: встав посилання з RustMaps,');
  add('и здесь появится его карта', 'and its map will appear here', '地图将显示在此处', 'dann erscheint hier die Karte', 'і тут з’явиться його мапа');
  add('Ключ RustMaps API', 'RustMaps API key', 'RustMaps API 密钥', 'RustMaps-API-Schlüssel', 'Ключ RustMaps API');
  add('Сохранить', 'Save', '保存', 'Speichern', 'Зберегти');
  add('Получить ключ', 'Get a key', '获取密钥', 'Schlüssel holen', 'Отримати ключ');
  add('Ключ', 'Key', '密钥', 'Schlüssel', 'Ключ');
  add('Ключ хранится только на этом компьютере и никуда, кроме api.rustmaps.com, не отправляется.', 'The key is stored only on this computer and is sent nowhere except api.rustmaps.com.', '密钥仅保存在此电脑上，除 api.rustmaps.com 外不会发送到其他地方。', 'Der Schlüssel wird nur auf diesem Computer gespeichert und nur an api.rustmaps.com gesendet.', 'Ключ зберігається лише на цьому комп’ютері й нікуди, крім api.rustmaps.com, не надсилається.');
  add('Функции карты', 'Map tools', '地图功能', 'Kartenfunktionen', 'Функції мапи');
  add('Вид карты', 'Map view', '地图视图', 'Kartenansicht', 'Вигляд мапи');
  add('Подгонка маркеров', 'Marker alignment', '标记校准', 'Markierungen anpassen', 'Підгонка маркерів');
  add('Перевернуть Y', 'Flip Y', '翻转 Y 轴', 'Y spiegeln', 'Перевернути Y');
  add('Масштаб', 'Scale', '缩放', 'Maßstab', 'Масштаб');
  add('Сетка', 'Grid', '网格', 'Raster', 'Сітка');
  add('Подписи', 'Labels', '标签', 'Beschriftungen', 'Підписи');
  add('Лут', 'Loot', '战利品', 'Loot', 'Лут');
  add('База', 'Base', '基地', 'Basis', 'База');
  add('Любой монумент', 'Any monument', '任意地标', 'Beliebiges Monument', 'Будь-який монумент');
  add('Радиус монументов (где нельзя строить)', 'Monument radius (no-build zone)', '地标范围（禁止建造区域）', 'Monument-Radius (Bauverbot)', 'Радіус монументів (де не можна будувати)');
  add('Появится после загрузки карты.', 'Appears after the map loads.', '地图加载后显示。', 'Erscheint nach dem Laden der Karte.', 'З’явиться після завантаження мапи.');
  add('Открыть эту карту на RustMaps', 'Open this map on RustMaps', '在 RustMaps 打开此地图', 'Diese Karte auf RustMaps öffnen', 'Відкрити цю мапу на RustMaps');
  add('Открыть эту карту на RustMaps (сверить)', 'Open this map on RustMaps (compare)', '在 RustMaps 打开此地图（核对）', 'Diese Karte auf RustMaps öffnen (vergleichen)', 'Відкрити цю мапу на RustMaps (звірити)');
  add('Сбросить вид', 'Reset view', '重置视图', 'Ansicht zurücksetzen', 'Скинути вигляд');
  add('Колесо: масштаб, зажать и тянуть: двигать карту.', 'Wheel: zoom, hold and drag: move the map.', '滚轮：缩放；按住拖动：移动地图。', 'Rad: Zoom, gedrückt halten und ziehen: Karte verschieben.', 'Колесо: масштаб, затиснути й тягти: рухати мапу.');
  add('Слежка 👀', 'Tracking 👀', '追踪 👀', 'Überwachung 👀', 'Стеження 👀');
  add('· находится на стадии разработки', '· under development', '· 开发中', '· in Entwicklung', '· перебуває на стадії розробки');
  add('Тепловые карты RustMaps (звери, ягоды, пенька, руда, спавн игроков, уровни лута) через API недоступны, поэтому здесь их показать нельзя.', 'RustMaps heatmaps (animals, berries, hemp, ore, player spawns, loot tiers) are not available via the API, so they cannot be shown here.', 'RustMaps 热力图（动物、浆果、大麻、矿石、玩家出生点、战利品等级）无法通过 API 获取，因此无法在此显示。', 'RustMaps-Heatmaps (Tiere, Beeren, Hanf, Erz, Spawns, Loot-Stufen) sind über die API nicht verfügbar und können hier nicht angezeigt werden.', 'Теплові мапи RustMaps (звірі, ягоди, коноплі, руда, спавн гравців, рівні луту) недоступні через API, тому тут їх показати не можна.');
  // --- настройки ---
  add('Тема', 'Theme', '主题', 'Design', 'Тема');
  add('Режим', 'Mode', '模式', 'Modus', 'Режим');
  add('🌙 Тёмная', '🌙 Dark', '🌙 深色', '🌙 Dunkel', '🌙 Темна');
  add('☀️ Светлая', '☀️ Light', '☀️ 浅色', '☀️ Hell', '☀️ Світла');
  add('Цвет акцента', 'Accent colour', '强调色', 'Akzentfarbe', 'Колір акценту');
  add('Свой цвет', 'Custom colour', '自定义颜色', 'Eigene Farbe', 'Свій колір');
  add('Анимации', 'Animations', '动画', 'Animationen', 'Анімації');
  add('❄️ Эффекты: вкл', '❄️ Effects: on', '❄️ 特效：开', '❄️ Effekte: an', '❄️ Ефекти: увімк.');
  add('❄️ Эффекты: выкл', '❄️ Effects: off', '❄️ 特效：关', '❄️ Effekte: aus', '❄️ Ефекти: вимк.');
  add('Язык', 'Language', '语言', 'Sprache', 'Мова');
  add('Пре-сеты', 'Presets', '预设', 'Voreinstellungen', 'Пре-сети');
  add('Свой пре-сет', 'My preset', '我的预设', 'Eigene Voreinstellung', 'Свій пре-сет');
  add('Запоминает тему, цвет, эффекты, шрифт, фон, вид уведомлений и звук тревоги.', 'Remembers theme, colour, effects, font, background, notification look and alarm sound.', '记住主题、颜色、特效、字体、背景、通知样式和警报声音。', 'Speichert Design, Farbe, Effekte, Schrift, Hintergrund, Benachrichtigungen und Alarmton.', 'Запам’ятовує тему, колір, ефекти, шрифт, тло, вигляд сповіщень і звук тривоги.');
  add('Название пре-сета', 'Preset name', '预设名称', 'Name der Voreinstellung', 'Назва пре-сета');
  add('Сохранить пре-сет', 'Save preset', '保存预设', 'Voreinstellung speichern', 'Зберегти пре-сет');
  add('Мои пре-сеты', 'My presets', '我的预设', 'Meine Voreinstellungen', 'Мої пре-сети');
  add('Пока нет своих пре-сетов. Настрой оформление выше и нажми «Сохранить пре-сет».', 'No presets yet. Set up the look above and press “Save preset”.', '还没有自己的预设。请先在上方设置外观，然后点击“保存预设”。', 'Noch keine eigenen Voreinstellungen. Oben einrichten und „Voreinstellung speichern“ drücken.', 'Поки немає власних пре-сетів. Налаштуй вигляд вище та натисни «Зберегти пре-сет».');
  add('Применить', 'Apply', '应用', 'Anwenden', 'Застосувати');
  add('Файл', 'File', '文件', 'Datei', 'Файл');
  add('Код', 'Code', '代码', 'Code', 'Код');
  add('Получить пре-сет от друга', 'Get a preset from a friend', '获取朋友的预设', 'Voreinstellung von einem Freund erhalten', 'Отримати пре-сет від друга');
  add('📂 Загрузить файл', '📂 Load file', '📂 加载文件', '📂 Datei laden', '📂 Завантажити файл');
  add('Или вставь код пре-сета сюда (rusty-preset:1:…)', 'Or paste a preset code here (rusty-preset:1:…)', '或在此粘贴预设代码 (rusty-preset:1:…)', 'Oder Voreinstellungs-Code hier einfügen (rusty-preset:1:…)', 'Або встав код пре-сета сюди (rusty-preset:1:…)');
  add('Добавить по коду', 'Add by code', '通过代码添加', 'Per Code hinzufügen', 'Додати за кодом');
  add('Файл содержит всё, включая фон и звук. Код короче и удобен для чата, но без фона и звука. После «Применить» приложение перезапустит экран.', 'The file contains everything, including the background and sound. The code is shorter and handy for chat, but has no background or sound. After “Apply” the screen restarts.', '文件包含全部内容，包括背景和声音。代码更短，适合聊天发送，但不含背景和声音。点击“应用”后界面会重新启动。', 'Die Datei enthält alles, auch Hintergrund und Ton. Der Code ist kürzer und chat-tauglich, aber ohne Hintergrund und Ton. Nach „Anwenden“ startet die Oberfläche neu.', 'Файл містить усе, зокрема тло та звук. Код коротший і зручний для чату, але без тла й звуку. Після «Застосувати» екран перезапуститься.');
  add('Уведомления: место, размер, цвет', 'Notifications: place, size, colour', '通知：位置、大小、颜色', 'Benachrichtigungen: Ort, Größe, Farbe', 'Сповіщення: місце, розмір, колір');
  add('Где показывать уведомления', 'Where to show notifications', '通知显示位置', 'Wo Benachrichtigungen erscheinen', 'Де показувати сповіщення');
  add('Кликните по «экрану» в нужном месте.', 'Click the “screen” where you want them.', '在“屏幕”上点击所需位置。', 'Klicke auf den „Bildschirm“ an der gewünschten Stelle.', 'Клікніть по «екрану» в потрібному місці.');
  add('Стиль', 'Style', '样式', 'Stil', 'Стиль');
  add('Размер', 'Size', '大小', 'Größe', 'Розмір');
  add('Сбросить цвет', 'Reset colour', '重置颜色', 'Farbe zurücksetzen', 'Скинути колір');
  add('Показать пример', 'Show example', '显示示例', 'Beispiel zeigen', 'Показати приклад');
  add('Показывать и события команды и трекера', 'Also show team and tracker events', '同时显示队伍和追踪事件', 'Auch Team- und Tracker-Ereignisse zeigen', 'Показувати також події команди й трекера');
  add('Звук тревоги', 'Alarm sound', '警报声音', 'Alarmton', 'Звук тривоги');
  add('Свой звук тревоги', 'Custom alarm sound', '自定义警报声音', 'Eigener Alarmton', 'Свій звук тривоги');
  add('Проверить тревогу', 'Test alarm', '测试警报', 'Alarm testen', 'Перевірити тривогу');
  add('Мои звуки', 'My sounds', '我的声音', 'Meine Töne', 'Мої звуки');
  add('＋ Добавить звук в список', '＋ Add a sound to the list', '＋ 添加声音到列表', '＋ Ton zur Liste hinzufügen', '＋ Додати звук у список');
  add('Список пуст. Добавь свои звуки (до 2 МБ каждый).', 'The list is empty. Add your sounds (up to 2 MB each).', '列表为空。添加你的声音（每个最大 2 MB）。', 'Die Liste ist leer. Füge eigene Töne hinzu (je bis 2 MB).', 'Список порожній. Додай свої звуки (до 2 МБ кожен).');
  add('Сделать звуком тревоги', 'Use as alarm sound', '设为警报声音', 'Als Alarmton verwenden', 'Зробити звуком тривоги');
  add('✓ звук тревоги', '✓ alarm sound', '✓ 警报声音', '✓ Alarmton', '✓ звук тривоги');
  add('Вернуть стандартный звук', 'Restore default sound', '恢复默认声音', 'Standardton wiederherstellen', 'Повернути стандартний звук');
  add('Свой фон', 'Custom background', '自定义背景', 'Eigener Hintergrund', 'Своє тло');
  add('Фон не выбран', 'No background selected', '未选择背景', 'Kein Hintergrund gewählt', 'Тло не обрано');
  add('Выбрать фото, GIF или видео', 'Choose a photo, GIF or video', '选择照片、GIF 或视频', 'Foto, GIF oder Video wählen', 'Обрати фото, GIF або відео');
  add('Убрать фон', 'Remove background', '移除背景', 'Hintergrund entfernen', 'Прибрати тло');
  add('Затемнение', 'Dimming', '变暗', 'Abdunklung', 'Затемнення');
  add('Размытие', 'Blur', '模糊', 'Unschärfe', 'Розмиття');
  add('Фон сохранён и будет при каждом запуске.', 'Background saved; it will be used on every launch.', '背景已保存，每次启动都会使用。', 'Hintergrund gespeichert, er gilt bei jedem Start.', 'Тло збережено й буде при кожному запуску.');
  add('Фон убран.', 'Background removed.', '背景已移除。', 'Hintergrund entfernt.', 'Тло прибрано.');
  add('Шрифт', 'Font', '字体', 'Schrift', 'Шрифт');
  add('Шрифт интерфейса ', 'Interface font ', '界面字体 ', 'Schrift der Oberfläche ', 'Шрифт інтерфейсу ');
  add('По умолчанию', 'Default', '默认', 'Standard', 'За замовчуванням');
  add('Только шрифты, которые уже есть в Windows.', 'Only fonts already installed in Windows.', '仅限 Windows 已有的字体。', 'Nur Schriften, die in Windows vorhanden sind.', 'Лише шрифти, які вже є у Windows.');
  add('Свой шрифт', 'Custom font', '自定义字体', 'Eigene Schrift', 'Свій шрифт');
  add('в разработке', 'in development', '开发中', 'in Entwicklung', 'у розробці');
  add('Загрузка собственного файла шрифта (.ttf, .otf) появится позже.', 'Loading your own font file (.ttf, .otf) will come later.', '稍后将支持加载自己的字体文件（.ttf、.otf）。', 'Eigene Schriftdateien (.ttf, .otf) folgen später.', 'Завантаження власного файла шрифту (.ttf, .otf) з’явиться пізніше.');
  add('Съешь ещё этих мягких французских булок, да выпей чаю. Rusty 0123456789', 'The quick brown fox jumps over the lazy dog. Rusty 0123456789', '敏捷的棕色狐狸跳过了懒狗。Rusty 0123456789', 'Franz jagt im komplett verwahrlosten Taxi quer durch Bayern. Rusty 0123456789', 'Чуєш їх, доцю, га? Кумедна ж ти, прощайся без ґольфів! Rusty 0123456789');

  add('Так будет выглядеть уведомление', 'This is how a notification will look', '通知将显示为这样', 'So sieht eine Benachrichtigung aus', 'Так виглядатиме сповіщення');
  add('Пример уведомления', 'Example notification', '示例通知', 'Beispiel-Benachrichtigung', 'Приклад сповіщення');
  add('Уведомления будут здесь', 'Notifications will appear here', '通知将显示在这里', 'Benachrichtigungen erscheinen hier', 'Сповіщення будуть тут');
  add('Нано HUD', 'Nano HUD', '纳米 HUD', 'Nano-HUD', 'Нано HUD');
  add('Тревога', 'Alarm', '警报', 'Alarm', 'Тривога');
  add('Матрица', 'Matrix', '黑客帝国', 'Matrix', 'Матриця');
  add('Мягкий', 'Soft', '柔和', 'Weich', 'М’який');
  add('Лёд', 'Ice', '冰', 'Eis', 'Лід');
  add('Золото', 'Gold', '金色', 'Gold', 'Золото'); add('Хвоя', 'Pine', '松绿', 'Tanne', 'Хвоя'); add('Сирень', 'Lilac', '丁香紫', 'Flieder', 'Бузок'); add('Рубин', 'Ruby', '红宝石', 'Rubin', 'Рубін');
  add('Любой свой цвет', 'Any custom colour', '任意自定义颜色', 'Beliebige eigene Farbe', 'Будь-який свій колір');
  add('Показать', 'Show', '显示', 'Zeigen', 'Показати');

  // ---------- движок ----------
  const Q = { t: 'rusty_lang' };
  const stored = () => { try { return localStorage.getItem(Q.t) || ''; } catch { return ''; } };
  let lang = stored() || 'ru';
  const nodes = new WeakSet();
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);
  const lookup = key => { if (lang === 'ru') return null; const v = D.get(key); return v ? v[lang] || null : null; };
  function doText(n) {
    const cur = n.data; let src = cur;
    if (n.__tr !== undefined && cur === n.__tr) src = n.__ru; else n.__ru = cur;
    const k = src.trim(); let out = src;
    if (k) { const t = lookup(k); if (t) out = src.replace(k, t); }
    if (n.data !== out) n.data = out;
    n.__tr = out;
  }
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  function doAttr(el) {
    for (const a of ATTRS) {
      const cur = el.getAttribute?.(a); if (cur == null) continue;
      el.__ra = el.__ra || {}; let rec = el.__ra[a];
      let src = cur; if (rec && rec.tr === cur) src = rec.ru; else rec = el.__ra[a] = { ru: cur, tr: cur };
      const t = lookup(src.trim()); const out = t || src;
      if (cur !== out) el.setAttribute(a, out); rec.ru = src; rec.tr = out;
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!SKIP.has(root.parentNode?.nodeName)) doText(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    doAttr(root);
    for (const c of root.childNodes) walk(c);
  }
  let busy = false;
  const mo = new MutationObserver(list => {
    if (busy) return; busy = true;
    try { for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') { if (m.target.parentNode && !SKIP.has(m.target.parentNode.nodeName)) doText(m.target); } else if (m.type === 'attributes') doAttr(m.target); } } finally { busy = false; }
  });
  const start = () => { walk(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); };
  function setLang(l, remember = true) {
    if (!LANGS.some(x => x[0] === l)) return;
    lang = l; document.documentElement.lang = l;
    if (remember) try { localStorage.setItem(Q.t, l); } catch {}
    busy = true; try { walk(document.body); } finally { busy = false; }
    window.dispatchEvent(new CustomEvent('rusty-lang', { detail: l }));
  }
  window.RustyI18n = { LANGS, get lang() { return lang; }, chosen: () => !!stored(), setLang, add, translate: s => { const t = lookup(String(s).trim()); return t || s; } };
  document.documentElement.lang = lang;
  const css = document.createElement('style');
  css.textContent = 'html[lang="zh"] body{font-family:"Segoe UI","Microsoft YaHei",sans-serif}';
  document.head.append(css);
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
