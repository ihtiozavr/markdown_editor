(() => {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;

    const action = event.target.closest('button.ui-menu__item, [data-menu-action], .ui-menu__radio');
    const menu = action?.closest('.ui-menu[popover]');
    if (menu?.matches(':popover-open') && !action.matches(':disabled, [aria-disabled="true"]')) {
      menu.hidePopover();
    }
  });
})();
