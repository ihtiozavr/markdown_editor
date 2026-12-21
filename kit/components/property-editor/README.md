# property-editor

Компонент ui-kit: окно редактора свойств со страницы «Окно редактора свойств» библиотеки Figma «⚙️Builder-components»
(`rHabzni5OI5D4fxBLQdj2m`, страница `4607:4970`, окно `4625:846`, шапка `4608:7879`). Вид и варианты — CSS с классами,
поведение чипсов, крестиков и названия — необязательный `property-editor.js`, по образцу прототипа `widget-settings-demo`.

Цвета, размеры и шрифт берутся из токенов кита, поэтому окно перекрашивается вместе с `data-ui-theme`. Рабочий пример —
[`example/index.html`](example/index.html).

## Подключение

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.14.0/tokens.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.14.0/fonts/fonts.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.14.0/components/property-editor/property-editor.css">
<script src="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.14.0/components/property-editor/property-editor.js"></script>
<!-- только если в окне есть кнопки «Опциональное свойство» -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.14.0/components/chips/chips.css">
<!-- сброс в шапке, инструменты и ссылки окна выбора цвета -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/button/button.css">
<!-- «Назад» в шапке (Тип=Провал) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/back/back.css">
<!-- крестики шапки и окон выбора цвета и тени -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/close-button/close-button.css">
<!-- только если в окне есть блок «Размер» со стрелкой -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/arrow-button/arrow-button.css">
<!-- редакторы размера, скруглений, границ, тени и фона (data-pe-editor); скрипт — до property-editor.js или после, до mount -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/pg-editors/pg-editors.css">
<script src="https://cdn.jsdelivr.net/gh/MarieSmi/ui-kit@1.21.0/components/pg-editors/pg-editors.js"></script>
```

`tokens.css` подключается первым. Иконки — глифы шрифтов `cbuc-icons24` и `cbuc-icons`, текст набран **Inter**. Шрифты
подключает проект, например через `fonts/fonts.css` кита.

## Разметка

```html
<section class="pe" aria-label="Редактор свойств">
  <header class="pe__head">
    <span class="pe__name pe__name--static">Название виджета</span>
    <div class="pe__cmds">
      <button type="button" class="btn btn--link btn--style-label btn--icon pe__reset" aria-label="Сбросить настройки"><span class="btn__icon">&#xe629;</span></button>
      <button type="button" class="btn btn--filled btn--style-success btn--icon btn--size-l pe__done" aria-label="Сохранить и выйти"><span class="btn__icon">&#xe75e;</span></button>
      <button type="button" class="close-button close-button--link-button pe__close" aria-label="Закрыть"></button>
    </div>
  </header>
  <div class="pe__body">
    <div class="pe__card">
      <div class="pe__title">Заголовок группы</div>
      <div class="pe__rows">
        <div class="pe__row"><span class="pe__label">Метка</span><span class="pe__editor is-readonly">Редактор</span></div>
      </div>
    </div>
    <div class="pe__chips">
      <button type="button" class="chips chips--optional"><span class="chips__caption">Скругления</span></button>
    </div>
  </div>
</section>
```

`.pe__card` и `.pe__chips` — слоты «Настройки» и «Чипсы»: внутри может быть любая разметка. Если чипсы не нужны
(`ShowЧипсы=false`), `.pe__chips` не добавляйте. Вместо `.pe__editor` в строку можно поставить свой редактор.

## Шапка

| Вариант в Figma | Разметка |
|---|---|
| `Название=Не меняется` | `<span class="pe__name pe__name--static">` |
| `Название=Изменяется` | `<button class="pe__name">`, наведение `:hover` или `.is-hover` |
| `Empty=on` | `.pe__name.is-empty` или `placeholder` у поля правки |
| `Edit=on` | `<label class="pe__name pe__name--edit"><input class="pe__name-input"></label>` |
| `Иконка=true` | `<span class="pe__icon">` с глифом перед именем. Глиф по умолчанию `&#xebb9;` (`cbuc-icons24`, 24px). Модификатор `.pe__icon--s` больше не нужен и ничего не меняет, класс оставлен для совместимости |
| `Тип=Измененное имя` | свой глиф в `.pe__icon` и `.pe__mark` с подсказкой `.pe__hint` после имени |
| Сброс | компонент кита `button`: `<button class="btn btn--link btn--style-label btn--icon pe__reset"><span class="btn__icon">&#xe629;</span></button>`. Старая разметка `.pe__reset` с глифом по-прежнему работает. Инструменты окна выбора цвета — те же кнопки, глифы 16px — с `btn--size-m`. Ссылки «Текстура» и «Картинка» — `btn btn--link btn--style-secondary btn--size-m pe__pop-link` |
| Сохранить | компонент кита `button`: `<button class="btn btn--filled btn--style-success btn--icon btn--size-l pe__done"><span class="btn__icon">&#xe75e;</span></button>`. В окнах цвета и тени — `btn--size-m`. Старая разметка `.pe__done` с глифом по-прежнему работает |
| Крестик | компонент кита `close-button` вида `link-button`: `<button class="close-button close-button--link-button pe__close">`, пустой — крестик рисует сам компонент. Старая разметка `.pe__close` с глифом по-прежнему работает |
| `Тип=Провал` | компонент кита `back` без заголовка вместо `.pe__icon`: `<button class="back back--size-4xl back--functional-button back--style-default back--icon-primary pe__back"><span class="back__icon"></span></button>`, у `.pe__reset` — `disabled`. Старая разметка `.pe__back` с глифом по-прежнему работает |

