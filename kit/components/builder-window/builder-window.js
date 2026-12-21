/*!
 * builder-window — сборка окна конструктора: монтирует шапку (BuilderHeader), левый сайдбар (LeftSidebar),
 * правый сайдбар (RightSidebar) и магазин (Shop), выделяет виджеты на холсте и строит по ним панель «Слои».
 * Без зависимостей в JS, кроме JS частей окна: builder-header.js, left-sidebar.js, right-sidebar.js
 * (и shop.js, если в правом сайдбаре есть магазин) подключаются раньше. Их CSS подключается отдельно.
 * https://github.com/MarieSmi/ui-kit/tree/main/components/builder-window
 *
 * Разметка: .bw с частями окна или пустой .bw — тогда mount строит каркас сам. См. README.
 */
(function () {
  'use strict';

  const LSB_MENU = '<div class="lsb__menu" role="menu" aria-label="Действия" hidden><div class="lsb__menu-top"><div class="lsb__menu-head">Действия</div><button type="button" class="close-button close-button--link-button lsb__menu-close" aria-label="Закрыть"></button></div><button type="button" class="lsb__menu-item" role="menuitem" data-lsb-act="home"><span class="lsb__menu-icon">&#xE64C;</span><span class="lsb__menu-text">Сделать главной</span></button><button type="button" class="lsb__menu-item" role="menuitem" data-lsb-act="settings"><span class="lsb__menu-icon">&#xE61B;</span><span class="lsb__menu-text">Настроить</span></button><button type="button" class="lsb__menu-item" role="menuitem" data-lsb-act="link"><span class="lsb__menu-icon">&#xE6A7;</span><span class="lsb__menu-text">Скопировать ссылку</span></button><button type="button" class="lsb__menu-item" role="menuitem" data-lsb-act="duplicate"><span class="lsb__menu-icon">&#xE669;</span><span class="lsb__menu-text">Дублировать</span></button><button type="button" class="lsb__menu-item" role="menuitem" data-lsb-act="hide"><span class="lsb__menu-icon">&#xE651;</span><span class="lsb__menu-text">Скрыть</span></button><button type="button" class="lsb__menu-item lsb__menu-item--danger" role="menuitem" data-lsb-act="delete"><span class="lsb__menu-icon">&#xEB72;</span><span class="lsb__menu-text">Удалить</span></button></div><section class="pe lsb__settings" aria-label="Настройки страницы" hidden><header class="pe__head"><label class="pe__name"><input class="pe__name-input" aria-label="Название страницы"></label><div class="pe__cmds"><button type="button" class="pe__reset" aria-label="Сбросить настройки">&#xe629;</button><button type="button" class="pe__done" aria-label="Сохранить">&#xe75e;</button><button type="button" class="pe__close" aria-label="Закрыть">&#xe66c;</button></div></header><div class="pe__body"><div class="pe__card"><div class="pe__rows"><div class="pe__row"><span class="pe__label">Адрес</span><span class="lsb__addr">/<label class="input input--size-l"><span class="input__body"><span class="input__field"><input class="input__control" data-lsb-field="addr" aria-label="Адрес страницы"></span></span></label></span></div><div class="pe__row"><span class="pe__label">Доступ</span><button type="button" class="btn btn--link btn--style-link btn--size-m lsb__value" data-lsb-pick="access" aria-haspopup="menu" aria-expanded="false"></button></div></div><label class="switch switch--caption-start lsb__index"><input class="switch__input" type="checkbox" role="switch" data-lsb-field="noindex"><span class="switch__button"></span><span class="switch__caption">Запретить поисковую индексацию</span></label></div><div class="pe__card"><div class="pe__rows"><div class="pe__row"><span class="pe__label">Способ отображения</span><button type="button" class="btn btn--link btn--style-link btn--size-m lsb__value" data-lsb-pick="mode" aria-haspopup="menu" aria-expanded="false"></button></div></div></div><div class="pe__card" data-pe-row="seo"><div class="lsb__seo"><div class="pe__title">SEO<button type="button" class="pe__x" data-pe-clear aria-label="Убрать SEO">&#xe66c;</button></div><div class="lsb__seo-fields"><label class="input input--label-top"><span class="input__label">Заголовок</span><span class="input__body"><span class="input__field"><input class="input__control" data-lsb-field="seo"></span></span></label><button type="button" class="btn btn--filled btn--style-pale btn--size-m" data-lsb-description-add aria-expanded="false">Описание</button><label class="input input--label-top input--textarea" data-lsb-description hidden><span class="input__label">Описание</span><span class="input__body"><span class="input__field"><textarea class="input__control" rows="3" data-lsb-field="seoDescription" aria-label="SEO-описание"></textarea></span></span></label></div></div></div><div class="pe__chips"><button type="button" class="chips chips--optional" data-pe-chip="seo"><span class="chips__caption">SEO</span></button></div></div><div class="lsb__pick" data-lsb-pick-menu="access" role="menu" aria-label="Доступ" hidden><div class="lsb__pick-list"><div class="lsb__pick-head"><span class="lsb__pick-title">Доступ</span><button type="button" class="close-button close-button--link-button lsb__pick-close" aria-label="Закрыть"></button></div><button type="button" class="lsb__pick-item" role="menuitemradio" aria-checked="false" data-value="public"><span class="lsb__pick-text">Без авторизации</span></button><button type="button" class="lsb__pick-item" role="menuitemradio" aria-checked="false" data-value="authorized"><span class="lsb__pick-text">Только авторизованным</span></button></div></div><div class="lsb__pick" data-lsb-pick-menu="mode" role="menu" aria-label="Способ отображения" hidden><div class="lsb__pick-list"><button type="button" class="close-button close-button--external lsb__pick-close" aria-label="Закрыть"></button><button type="button" class="lsb__pick-item" role="menuitemradio" aria-checked="false" data-value="page"><span class="lsb__pick-text">На странице</span></button><button type="button" class="lsb__pick-item" role="menuitemradio" aria-checked="false" data-value="window"><span class="lsb__pick-text">В новом окне</span></button><button type="button" class="lsb__pick-item" role="menuitemradio" aria-checked="false" data-value="both"><span class="lsb__pick-text">В окне и на странице</span></button></div></div></section>';
  // Каркасы частей — та же разметка, что в README компонентов
  const LSB = '<aside class="lsb" aria-label="Страницы"><div class="lsb__lines" aria-hidden="true"></div><div class="lsb__panel">' +
    '<header class="lsb__head"><div class="lsb__title"><h3 class="lsb__name">Страницы</h3>' +
    '<button type="button" class="btn btn--filled btn--style-pale btn--size-m" data-lsb-add aria-label="Добавить страницу"><span class="btn__icon">&#xEADD;</span></button></div>' +
    '<div class="lsb__toggle"><button type="button" class="btn btn--filled btn--style-pale btn--icon"><span class="btn__icon"></span></button></div>' +
    '</header><div class="lsb__list"></div></div>' +
    // Меню «⋮» и окно настройки страницы — разметка из README и примера left-sidebar
    LSB_MENU + '</aside>';
  const SEARCH = '<div class="rsb__tools"><label class="rsb__search"><input class="rsb__search-input" type="search" placeholder="Найти" aria-label="Найти"></label></div>';
  const TABS = [
    { id: 'shop', title: 'Виджеты', label: 'Магазин', glyph: 'eadd', cls: ' rsb__item--shop', search: true },
    { id: 'data', title: 'Данные', label: 'Данные', glyph: 'ebbc', cls: '', search: true },
    { id: 'layers', title: 'Слои', label: 'Слои', glyph: 'ebf9', cls: '', search: false },
  ];
  function rsb(open) {
    return '<aside class="rsb" aria-label="Правый сайдбар"><div class="rsb__panels">' +
      TABS.map(function (t) {
        return '<section class="rsb__panel' + (t.id === open ? ' is-open' : '') + '" data-rsb-panel="' + t.id + '">' +
          '<header class="rsb__head"><div class="rsb__title"><h3 class="rsb__name">' + t.title + '</h3></div>' + (t.search ? SEARCH : '') + '</header>' +
          '<div class="rsb__content"></div></section>';
      }).join('') +
      '</div><div class="rsb__bar"><div class="rsb__items">' +
      TABS.map(function (t) {
        return '<button type="button" class="rsb__item' + t.cls + '" data-rsb-tab="' + t.id + '" title="' + t.label + '" aria-label="' + t.label + '"><span class="rsb__icon" aria-hidden="true">&#x' + t.glyph + ';</span></button>';
      }).join('') +
      '</div><div class="rsb__dock"><button type="button" class="btn btn--filled btn--style-pale btn--size-xl btn--icon" aria-label="Развернуть панель"><span class="btn__icon" aria-hidden="true">&#xebfa;</span></button></div>' +
      '<div class="rsb__informers"><button type="button" class="rsb__help" aria-label="Помощь">?</button></div></div></aside>';
  }
  // Кружки-плюсы и плавающий тулбар виджета — components/widget и components/toolbar
  const CHROME = ['up', 'down', 'left', 'right'].map(function (side) {
    const label = { up: 'сверху', down: 'снизу', left: 'слева', right: 'справа' }[side];
    return '<button type="button" class="wg__plus wg__plus--' + side + '" aria-label="Добавить виджет ' + label + '"></button>';
  }).join('') +
    '<div class="wg__toolbar"><div class="tb tb--style-info" role="toolbar" aria-label="Виджет">' +
    '<button type="button" class="tb__btn" aria-label="Настройки"><span class="tb__icon" aria-hidden="true">&#xe75d;</span></button>' +
    '<button type="button" class="tb__btn tb__btn--delete" aria-label="Удалить"><span class="tb__icon" aria-hidden="true">&#xeb72;</span></button>' +
    '<button type="button" class="tb__btn" aria-label="Ещё"><span class="tb__icon" aria-hidden="true">&#xeab4;</span></button>' +
    '</div></div>';

  function part(name) {
    if (window[name]) return window[name];
    console.warn('builder-window: не подключён ' + name + ', эта часть окна не смонтирована');
    return null;
  }
  function child(root, sel) {
    return Array.prototype.find.call(root.children, function (n) { return n.matches(sel); }) || null;
  }

  function mount(root, options) {
    const o = Object.assign({ header: {}, pages: {}, panels: {}, shop: {}, select: true, chrome: true, layers: true, compact: 320 }, options);
    root.classList.add('bw');

    // Каркас: недостающие части добавляются, готовая разметка не трогается
    let header = child(root, 'header, .bhd');
    if (!header && o.header !== false) {
      header = document.createElement('header');
      header.setAttribute('aria-label', 'Шапка конструктора');
      root.insertBefore(header, root.firstChild);
    }
    let body = child(root, '.bw__body');
    if (!body) { body = document.createElement('div'); body.className = 'bw__body'; root.appendChild(body); }
    if (!child(body, '.lsb') && o.pages !== false) body.insertAdjacentHTML('afterbegin', LSB);
    let canvas = child(body, '.bw__canvas');
    if (!canvas) {
      canvas = document.createElement('main');
      canvas.className = 'bw__canvas';
      canvas.setAttribute('aria-label', 'Холст');
      canvas.innerHTML = '<div class="bw__page"></div>';
      const left = child(body, '.lsb');
      body.insertBefore(canvas, left ? left.nextSibling : body.firstChild);
    }
    if (!child(body, '.rsb') && o.panels !== false) body.insertAdjacentHTML('beforeend', rsb((o.panels && o.panels.open) || 'shop'));

    // Части окна — их собственный JS
    const api = { header: null, pages: null, panels: null, shop: null, canvas: canvas };
    if (header && o.header !== false && part('BuilderHeader')) {
      api.header = window.BuilderHeader.mount(header, Object.assign({ mode: 'edit' }, o.header));
    }
    const lsb = child(body, '.lsb');
    if (lsb && o.pages !== false && part('LeftSidebar')) api.pages = window.LeftSidebar.mount(lsb, o.pages);
    const rsbEl = child(body, '.rsb');
    if (rsbEl && o.panels !== false) {
      const shopEl = rsbEl.querySelector('.shop');
      if (shopEl && o.shop !== false && part('Shop')) api.shop = window.Shop.mount(shopEl, o.shop);
      if (part('RightSidebar')) api.panels = window.RightSidebar.mount(rsbEl, o.panels);
    }

    // Узкое окно: если холсту остаётся меньше compact px, сайдбары по очереди уходят в режим «По ховеру»
    // (сначала «Страницы», потом правый); когда место появляется, окно возвращает их в обратном порядке.
    // Сайдбар, который пользователь переключил сам, окно больше не трогает
    const auto = []; // { part, el, gain } — свёрнутые окном сайдбары
    function isFloating(part) { return !!(part && part.floating); }
    function fit() {
      if (!o.compact) return;
      auto.slice().forEach(function (a) { if (!isFloating(a.part)) auto.splice(auto.indexOf(a), 1); }); // развернул пользователь
      let guard = 2;
      while (canvas.clientWidth < o.compact && guard--) {
        const next = [[api.pages, child(body, '.lsb')], [api.panels, child(body, '.rsb')]].find(function (pe) {
          return pe[0] && pe[1] && !isFloating(pe[0]) && !auto.some(function (a) { return a.part === pe[0]; });
        });
        if (!next) break;
        const before = next[1].offsetWidth;
        next[0].dock(false);
        auto.push({ part: next[0], el: next[1], gain: before - next[1].offsetWidth });
      }
      while (auto.length) {
        const last = auto[auto.length - 1];
        if (canvas.clientWidth - last.gain < o.compact) break;
        auto.pop();
        last.part.dock(true);
      }
    }
    const ro = o.compact && 'ResizeObserver' in window ? new ResizeObserver(function () { fit(); }) : null;
    if (ro) ro.observe(root); else if (o.compact) window.addEventListener('resize', fit);
    fit();

    // Выделение виджетов на холсте: клик выделяет, клик мимо или Esc снимает. Родитель (.wg--level-2) не выделяется
    let selected = canvas.querySelector('.wg.is-active:not(.wg--level-2)');
    function addChrome(w) {
      if (o.chrome && !w.classList.contains('wg--level-2') && !w.querySelector(':scope > .wg__toolbar')) w.insertAdjacentHTML('beforeend', CHROME);
    }
    function select(w) {
      if (w === selected) return;
      canvas.querySelectorAll('.wg.is-active').forEach(function (n) { n.classList.remove('is-active'); });
      selected = w || null;
      if (selected) { addChrome(selected); selected.classList.add('is-active'); }
      markLayer();
      if (typeof o.onSelect === 'function') o.onSelect(selected);
    }

    // Слои: строки .rsb__layer по виджетам холста в порядке страницы, вложенный виджет — уровнем ниже.
    // Название — data-bw-layer, иначе заголовок виджета или его вид; иконка — Widget U+EBB9, своя — data-bw-icon (код глифа cbuc-icons24)
    const layersBox = rsbEl && o.layers ? rsbEl.querySelector('[data-rsb-panel="layers"] .rsb__content') : null;
    let widgets = [];
    function kind(w) { // иконка у всех — Widget (U+EBB9) из иконок кита
      const h = w.querySelector('h1, h2, h3, h4, h5, h6');
      if (w.querySelector('.wg__empty')) return ['Пустая ячейка', 'ebb9'];
      if (h) return [h.textContent.trim(), 'ebb9'];
      if (w.querySelector('img, video')) return ['Изображение', 'ebb9'];
      return ['Текст', 'ebb9'];
    }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function renderLayers() {
      if (!layersBox) return;
      widgets = Array.prototype.slice.call(canvas.querySelectorAll('.wg'));
      layersBox.setAttribute('role', 'tree');
      layersBox.innerHTML = widgets.map(function (w, i) {
        let level = 1;
        for (let p = w.parentElement; p && p !== canvas; p = p.parentElement) if (p.classList.contains('wg')) level++;
        const parent = w.querySelector('.wg') !== null;
        const k = kind(w), name = w.dataset.bwLayer || k[0], icon = w.dataset.bwIcon || k[1];
        return '<div class="rsb__layer' + (level > 1 ? ' rsb__row--level-' + Math.min(level, 5) : '') + '" role="treeitem" data-bw-layer-index="' + i + '"' + (parent ? ' aria-expanded="true"' : '') + '>' +
          '<button type="button" class="rsb__arrow' + (parent ? '' : ' rsb__arrow--empty') + '"' + (parent ? ' aria-label="Свернуть или развернуть"' : ' tabindex="-1" aria-hidden="true"') + '></button>' +
          '<span class="rsb__row-icon" aria-hidden="true">&#x' + esc(icon) + ';</span><span class="rsb__row-name">' + esc(name) + '</span></div>';
      }).join('');
      markLayer();
    }
    function markLayer() {
      if (!layersBox) return;
      layersBox.querySelectorAll('.rsb__layer').forEach(function (row) {
        const on = widgets[row.dataset.bwLayerIndex] === selected;
        row.classList.toggle('is-active', on);
        row.setAttribute('aria-selected', String(on));
      });
    }
    function onLayer(e) {
      const row = e.target.closest('.rsb__layer');
      if (!row || e.target.closest('.rsb__arrow')) return; // стрелка сворачивает дерево — это right-sidebar
      const w = widgets[row.dataset.bwLayerIndex];
      if (!w || w.classList.contains('wg--level-2')) return;
      select(w);
      w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    // Холст меняется — список пересобирается (добавление, удаление, перестановка виджетов)
    const observer = layersBox && 'MutationObserver' in window ? new MutationObserver(function (list) {
      if (list.some(function (m) { return [].some.call(m.addedNodes, isWg) || [].some.call(m.removedNodes, isWg); })) renderLayers();
    }) : null;
    function isWg(n) { return n.nodeType === 1 && (n.classList.contains('wg') || !!n.querySelector('.wg')); }
    if (layersBox) {
      renderLayers();
      layersBox.addEventListener('click', onLayer);
      if (observer) observer.observe(canvas, { childList: true, subtree: true });
    }
    function onClick(e) {
      if (e.target.closest('.wg__toolbar, .wg__plus, .wg__action')) return; // команды виджета обрабатывает прототип
      select(e.target.closest('.wg:not(.wg--level-2)'));
    }
    function onKey(e) {
      if (e.key !== 'Escape' || !selected || e.target.closest('input, textarea, select, [contenteditable]')) return;
      select(null);
    }
    if (o.select) {
      if (selected) addChrome(selected);
      canvas.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
    }

    api.select = select;
    api.refreshLayers = renderLayers;
    Object.defineProperty(api, 'selected', { get: function () { return selected; } });
    api.destroy = function () {
      canvas.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      if (layersBox) layersBox.removeEventListener('click', onLayer);
      if (observer) observer.disconnect();
      if (ro) ro.disconnect(); else window.removeEventListener('resize', fit);
      ['header', 'pages', 'panels', 'shop'].forEach(function (k) { if (api[k] && api[k].destroy) api[k].destroy(); });
    };
    return api;
  }

  window.BuilderWindow = { mount: mount };
})();
