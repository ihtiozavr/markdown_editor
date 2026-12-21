# builder-window

Компонент ui-kit: окно конструктора. Сверху шапка, под ней слева страницы, по центру холст, справа панели
и полоса тулбара.

Макета в Figma нет. Раскладка взята из `EditorWindow` проекта saby-components
(`SitesEditor/_baseEditorTemplate/PopupTemplate`) и с макетом не сверена.

Части окна — компоненты кита: [`builder-header`](../builder-header/), [`left-sidebar`](../left-sidebar/)
и [`right-sidebar`](../right-sidebar/). Окно задаёт только раскладку, фон конструктора и подложку холста.
Вид, состояния и поведение частей — в их компонентах.

## Подключение

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/tokens.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/fonts/fonts.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/button/button.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/tumbler/tumbler.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/close-button/close-button.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/builder-header/builder-header.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/left-sidebar/left-sidebar.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/right-sidebar/right-sidebar.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/toolbar/toolbar.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/widget/widget.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/builder-window/builder-window.css">

<script src="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/builder-header/builder-header.js"></script>
<script src="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/left-sidebar/left-sidebar.js"></script>
<script src="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/right-sidebar/right-sidebar.js"></script>
```

`tokens.css` подключается первым. Остальные файлы — зависимости частей окна, их список и назначение —
в README каждой части. Для меню «⋮» и окна настройки страницы левого сайдбара и для магазина в правом
подключите то, что перечислено в [`left-sidebar`](../left-sidebar/) и [`shop`](../shop/): для окна
настройки — `property-editor.css`, `input.css`, `switch.css`, `chips.css`. Каркас левого сайдбара, который строит
`mount`, уже содержит меню «⋮» и окно настройки страницы.

## Разметка

```html
<div class="bw">
  <header aria-label="Шапка конструктора"></header>   <!-- builder-header: BuilderHeader.mount -->

  <div class="bw__body">
    <aside class="lsb" aria-label="Страницы">…</aside>  <!-- left-sidebar -->
    <main class="bw__canvas" aria-label="Холст">…</main>
    <aside class="rsb" aria-label="Правый сайдбар">…</aside> <!-- right-sidebar -->
  </div>
</div>
```

Полная разметка сайдбаров — в их README и в [примере](example/index.html).

| Блок | Класс | Что задаёт окно |
|---|---|---|
| Окно | `.bw` | колонка «шапка + тело» на высоту родителя, фон `--components-constructor-constructor_background-color`, шрифт |
| Шапка | `.bw > .bhd` | не сжимается; своего фона у шапки нет |
| Тело | `.bw__body` | строка: левый сайдбар, холст, правый сайдбар на всю оставшуюся высоту |
| Холст | `.bw__canvas` | оставшаяся ширина, фон `--background-background-color`, скругление `border-radius_s` сверху, отступ `offset_s` слева, своя прокрутка |
| Страница на холсте | `.bw__page` | необязательная колонка виджетов шириной до 960px по центру, между виджетами `offset_2xl`; сверху 48px под плавающий тулбар, по бокам `offset_2xl` под кружки-плюсы |

## Холст с виджетами

На холсте стоят виджеты кита [`widget`](../widget/) (`.wg`) с плавающим тулбаром [`toolbar`](../toolbar/)
(`.tb`) — для них подключите `toolbar.css` и `widget.css`. Содержимое виджетов, их размеры и раскладку
(например, два виджета в строку) задаёт прототип.

```html
<main class="bw__canvas">
  <div class="bw__page">
    <div class="wg">
      <div class="wg__content">…</div>
      …кружки .wg__plus и тулбар .wg__toolbar…
    </div>
    <div class="wg"><div class="wg__content wg__empty">…«Колонки», «Виджет», «Строки»…</div></div>
  </div>
