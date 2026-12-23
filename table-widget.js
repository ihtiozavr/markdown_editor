// Adapted from https://pershmary.github.io/table-widget/ to the Markdown editor's table and history.
function insertTableColumn(table, cell, offset){
 const column=cell.cellIndex
 const index=column+offset
 let first
 for(const row of table.rows){
   const source=row.cells[column]
   const inserted=newCell(row.cells[0].localName,source?.getAttribute('align'))
   row.insertBefore(inserted,row.cells[index]||null)
   first??=inserted
 }
 finishTableInsert(table,first)
}

function insertTableRow(table, index, column=0){
 const header=table.rows[0]
 const body=table.tBodies[0]||table.createTBody()
 const row=body.insertRow(index)
 for(const cell of header.cells)row.append(newCell('td',cell.getAttribute('align')))
 finishTableInsert(table,row.cells[column])
}

function finishTableInsert(table, cell){
 closePopup()
 hoveredTableCell=null
 placeCaret(cell)
 widget(table,cell)
 record()
 position()
}

function tableToolbar(table, cell, selection){
 const rowIndex=cell.parentElement.rowIndex
 const addRow=offset=>insertTableRow(table,Math.max(0,(selection==='col'?table.rows.length-1:rowIndex)+offset-1))
 const addColumn=offset=>insertTableColumn(table,selection==='row'?cell.parentElement.lastElementChild:cell,offset)
 const removeLabel=selection==='row'?'Удалить строку':'Удалить столбец'
 const removeIcon=selection==='row'?'e954':'e951'
 const removeDisabled=selection==='row'?rowIndex===0:table.rows[0].cells.length===1
 const removeSelection=()=>deleteTableSelection(table,cell,selection)
 const cells=selection==='row'?[...cell.parentElement.cells]:
   selection==='col'?Array.from(table.rows,row=>row.cells[cell.cellIndex]).filter(Boolean):null
 floatingButton(floating,'Добавить столбец','e952',()=>addColumn(1))
 floatingButton(floating,'Добавить строку','e955',()=>addRow(1))
 let style
 if(selection){
   style=floatingButton(floating,'Стиль текста','eac9',()=>showTableTextStyle(style,cells))
   const remove=floatingButton(floating,removeLabel,removeIcon,removeSelection)
   remove.classList.add('tb__btn--delete')
   remove.disabled=removeDisabled
 }else widgetDeleteButton(floating,()=>deleteWidget(table),'Удалить таблицу')
 const more=floatingButton(floating,'Ещё','eab4',()=>{
   if(!openPopup(more,'table-menu'))return
   const list=document.createElement('div')
   list.className='table-menu-list'
   list.setAttribute('role','menu')
   list.setAttribute('aria-label','Все команды')
   popup.append(list)
   submenuItem(list,'Добавить столбец/строку','eadd','table-submenu',panel=>{
     for(const [label,icon,action] of [
       ['Справа','eb1a',()=>addColumn(1)],
       ['Слева','eb19',()=>insertTableColumn(table,selection==='row'?cell.parentElement.cells[0]:cell,0)],
       ['Снизу','eb18',()=>addRow(1)],
       ['Сверху','eb17',()=>addRow(0)]
     ])toolbarMenuItem(panel,label,icon,action)
   })
   const insert=list.firstElementChild
   const arrow=document.createElement('span')
   arrow.className='table-menu-arrow'
   arrow.setAttribute('aria-hidden','true')
   arrow.textContent='\ue9ab'
   insert.append(arrow)
   toolbarMenuItem(list,'Стиль текста','eac9',()=>showTableTextStyle(style||more,cells))
   const remove=toolbarMenuItem(list,'Удалить',selection?removeIcon:'eb72',selection?removeSelection:()=>deleteWidget(table))
   remove.classList.add('delete-widget')
   remove.disabled=!!selection&&removeDisabled
   button(popup,'Закрыть',null,closePopup).className='close-button close-button--external ui-menu__external-close'
   list.onpointerover=event=>{
     if(event.target.closest('.ui-menu__item:not(.submenu-trigger)'))closeToolbarSubmenu()
   }
   for(const item of list.children)item.setAttribute('role','menuitem')
   positionPopup()
 })
 more.setAttribute('aria-controls',popup.id)
 more.setAttribute('aria-expanded','false')
}