Подсказка `.pe__hint` видна с классом `.is-open` на `.pe__mark`: клик по метке открывает и закрывает её, клик мимо закрывает.
Имя в ней — кнопка кита `button`: `<span class="btn btn--link btn--style-default btn--size-m pe__hint-text">`. Это `<span>`, а не
`<button>`: подсказка лежит внутри кнопки `.pe__mark`. При наведении (или с `.is-hover`) текст темнее и подчёркнут, клик
возвращает имя. Старая разметка с одним `.pe__hint-text` по-прежнему работает.

## Блоки

Размер, скругления, границы, тень и фон — редакторы PropertyGrid из [`components/pg-editors`](../pg-editors/README.md).
Их разметку, кнопку «углы по отдельности», окна цвета и тени, меню величин и линии рисует `pg-editors.js`;
`property-editor.js` только ставит редактор в элемент с `data-pe-editor` и связывает его со строкой и чипсой.

```html
<div class="pe__card pe__card--size">
  <div class="pe__size-editor" data-pe-editor="size"></div>
  <button type="button" class="arrow-button pe__arrow" aria-label="Ограничения размера"></button>
</div>
<div class="pe__card">
  <div class="pe__rows">
    <div class="pe__row pe__row--style" data-pe-row="radius" hidden>
      <span class="pe__label pe__label--style">Скругления</span>
      <div class="pe__row-body" data-pe-editor="radius" data-pe-value='{"tl":8,"tr":8,"br":8,"bl":8}'></div>
    </div>
  </div>
</div>
```

| Блок | `data-pe-editor` | Значение — как у редактора PropertyGrid |
|---|---|---|
| Размер | `size` | `{ w, h, minW, maxW, minH, maxH }`, рядом стрелка — компонент кита `arrow-button`: `<button class="arrow-button pe__arrow">` |
| Скругления | `radius` | `{ tl, tr, br, bl, split }` |
| Границы | `border` | `{ color, opacity, style, top, right, bottom, left, split }` |
| Тень | `shadow` | `{ color, opacity, x, y, blur, spread }` |
| Фон | `background` | `{ color, opacity }` |
| Отступы | `padding` | `{ top, right, bottom, left, split }` |

## Провал в подэкран

Стрелка у размера открывает подэкран «Размер», как в STV: шапка `Тип=Провал` с «Назад», размер с Min/Max и облачко
«Отступы». Подэкран — `.pe__screen` прямо в `.pe`, после тела окна. Пока он открыт, шапка и тело окна скрыты.

```html
<div class="pe__card pe__card--size">
  <div class="pe__size-editor" data-pe-editor="size"></div>
  <button type="button" class="arrow-button pe__arrow" data-pe-open="size" aria-label="Размер и отступы"></button>
</div>
…
<div class="pe__screen" data-pe-screen="size" hidden>
  <header class="pe__head">
    <button type="button" class="back back--size-4xl back--functional-button back--style-default back--icon-primary pe__back" aria-label="Назад"><span class="back__icon"></span></button>
    <span class="pe__name pe__name--static">Размер</span>
    <div class="pe__cmds">…сброс, «Сохранить и выйти», крестик — как в шапке окна…</div>
  </header>
  <div class="pe__body">
    <div class="pe__card"><div data-pe-editor="size"></div></div>
    <div class="pe__card">
      <div class="pe__title">Отступы</div>
      <div class="pge-form">
        <span class="pge-label">Внутренние</span><div data-pe-editor="padding" data-pe-key="padding"></div>
        <span class="pge-label">Внешние</span><div data-pe-editor="padding" data-pe-key="margin"></div>
      </div>
    </div>
  </div>
</div>
```

| Разметка | Что делает |
|---|---|
| `data-pe-open="имя"` у кнопки | открывает `.pe__screen[data-pe-screen="имя"]`, фокус — на «Назад» |
| `.pe__back` в `.pe__screen` | возвращает в окно, фокус — на кнопку, которая открыла подэкран |
| Два редактора с одним ключом | размер в окне и на подэкране — одно значение: правка в одном сразу видна в другом |
| `.pe__reset` в `.pe__screen` | сбрасывает всё окно; недоступна, пока нечего сбрасывать |
| `.pe__done`, `.pe__close` в `.pe__screen` | те же `onDone` и `onClose`, что в шапке окна |

Размер и отступы стоят в разметке PropertyGrid: редактор размера сам рисует подписи, отступы — в сетке `.pge-form`
с `.pge-label` (подписи сверху строки, кнопка «по сторонам» остаётся на первой строке). Подпись редактора без
`data-pe-row` берётся из `.pge-label` перед ним. JS: `editor.open('size')` открывает подэкран,
`editor.open()` возвращает в окно, `editor.screen()` — имя открытого подэкрана или `null`, `onScreen(name)` в параметрах
`mount` — при каждом переходе.