</main>
```

Выделенный виджет — `.is-active`, его ставит прототип. В [примере](example/index.html) клик по виджету
выделяет его, клик мимо или Esc снимает выделение.

Окно занимает высоту родителя: родитель задаёт высоту (например, `html, body { height: 100% }`).
Любой сайдбар можно убрать из разметки — холст займёт его место.

Отступы между частями: панели сайдбаров сами отступают на `offset_s` слева и снизу, холсту окно даёт
`offset_s` слева. Холст доходит до нижнего края окна, как в saby.

## Состояния сайдбаров

Окно состояния не задаёт: их ставят сами сайдбары. По умолчанию оба вписаны — панель стоит рядом с холстом
и сужает его. В режимах «По ховеру» и «Закреплен» (`.lsb--hover`, `.rsb--hover`, `.rsb--pinned`) сайдбар
становится узким, а панель висит поверх холста.

## JS

`builder-window.js` необязателен: без него окно собирается разметкой, а части монтирует прототип сам.
Подключается после JS частей: `builder-header.js`, `left-sidebar.js`, `right-sidebar.js` и `shop.js`, если в правом
сайдбаре есть магазин.

```html
<script src="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/builder-window/builder-window.js"></script>
```

`BuilderWindow.mount` монтирует части окна их собственным JS и выделяет виджеты на холсте. Недостающие части
он строит сам: пустой `<div class="bw">` превращается в полное окно с шапкой, «Страницами», пустым холстом
и правым сайдбаром с вкладками «Магазин», «Данные» и «Слои»; открыт «Магазин», панели «Магазин» и «Данные» пустые.
Готовая разметка не меняется.

```js
const win = BuilderWindow.mount(document.querySelector('.bw'), {
  header: { title: 'Онлайн-сервис доставки еды' }, // параметры BuilderHeader.mount; по умолчанию mode: 'edit'; false — без шапки
  pages: { pages: [{ id: 1, name: 'Главная' }], active: 1 }, // параметры LeftSidebar.mount; false — без левого сайдбара
  panels: { open: 'shop' },  // параметры RightSidebar.mount; open — какая панель открыта в каркасе (по умолчанию магазин); false — без правого сайдбара
  shop: {},                  // параметры Shop.mount для .shop в правом сайдбаре; false — не монтировать
  select: true,              // выделять виджеты на холсте
  chrome: true,              // добавлять выделенному виджету кружки-плюсы и тулбар, если их нет в разметке
  layers: true,              // строить панель «Слои» по виджетам холста
  compact: 320,              // меньше скольки px холста сворачивать сайдбары в режим «По ховеру»; false — не сворачивать
  onSelect(widget) {},       // выделен виджет (.wg) или null — выделение снято
});
```

| API | Что делает |
|---|---|
| `win.header`, `win.pages`, `win.panels`, `win.shop` | объекты частей, которые вернули их `mount` (или `null`) |
| `win.canvas` | элемент холста `.bw__canvas` |
| `win.selected`, `win.select(widget \| null)` | выделенный виджет |
| `win.refreshLayers()` | пересобрать «Слои» вручную (например, после смены заголовка виджета) |
| `win.destroy()` | снять обработчики окна и вызвать `destroy()` частей |

Выделение: клик по виджету выделяет его, клик по пустому месту холста или Esc снимает выделение. Клики
по тулбару, кружкам и командам пустого виджета выделение не меняют — их обрабатывает прототип. Родитель
(`.wg--level-2`) не выделяется: его пунктирная рамка видна, только когда выделен один из его прямых
дочерних виджетов, и при наведении. Esc в поле ввода выделение не снимает.

## Узкое окно

Сайдбары вписаны и не сжимаются, поэтому в узком окне холсту может не хватить места. `mount` следит за шириной
окна: если холсту остаётся меньше `compact` px (по умолчанию 320), сначала «Страницы», а потом правый сайдбар
переходят в режим «По ховеру» (`dock(false)` части). Когда окно становится шире, окно возвращает их в обратном
порядке. Сайдбар, который пользователь развернул или свернул сам, окно больше не трогает.

## Слои

Панель «Слои» — список виджетов фрейма: `mount` строит строки `.rsb__layer` компонента right-sidebar в `.rsb__content`
панели `data-rsb-panel="layers"`. Строки идут в порядке виджетов на холсте, виджет внутри виджета — уровнем ниже
(`.rsb__row--level-2` … `-5`), у родителя стрелка сворачивает дерево.

| Виджет | Название | Иконка |
|---|---|---|
| с атрибутом `data-bw-layer` / `data-bw-icon` | значение атрибута | код глифа cbuc-icons24 из атрибута |
| пустой (`.wg__empty`) | «Пустая ячейка» | Widget `U+EBB9` |
| с заголовком `h1`…`h6` | текст заголовка | Widget `U+EBB9` |
| с картинкой или видео | «Изображение» | Widget `U+EBB9` |
| остальные | «Текст» | Widget `U+EBB9` |

Выделенному виджету соответствует строка `.is-active`. Клик по строке выделяет виджет и прокручивает к нему холст.
Когда на холсте добавляются или удаляются виджеты, список пересобирается сам. Команд «Скрыть» и «Удалить»
у строк нет: что они делают с виджетом, решает прототип.

Если JS части не подключён, окно пишет предупреждение в консоль и эту часть не монтирует.

Пример — [`example/index.html`](example/index.html): шапка, правый сайдбар и холст размечены, «Страницы»
строит `mount`. Открыт магазин; дерево категорий — три группы виджетов: компоновочные (4), базовые (4)
и особые возможности (2), выбор группы оставляет в списке только её. Виджет из магазина встаёт на холст
и появляется в «Слоях». Фильтр по группе и добавление виджета — логика прототипа в примере.

На холсте примера — сайт из виджетов сайта проекта saby-components (`packages/frame/_prototype`:
`widgetRegistry.tsx`, `widgetRegistry.css`): горизонтальный стек с логотипом и навигацией, заголовок, текст,
изображение, кнопка, разделитель, каталог с тремя карточками товара и контакты. Разметка и оформление
повторяют их рендер; значения из их CSS переведены в токены кита, кнопка — `button` кита. Это содержимое
примера, в компонент оно не входит.