function deleteTableSelection(table,cell,selection){
 const rowIndex=cell.parentElement.rowIndex
 const column=cell.cellIndex
 if(selection==='row'){
   if(rowIndex===0)return
   table.deleteRow(rowIndex)
 }else{
   if(table.rows[0].cells.length===1)return
   for(const row of table.rows)if(row.cells[column])row.deleteCell(column)
 }
 const row=table.rows[Math.min(rowIndex,table.rows.length-1)]
 finishTableInsert(table,row.cells[Math.min(column,row.cells.length-1)])
}

let tableSelection=null
const tableSelectionHighlight=document.createElement('div')
tableSelectionHighlight.className='table-selection-highlight'
document.body.append(tableSelectionHighlight)
const tableSelectionButtons=[['row','Строка'],['col','Столбец']].map(([axis,label])=>{
 const control=document.createElement('button')
 control.type='button'
 control.setAttribute('aria-label',label)
 control.onclick=()=>{
   if(tableSelection===axis){
     placeCaret(widgetCell)
     widget(selected,widgetCell)
   }else{
     getSelection().removeAllRanges()
     widget(selected,widgetCell,axis)
   }
 }
 control.className='table-select table-select--'+axis
 control.tabIndex=-1
 control.onmousedown=event=>event.preventDefault()
 control.append(document.createElement('span'))
 document.body.append(control)
 return control
})

function hideTableSelection(){
 tableSelectionHighlight.hidden=true
 for(const control of tableSelectionButtons)control.hidden=true
}
hideTableSelection()

function positionTableSelection(){
 hideTableSelection()
 if(mode!=='rich'||!widgetCell||!article.contains(widgetCell)||!textToolbar.hidden)return
 const table=selected.getBoundingClientRect()
 const cell=widgetCell.getBoundingClientRect()
 const bounds=scrollbox.getBoundingClientRect()
 const row=new DOMRect(table.left,cell.top,table.width,cell.height)
 const col=new DOMRect(cell.left,table.top,cell.width,table.height)
 const selection=tableSelection==='row'?row:tableSelection==='col'?col:null
 const [rowButton,colButton]=tableSelectionButtons
 const place=(control,x,y,active)=>{
   if(x<bounds.left||x>bounds.right||y<bounds.top||y>bounds.bottom)return
   control.style.left=x+'px'
   control.style.top=y+'px'
   control.setAttribute('aria-pressed',String(active))
   control.hidden=false
 }
 if(tableSelection==='row'||(!selection&&widgetCell.cellIndex===0)){
   rowButton.style.height=Math.max(16,cell.height)+'px'
   place(rowButton,row.left,row.top+row.height/2,tableSelection==='row')
 }
 if(tableSelection==='col'||(!selection&&widgetCell.parentElement.rowIndex===0)){
   place(colButton,col.left+col.width/2,col.top,tableSelection==='col')
 }
 if(!selection)return
 const left=Math.max(selection.left,bounds.left)
 const right=Math.min(selection.right,bounds.right)
 const top=Math.max(selection.top,bounds.top)
 const bottom=Math.min(selection.bottom,bounds.bottom)
 if(left<right&&top<bottom){
   Object.assign(tableSelectionHighlight.style,{
     left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'
   })
   tableSelectionHighlight.hidden=false
 }
 return selection
}