**Старая разметка** (до 1.21.0) — `.pe__size` с `.pe__dim`, строки с `.pe__num`, `.pe__switch`, `.pe__swatch`, `.pe__line`,
`.pe__bubble`, `.pe__x` и атрибутами `data-pe-dim`, `data-pe-split`, `data-pe-color`, `data-pe-shadow` — по-прежнему работает
со своими окнами, но в новых прототипах её не используйте: это повтор редакторов PropertyGrid.

## Поведение

Необязательный `property-editor.js`: вид берётся из макета, логика — из прототипа `widget-settings-demo`. Полная разметка —
в [примере](example/index.html).

```js
const editor = PropertyEditor.mount(document.querySelector('.pe'), {
  onChange(state) {},       // при любом изменении, описание state ниже
  onDone(state) {},         // кнопка «Сохранить и выйти»
  onClose(state) {},        // кнопка «Закрыть»; окно само не закрывается
  actualSize(axis) {},      // необязательно: фактический размер для 'w' и 'h', показывается в «по контенту» и «заполнить»
  editors: {                // необязательно: параметры редакторов PropertyGrid по ключу строки
    radius: { value: { tl: 12, tr: 12, br: 12, bl: 12 }, max: 50 },
  },
});
editor.getState(); editor.reset(); editor.destroy();
editor.editors.radius.get(); // сами редакторы PropertyGrid по ключу
```

`state`: `{ name, rows, values, dims, edges, line, split, colors, shadow }`. `values` — значения редакторов PropertyGrid
по ключу, остальные поля — старой разметки.

| Разметка | Что делает |
|---|---|
| `data-pe-row="ключ"` у строки, `hidden` — убрана | строка, которую показывают и убирают |
| `data-pe-chip="ключ"` у чипсы | показывает строку и исчезает. Облачко без строк и `.pe__chips` без чипсов схлопываются |
| `data-pe-editor="вид"` | ставит редактор PropertyGrid (`size`, `radius`, `border`, `shadow`, `background`, `padding`). Ключ значения — `data-pe-key`, иначе `data-pe-row` строки, иначе вид. Начальное значение — `editors[ключ].value` или JSON в `data-pe-value`, подпись — текст `.pe__label` строки. В строке с `data-pe-row` у редактора есть крестик: он убирает строку и возвращает чипсу. Сброс возвращает значения на момент `mount` |
| `data-pe-clear` у крестика | убирает строку и возвращает чипсу (старая разметка) |
| `data-pe-also="ключ"` у строки | её крестик убирает и указанную строку: без фона нет тени. Чипса включает только свою строку |
| `.pe__name-input` в `<label class="pe__name">` | правка на месте, Enter завершает, Esc возвращает прежнее. `data-pe-default` — имя по умолчанию, иначе начальное значение |
| `.pe__mark` с `.pe__hint-text` | видна, когда правка закончена (поле имени не в фокусе), имя непустое и отличается от имени по умолчанию; клик открывает подсказку, клик по `.pe__hint-text` возвращает имя |
| Старая разметка, ниже | |
| `data-pe-dim="w"` или `"h"` у `.pe__dim` | клик по `.pe__dim-unit` открывает меню величин с Min/Max своей оси. Ввод числа в «по контенту» и «заполнить» делает ось фиксированной |
| `.pe__line` в строке | меню типа линии: сплошная или пунктир (`.pe__line--dashed`) |
| `data-pe-split="corners"` или `"sides"` у `.pe__switch`, `data-pe-max` — предел | раскрывает блок по углам или сторонам вместо `.pe__num`. При сворачивании значения выравниваются по первому |
| `data-pe-color="#hex"`, `data-pe-title` у `.pe__bubble` или `.pe__swatch` | окно выбора цвета: клик по цвету и ✓ применяют, ✕, Esc и клик мимо отменяют, «+» — системный выбор цвета |
| `data-pe-shadow="#hex"`, `data-pe-opacity`, `-x`, `-y`, `-blur`, `-spread` у `.pe__bubble` | окно тени с ползунками: правки видны сразу, ✓ и клик мимо сохраняют, ✕ и Esc возвращают прежнее |
| `.pe__reset` | возвращает всё к состоянию на момент `mount` |

Текст значения кладётся в `.pe__bubble-text`.

Строки внутри `.pe__rows` выравниваются по общей колонке меток: её ширина — самая длинная видимая метка группы, редактор стоит в
8px от неё. Убранные строки в расчёт не входят.

## Что не вошло

- Несколько значений в Тени и Фоне (`Количество=2`, `3`) и кнопка «плюс»: в `widget-settings-demo` их нет.
- Пипетка, градиенты, текстура и картинка в окне выбора цвета показаны, но выключены, как в `widget-settings-demo`.
- Прозрачность цвета: полей для неё в макете нет, значение тени задаётся только через `data-pe-opacity`.
