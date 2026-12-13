<div align="center">

# 🦀 Rusty

**A companion app for Rust on Windows: server map, electricity, recycler, skins and much more. All in one window.**

[⬇️ Download](../../releases/latest) · [📖 How to use](#-how-to-use) · [❓ FAQ](#-faq) · [🛠 Build](#-build-from-source)

🇷🇺 [Русская версия](README.md)

<!-- Put a screenshot into the docs folder and uncomment the line:
<img src="docs/screenshot.png" width="820" alt="Rusty">
-->

Languages: English · Русский · 中文 · Deutsch · Українська

</div>

---

## ✨ What Rusty can do

| Section | What's inside |
|---|---|
| 🗺️ **Map** | Your server's map from RustMaps: monuments, grid, loot search (green, blue and red keycards, diesel, recycler), no-build radius, video tutorials for monuments |
| ⚡ **Electricity** | Ready-made schemes and ϟ calculation for turrets, auto-sort, door openers and farm, plus a video tutorial for each |
| ♻️ **Recycler** | Recycling simulator: see what you get from your items |
| ⏳ **Decay** | Base decay calculator and timer |
| 👕 **Fitting room** | Skins from the Steam Market, prices in USD, EUR, UAH, CNY and RUB, total cost of the outfit |
| 📦 **Items** | Item database: crafting, research, recycling |
| 🌱 **Crossbreeding** | Helper for crossbreeding seedlings (genes G Y H W X) |
| ⚙️ **Settings** | Dark and light theme, custom colour, custom background (photo, GIF, video), fonts, notification look and sound, and **presets** of your look that you can share with friends |

> 🚧 The "Tracking" section (who joined and left a server) is still in development.
> 🚧 Connecting to the game through Rust+ is temporarily hidden.

---

## 📥 Installation

1. Open the **[Releases](../../releases/latest)** page and download **`Rusty.exe`**.
2. Put it in any folder and run it with a double click. **Nothing needs to be installed.**
3. If Windows says *"Windows protected your PC"*, that is normal: the file has no paid digital signature.
   Click **"More info" → "Run anyway"**.
4. On the first launch, choose your language on the intro screen.

Settings, background, presets and keys are stored on your computer. If you move `Rusty.exe`, they are kept.

---

## 📖 How to use

### 🗺️ Step 1. Get a free RustMaps key

The map comes from RustMaps, so you need your own free key.

1. In Rusty open **Map → "RustMaps API key" → "Get a key"** (the website opens).
2. Sign in to RustMaps, open the developer panel (Dashboard) and create an **API key**.
3. Copy the key, paste it into the **"Key"** field in Rusty and press **"Save"**. You only do this once.

> 🔒 The key is stored only on your computer and is sent only to `api.rustmaps.com`. **Never show it to anyone.** If it ends up in a screenshot, create a new one.

### 🧭 Step 2. Add a server

1. In the **Map** section press **"Open RustMaps"**, the website opens.
2. On it press **Server Search** and enter the name of the server you need.
3. Copy the link to the map page and paste it into the **"RustMaps link"** field in Rusty, then press **"Add"**.
4. 🎉 Done, the map is there. Recent maps are kept as buttons under the field.

There is also an **"Open Rust BattleMetrics"** button, handy for checking online players and server info.

### 🎛️ Step 3. Working with the map

- **Mouse wheel**: zoom. **Hold and drag**: move the map.
- On the right, the **"Map tools"** block:
  - **Map view**: grid, labels, marker alignment.
  - **Display Monuments**: which monument groups to show (Large, Small, Tiny, Caves, Rocks…).
  - **Loot**: pick a monument or the keycard you need, matches are highlighted. The **"Tutorial"** button plays a video.
  - **Base**: monument radius, where you cannot build.
- Doesn't match the game? Press **F1** in game and enter `server.seed` and `server.worldsize`, then compare using the "Open this map on RustMaps" button.

> ℹ️ RustMaps does not provide heatmaps through its API, you can open them on the website with the button in the section.

### ⚡ Electricity

Choose what you are building (**Auto-sort, Turrets, Door openers, Farm**), enter the amount and press **"Diagram"** to get the wiring scheme and how much power you need. The **"Tutorial"** button expands the video right inside the app.

### 👕 Fitting room

1. Choose a currency and press **"Update prices"** (the first load takes a while).
2. Open a tab (Head, Top, Bottom…), press **"Wear"**: the total price of the outfit is shown at the bottom.

### ⚙️ Settings and presets

- **Theme**: language, dark or light mode, accent colour (including **any custom colour**), effects on or off.
- **Notifications**: place on screen, style, size and colour. **Alarm sound**: your own sound and a list of sounds you can listen to and pick from.
- **Custom background**: photo, GIF or video up to 300 MB, dimming and blur.
- **Font**: choose from Windows fonts. *Custom font* is coming later.
- **Presets**: save your look with **"Save preset"** and send it to a friend as a **file** (`.rustypreset`, includes background and sound) or a short **code** `rusty-preset:1:…` (no background or sound). Your friend loads the file or pastes the code and presses **"Apply"**. The language does not change when you switch presets.

---

## ❓ FAQ

<details>
<summary><b>Windows or my antivirus complains about Rusty.exe</b></summary>

The file is not signed with a paid certificate, so Windows is cautious. Click "More info" → "Run anyway". The source code is open, so you can also build the app yourself (see below).
</details>

<details>
<summary><b>The map doesn't load or says 404</b></summary>

By seed and size, RustMaps only finds standard maps. For servers with a custom map, add the server **by the link** from its RustMaps page (Server Search). If it says 401, check your key.
</details>

<details>
<summary><b>The map in the app doesn't match the game</b></summary>

Check `server.seed` and `server.worldsize` in game (F1). If the server changed its map after a wipe, find it again through Server Search on RustMaps.
</details>

<details>
<summary><b>The video tutorial doesn't play</b></summary>

Press "Not playing? Open in browser": the video opens on YouTube.
</details>

<details>
<summary><b>A video background slows the app down</b></summary>

Choose a photo instead or turn effects off in **Settings → Theme**.
</details>

<details>
<summary><b>Some text is still in Russian</b></summary>

The main interface is translated. Dynamic labels, long instructions and item names may stay in Russian. If you find something untranslated, open an [Issue](../../issues).
</details>

---

## 🛠 Build from source

You need [Node.js LTS](https://nodejs.org).

```bash
git clone https://github.com/dexyvw0s/Rusty.git
cd Rusty
npm install
npm start          # run without building
npm run build      # build portable exe, result: dist/Rusty.exe
```

On Windows you can simply run **`start.bat`** (run) or **`build-exe.bat`** (build).

---

## 🔐 Security and privacy

- Keys (RustMaps, Steam Web API) and the background are stored only on your computer.
- Never show anyone your `playerToken`, keys or bot tokens, and replace them with `xxx` before posting logs.

## 📚 Data sources

[RustMaps](https://rustmaps.com) · [BattleMetrics](https://www.battlemetrics.com) · [SCMM](https://rust.scmm.app) · [Steam Market](https://steamcommunity.com/market/) · [Rust Wiki](https://wiki.facepunch.com/rust)

## ⚖️ Disclaimer

Rusty is an unofficial project. It is not affiliated with Facepunch Studios, RustMaps, BattleMetrics or Valve. Rust is a trademark of Facepunch Studios.

---

<div align="center">

**Made by [dexyvw](https://github.com/dexyvw0s)** · Have a great game and good wipes 🦀

💬 [Join our Discord](https://discord.gg/rMyxuG9Cj)

</div>







<div align="center">

# 🦀 Rusty

**Помощник для игры Rust на Windows: карта сервера, электрика, переработчик, скины и многое другое. Всё в одном окне.**

[⬇️ Скачать](../../releases/latest) · [📖 Инструкция](#-как-пользоваться) · [❓ Вопросы и ответы](#-вопросы-и-ответы) · [🛠 Сборка](#-сборка-из-исходников)

<!-- Положи скриншот в папку docs и раскомментируй строку:
<img src="docs/screenshot.png" width="820" alt="Rusty">
-->

Языки: English · Русский · 中文 · Deutsch · Українська

</div>

---

## ✨ Что умеет Rusty

| Раздел | Что внутри |
|---|---|
| 🗺️ **Карта** | Карта вашего сервера с сайта RustMaps: монументы, сетка, поиск по луту (зелёная, синяя, красная карта, дизель, переработчик), радиусы, где нельзя строить, видео-туториалы по монументам |
| ⚡ **Электрика** | Готовые схемы и расчёт ϟ для турелей, автосортировки, открывашек и фермы + видео-туториал к каждой |
| ♻️ **Переработчик** | Симулятор переработки: что получится из ваших предметов |
| ⏳ **Гниение** | Калькулятор гниения построек и таймер |
| 👕 **Примерочная** | Скины с торговой площадки Steam, цены в USD, EUR, UAH, CNY и RUB, итоговая стоимость образа |
| 📦 **Предметы** | База предметов: крафт, изучение, переработка |
| 🌱 **Скрещивание** | Помощник по скрещиванию саженцев (гены G Y H W X) |
| ⚙️ **Настройки** | Тёмная и светлая тема, свой цвет, свой фон (фото, GIF, видео), шрифты, звук и вид уведомлений, **пре-сеты** оформления, которыми можно делиться с друзьями |

> 🚧 Раздел «Слежка» (кто зашёл и вышел с сервера) пока в разработке.
> 🚧 Подключение к игре через Rust+ временно скрыто.

---

## 📥 Установка

1. Откройте страницу **[Releases](../../releases/latest)** и скачайте файл **`Rusty.exe`**.
2. Положите его в любую папку и запустите двойным щелчком. **Устанавливать ничего не нужно.**
3. Если Windows пишет *«Система Windows защитила ваш компьютер»*, это нормально: у файла нет платной цифровой подписи.
   Нажмите **«Подробнее» → «Выполнить в любом случае»**.
4. При первом запуске выберите язык на заставке.

Настройки, фон, пре-сеты и ключи хранятся на вашем компьютере. Если переместите `Rusty.exe`, они сохранятся.

---

## 📖 Как пользоваться

### 🗺️ Шаг 1. Получите бесплатный ключ RustMaps

Карта берётся с сайта RustMaps, для этого нужен личный бесплатный ключ.

1. В Rusty откройте **Карта → «Ключ RustMaps API» → «Получить ключ»** (откроется сайт).
2. Войдите на RustMaps, откройте панель разработчика (Dashboard) и создайте **API-ключ**.
3. Скопируйте ключ, вставьте в поле **«Ключ»** в Rusty и нажмите **«Сохранить»**. Делается один раз.

> 🔒 Ключ хранится только на вашем компьютере и отправляется лишь на `api.rustmaps.com`. **Никому его не показывайте.** Если он случайно попал на скриншот, создайте новый.

### 🧭 Шаг 2. Добавьте сервер

1. В разделе **Карта** нажмите **«Открыть RustMaps»**, откроется сайт.
2. На нём нажмите **Server Search** и введите название нужного сервера.
3. Скопируйте ссылку на страницу карты и вставьте её в поле **«Ссылка RustMaps»** в Rusty, затем нажмите **«Добавить»**.
4. 🎉 Готово, карта появилась. Недавние карты сохраняются кнопками под полем.

Есть и кнопка **«Открыть Rust BattleMetrics»**: там удобно посмотреть онлайн и информацию о сервере.

### 🎛️ Шаг 3. Работа с картой

- **Колесо мыши**: масштаб. **Зажать и тянуть**: двигать карту.
- Справа блок **«Функции карты»**:
  - **Вид карты**: сетка, подписи, подгонка маркеров.
  - **Display Monuments**: какие группы монументов показывать (Large, Small, Tiny, Caves, Rocks…).
  - **Лут**: выберите монумент или нужную карту-ключ, найденное подсветится. Кнопка **«Туториал»** покажет видео.
  - **База**: радиусы монументов, где строить нельзя.
- Не сходится с игрой? Нажмите **F1** в игре и введите `server.seed` и `server.worldsize`, затем сверьте с кнопкой «Открыть эту карту на RustMaps».

> ℹ️ Тепловые карты (Heatmaps) RustMaps не отдаёт через API, их можно открыть на сайте кнопкой в разделе.

### ⚡ Электрика

Выберите, что строите (**Автосорт, Турели, Открывашки, Ферма**), укажите количество и нажмите **«Схема»**: получите схему подключения и сколько энергии нужно. Кнопка **«Туториал»** раскрывает видео прямо в приложении.

### 👕 Примерочная

1. Выберите валюту и нажмите **«Обновить цены»** (первый раз загрузка занимает время).
2. Откройте вкладку (Голова, Верх, Низ…), нажмите **«Надеть»**: внизу видна общая цена образа.

### ⚙️ Настройки и пре-сеты

- **Тема**: язык, тёмный или светлый режим, цвет акцента (в том числе **любой свой**), включение и выключение эффектов.
- **Уведомления**: где на экране, стиль, размер и цвет. **Звук тревоги**: свой звук и список звуков, которые можно послушать и выбрать.
- **Свой фон**: фото, GIF или видео до 300 МБ, затемнение и размытие.
- **Шрифт**: выбор из шрифтов Windows. *Свой шрифт* появится позже.
- **Пре-сеты**: сохраните своё оформление кнопкой **«Сохранить пре-сет»** и отправьте другу **файлом** (`.rustypreset`, включает фон и звук) или коротким **кодом** `rusty-preset:1:…` (без фона и звука). Друг загружает файл или вставляет код и жмёт **«Применить»**. Язык при смене пре-сета не меняется.

---

## ❓ Вопросы и ответы

<details>
<summary><b>Windows или антивирус ругается на Rusty.exe</b></summary>

Файл не подписан платным сертификатом, поэтому Windows осторожничает. Нажмите «Подробнее» → «Выполнить в любом случае». Исходный код открыт, при желании вы можете собрать программу сами (см. ниже).
</details>

<details>
<summary><b>Карта не загружается или пишет 404</b></summary>

По seed и размеру RustMaps находит только стандартные карты. Для серверов с собственной картой добавляйте сервер **по ссылке** со страницы RustMaps (Server Search). Если пишет 401, проверьте ключ.
</details>

<details>
<summary><b>Карта в приложении не совпадает с игрой</b></summary>

Проверьте в игре (F1) `server.seed` и `server.worldsize`. Если сервер сменил карту после вайпа, найдите её заново через Server Search на RustMaps.
</details>

<details>
<summary><b>Видео-туториал не играет</b></summary>

Нажмите «Не играет? Открыть в браузере»: видео откроется на YouTube.
</details>

<details>
<summary><b>Фон-видео тормозит приложение</b></summary>

Выберите фото или выключите эффекты в **Настройки → Тема**.
</details>

<details>
<summary><b>Часть текста осталась на русском</b></summary>

Переведено основное оформление. Динамические подписи, длинные инструкции и названия предметов могут оставаться на русском. Если нашли непереведённое, создайте [Issue](../../issues).
</details>

---

## 🛠 Сборка из исходников

Нужен [Node.js LTS](https://nodejs.org).

```bash
git clone https://github.com/<ВАШ_НИК>/<РЕПОЗИТОРИЙ>.git
cd <РЕПОЗИТОРИЙ>
npm install
npm start          # запуск без сборки
npm run build      # сборка portable exe, результат: dist/Rusty.exe
```

На Windows можно просто запустить **`start.bat`** (запуск) или **`build-exe.bat`** (сборка).

---

## 🔐 Безопасность и приватность

- Ключи (RustMaps, Steam Web API) и фон хранятся только на вашем компьютере.
- Никому не показывайте `playerToken`, ключи и токены ботов, а перед публикацией логов заменяйте их на `xxx`.

## 📚 Источники данных

[RustMaps](https://rustmaps.com) · [BattleMetrics](https://www.battlemetrics.com) · [SCMM](https://rust.scmm.app) · [Steam Market](https://steamcommunity.com/market/) · [Rust Wiki](https://wiki.facepunch.com/rust)

## ⚖️ Отказ от ответственности

Rusty. Неофициальный проект. Не связан с Facepunch Studios, RustMaps, BattleMetrics и Valve. Rust является товарным знаком Facepunch Studios.

---

<div align="center">

**Made by [dexyvw](https://github.com/dexyvw0s)** · Приятной игры и хороших вайпов 🦀

</div>





https://discord.gg/rMyxuG9Cj