let hoveredTableCell=null
const tablePlusButtons=[
 ['Добавить столбец',(table,cell)=>insertTableColumn(table,cell,0)],
 ['Добавить столбец',(table,cell)=>insertTableColumn(table,cell,1)],
 ['Добавить строку',(table,cell)=>insertTableRow(table,cell.parentElement.rowIndex-1)],
 ['Добавить строку',(table,cell)=>insertTableRow(table,cell.parentElement.rowIndex)]
].map(([label,action])=>{
 const plus=document.createElement('button')
 plus.type='button'
 plus.setAttribute('aria-label',label)
 plus.innerHTML='<i aria-hidden="true">&#xe95d;</i>'
 plus.onclick=()=>{
   const cell=hoveredTableCell
   if(article.contains(cell))action(cell.closest('table'),cell)
 }
 document.body.append(plus)
 plus.className='table-plus'
 plus.tabIndex=-1
 plus.hidden=true
 plus.onmousedown=event=>event.preventDefault()
 return plus
})

function positionTablePlus(){
 const cell=hoveredTableCell
 const rect=mode==='rich'&&article.contains(cell)?cell.getBoundingClientRect():null
 const bounds=scrollbox.getBoundingClientRect()
 const topCell=cell?.parentElement?.rowIndex===0
 const leftCell=cell?.cellIndex===0
 tablePlusButtons.forEach((plus,i)=>{
   const eligible=[topCell&&!leftCell,topCell,leftCell&&!topCell,leftCell][i]
   const x=rect&&(i===1?rect.right:rect.left)-(i>=2?1:0)
   const y=rect&&(i===3?rect.bottom:rect.top)-(i<2?1:0)
   plus.hidden=!rect||!eligible||x<bounds.left||x>bounds.right||y<bounds.top||y>bounds.bottom
   if(!plus.hidden){
     plus.style.left=Math.round(x)+'px'
     plus.style.top=Math.round(y)+'px'
   }
 })
}

const STYLE_ICONS = {
  back: '<svg width="8" height="13" viewBox="0 0 8 13" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M6 0L7.5 1.25L2.5 6.5L7.5 11.75L6 13L0 6.50001L6 0Z" fill="#F47843"/></svg>',
  marker: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.2949 6.70508L11.7051 16.2959L11.0576 15.6484L9.11426 17.5928L8.80273 17.46L5.30273 15.96L4.62402 15.6689L7.85059 12.4414L6.99902 11.5898L16.5898 2L21.2949 6.70508ZM6.37598 15.3301L8.88574 16.4062L10.3506 14.9414L8.55762 13.1484L6.37598 15.3301ZM8.41406 11.5898L11.7051 14.8809L12.9395 13.6465L9.64844 10.3555L8.41406 11.5898ZM10.3555 9.64844L13.6465 12.9395L19.8809 6.70508L16.5898 3.41406L10.3555 9.64844Z" fill="currentColor"/><rect x="4" y="19" width="16" height="3" fill="none" stroke="black" stroke-opacity="0.15" stroke-width="0.4"/></svg>'
};
const tableTextFormats = [
  ['bold', 'strong', 'b,strong'],
  ['italic', 'em', 'i,em'],
  ['underline', 'u', 'u'],
  ['strikeThrough', 's', 's,del,strike']
];

function tableCellsHaveFormat(cells, selector) {
  let hasText = false;
  for (const cell of cells) {
    const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.data.trim()) continue;
      hasText = true;
      if (!node.parentElement.closest(selector)) return false;
    }
  }
  return hasText;
}

function showTableTextStyle(anchor, cells) {
  closePopup();
  if (!openPopup(anchor, 'table-style-popup')) return;
  const w = document.createElement('div');
  w.className = 'twin twin--style';
  w.setAttribute('role', 'dialog');
  w.setAttribute('aria-label', 'Стиль текста');
  const fmt = [['', 'Жирный', ' is-b'], ['', 'Курсив', ''], ['', 'Подчёркнутый', ' is-u'], ['', 'Зачёркнутый', '']];
  const STYLES = [['h1', 'Заголовок 1'], ['h2', 'Заголовок 2'], ['h3', 'Заголовок 3'], ['h4', 'Заголовок 4'], ['h5', 'Заголовок 5'], ['body', 'Основной текст'], ['own', 'Свой стиль']];
  // Параметры стилей (по меню «Меню с текстом»): шрифт, размер, B/I/U/S, цвет текста.
  const STYLE_PARAMS = {
    h1: { font: 'Inter', size: 32, bold: true }, h2: { font: 'Inter', size: 28, bold: true },
    h3: { font: 'Inter', size: 24, bold: true }, h4: { font: 'Inter', size: 20, bold: true },
    h5: { font: 'Inter', size: 18, bold: true }, body: { font: 'Inter', size: 16 }, own: { font: 'Inter', size: 14 }
  };
  w.innerHTML =
    '<div class="twin-style-main">' +
    '<div class="twin-head">' +
      '<button type="button" class="twin-btn twin-back" title="Назад" aria-label="Назад">' + STYLE_ICONS.back + '</button>' +
      '<div class="twin-title">Основной текст</div>' +
      '<div class="twin-cmds">' +
        '<button type="button" class="twin-btn twin-reset" title="Сбросить" aria-label="Сбросить" disabled><span class="twin-ico24" aria-hidden="true"></span></button>' +
        '<button type="button" class="twin-btn twin-done" title="Сохранить" aria-label="Сохранить"><span class="twin-ico16" aria-hidden="true"></span></button>' +
        '<button type="button" class="twin-btn twin-close" title="Закрыть" aria-label="Закрыть">' + '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.7917 16.875C17.9306 16.9861 18 17.1389 18 17.3333C18 17.5278 17.9306 17.6806 17.7917 17.7917C17.7361 17.875 17.6667 17.9306 17.5833 17.9583C17.5 17.9861 17.4167 18 17.3333 18C17.25 18 17.1667 17.9861 17.0833 17.9583C17 17.9306 16.9306 17.875 16.875 17.7917L12 12.9583L7.125 17.7917C7.06944 17.875 7 17.9306 6.91667 17.9583C6.83333 17.9861 6.75 18 6.66667 18C6.58333 18 6.5 17.9861 6.41667 17.9583C6.33333 17.9306 6.26389 17.875 6.20833 17.7917C6.06944 17.6806 6 17.5278 6 17.3333C6 17.1389 6.06944 16.9861 6.20833 16.875L11.0417 12L6.20833 7.125C6.06944 7.01389 6 6.86111 6 6.66667C6 6.47222 6.06944 6.31944 6.20833 6.20833C6.31944 6.06944 6.47222 6 6.66667 6C6.86111 6 7.01389 6.06944 7.125 6.20833L12 11.0417L16.875 6.20833C16.9861 6.06944 17.1389 6 17.3333 6C17.5278 6 17.6806 6.06944 17.7917 6.20833C17.9306 6.31944 18 6.47222 18 6.66667C18 6.86111 17.9306 7.01389 17.7917 7.125L12.9583 12L17.7917 16.875Z"/></svg>' + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="twin-body">' +
      '<div class="twin-panel twin-style-panel">' +
        '<div class="twin-style-row1">' +
          '<div class="twin-field twin-font">Inter<span class="twin-ico16 twin-hex-arrow" aria-hidden="true"></span></div>' +
          '<div class="twin-field twin-size">16</div>' +
        '</div>' +
        '<div class="twin-style-row2">' +
          '<div class="twin-fmt">' + fmt.map(function (f) {
            return '<button type="button" class="twin-btn twin-sq" title="' + f[1] + '" aria-label="' + f[1] + '" aria-pressed="false"><span class="twin-ico24' + f[2] + '" aria-hidden="true">' + f[0] + '</span></button>';
          }).join('') + '</div>' +
          '<div class="twin-vdiv" aria-hidden="true"></div>' +
          '<div class="twin-colors">' +
            '<button type="button" class="twin-btn twin-sq" title="Цвет текста" aria-label="Цвет текста"><span class="twin-textcolor"></span></button>' +
            '<button type="button" class="twin-btn twin-sq" title="Цвет выделения" aria-label="Цвет выделения">' + STYLE_ICONS.marker + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '</div>' +
    // Меню стилей текста: заменяет окно по кнопке «Назад». Выбранный стиль — «Основной текст».
    '<div class="twin-style-menu" role="menu" aria-label="Стили текста" hidden>' +
      STYLES.map(function (st) {
        return '<button type="button" class="twin-menu-item" role="menuitemradio" aria-checked="' + (st[0] === 'body') + '"><span class="twin-menu-' + st[0] + '">' + st[1] + '</span>' +
          '<span class="twin-menu-arrow" data-style="' + st[0] + '" title="Настроить стиль"><i><svg width="24" height="24" viewBox="0 0 24 24"><path d="M15 12L11 6H10L14 12L10 18H11L15 12Z" fill="currentColor"/></svg></i></span></button>';
      }).join('') +
    '</div>';
  w.addEventListener('mousedown', function (e) { e.preventDefault(); });
  w.querySelector('.twin-close').addEventListener('click', function () { closePopup(); });
  // «Назад» — окно заменяется меню стилей на том же месте (левый верхний угол не двигается).
  const mainPane = w.querySelector('.twin-style-main'), menuPane = w.querySelector('.twin-style-menu');
  function showMenu(on) {
    mainPane.hidden = on;
    menuPane.hidden = !on;
    w.classList.toggle('is-menu', on);
    positionPopup();
  }
  w.querySelector('.twin-back').addEventListener('click', function () { showMenu(true); });
  const menuItems = Array.from(menuPane.querySelectorAll('.twin-menu-item'));
  // Стрелка в плашке — открыть окно настройки текста для этого стиля вместо списка стилей.
  const titleEl = mainPane.querySelector('.twin-title'), fontEl = mainPane.querySelector('.twin-font'), sizeEl = mainPane.querySelector('.twin-size');
  function showStyleSettings(key) {
    const st = STYLES.filter(function (x) { return x[0] === key; })[0];
    const prm = STYLE_PARAMS[key];
    titleEl.textContent = st[1];
    fontEl.firstChild.nodeValue = prm.font;
    sizeEl.textContent = String(prm.size);
    FMT.forEach((command, i) => fmtBtns[i].setAttribute('aria-pressed', String(!!prm[command])));
    showMenu(false);
  }
  menuPane.querySelectorAll('.twin-menu-arrow').forEach(function (a) {
    a.addEventListener('click', function (e) { e.stopPropagation(); showStyleSettings(a.getAttribute('data-style')); });
  });
  menuItems.forEach(function (it) {
    it.addEventListener('click', function () {
      menuItems.forEach(function (x) { x.setAttribute('aria-checked', String(x === it)); });
    });
  });
  // B / I / U / S — переключатели. При открытии показывают фактический формат активного элемента.
  const FMT = tableTextFormats.map(([command]) => command);
  const fmtBtns = Array.from(w.querySelectorAll('.twin-fmt .twin-sq'));
  fmtBtns.forEach(function (b) {
    b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
  });
  function current() {
    const f = {};
    FMT.forEach(function (k, i) { f[k] = fmtBtns[i].getAttribute('aria-pressed') === 'true'; });
    return f;
  }
  if (!cells) restore();
  const initial = tableTextFormats.map(([command, , selector]) =>
    cells ? tableCellsHaveFormat(cells, selector) : document.queryCommandState(command));
  initial.forEach((active, i) => fmtBtns[i].setAttribute('aria-pressed', String(active)));
  w.querySelector('.twin-done').addEventListener('click', function () {
    const format = current();
    closePopup();
    if (cells) {
      tableTextFormats.forEach(([command, tag, selector], i) => {
        if (initial[i] === format[command]) return;
        for (const cell of cells) {
          if (!cell.textContent.trim()) continue;
          for (const element of cell.querySelectorAll(selector)) element.replaceWith(...element.childNodes);
          if (format[command]) {
            const wrapper = document.createElement(tag);
            wrapper.append(...cell.childNodes);
            cell.append(wrapper);
          }
        }
      });
      record();
      position();
      return;
    }
    restore();
    document.execCommand('styleWithCSS', false, false);
    for (const command of FMT) {
      if (document.queryCommandState(command) !== format[command]) document.execCommand(command);
    }
  });
  popup.append(w);
  positionPopup();
}
