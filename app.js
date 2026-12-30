const tools=$('#tools'), popup=$('#popup'), floating=$('#floating')
const textToolbar = $('#text-toolbar'), quickInsert = $('#quick-insert')
const widgetHandle = $('#widget-handle'), imageTools = $('#image-tools')
const cellPlaceholder = $('#cell-placeholder')
const name=new URLSearchParams(location.search).get('sample')==='release'?'Пример Markdown':'design_system'
const key='saby-demo:'+name
const previousDesignSample = samples.design_system.replace(
 '### 📊 Масштабируемость базовых компонентов',
 () => sampleInfoBlock + '\n\n### 📊 Масштабируемость базовых компонентов'
)
function readDocument(storageKey){
 const text=localStorage.getItem(storageKey)
 return name==='design_system' && text===previousDesignSample ? samples.design_system : text
}
let saved=readDocument(key)??samples[name], draft=saved, mode='view-rich', past=[],future=[],selected=null
const isEditing = (current = mode) => current === 'md' || current === 'rich'
const icons={'Маркированный список':'e6c7','Нумерованный список':'e6c8','Чек-лист':'e76f','Гиперссылка':'e6a7','Изображение':'e9a3','Таблица':'e958','Эмодзи':'e9a7','Блок кода':'ea88','Инфоблок':'e64b','Цитата':'quote','HTML':'e9a2','Разделитель':'divider','Инлайн-иконка':'e9a7'}
const toolbarIcons = {
  divider: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor"/></svg>',
  "quote": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 512 512\" aria-hidden=\"true\">\n<path transform=\"translate(0 480) scale(1 -1)\" d=\"M64 341Q64 359 76.5 371.5Q89 384 107 384H405Q423 384 435.5 371.5Q448 359 448 341V149Q448 131 435.5 118.5Q423 106 405 106H235L149 42V106H107Q89 106 76.5 118.5Q64 131 64 149ZM107 362Q98 362 91.5 356.0Q85 350 85 341V149Q85 140 91.5 134.0Q98 128 107 128H405Q414 128 420.5 134.0Q427 140 427 149V341Q427 350 420.5 356.0Q414 362 405 362ZM272 258Q272 275 283.5 286.5Q295 298 312 298Q329 298 340.5 286.5Q352 275 352 258V255Q352 217 326 193L299 165L312 218Q295 218 283.5 229.5Q272 241 272 258ZM200 298Q217 298 228.5 286.5Q240 275 240 258V255Q240 217 214 193L187 165L200 218Q183 218 171.5 229.5Q160 241 160 258Q160 275 171.5 286.5Q183 298 200 298Z\" fill=\"currentColor\"/>\n</svg>",
  "voice": "<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\">\n<rect x=\"11.5\" y=\"2\" width=\"1\" height=\"20\" rx=\"0.5\" fill=\"currentColor\"/>\n<rect x=\"7\" y=\"6\" width=\"1\" height=\"12\" rx=\"0.5\" fill=\"currentColor\"/>\n<rect x=\"2\" y=\"9\" width=\"1\" height=\"6\" rx=\"0.5\" fill=\"currentColor\"/>\n<rect x=\"16\" y=\"6\" width=\"1\" height=\"12\" rx=\"0.5\" fill=\"currentColor\"/>\n<rect x=\"21\" y=\"9\" width=\"1\" height=\"6\" rx=\"0.5\" fill=\"currentColor\"/>\n</svg>",
  "ai": "<img src=\"imgIcon.svg\" alt=\"\">"
}
const glyph=id=>toolbarIcons[id]??'<i aria-hidden="true">&#x'+id+';</i>'
function button(parent,label,icon,action,show=false){
 const b=document.createElement('button')
 b.title=label;b.ariaLabel=label
 if(icon)b.innerHTML=glyph(icon)
 if(show)b.append(label)
 if(action)b.onclick=action
 else{
   b.classList.add('is-placeholder')
   b.onclick=unavailableCommand
 }
 parent.append(b)
 return b
}
let timer
function notice(msg, side=false){
 const n=$('#notice')
 n.classList.toggle('notice-side',side)
 n.textContent=msg;n.hidden=false
 clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,2300)
}
function unavailableCommand(){
 notice('Эта команда недоступна в демке',true)
}
$('#outline-pin').onclick = () => notice('Закрепление оглавления недоступно в демке', true)
function download(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([draft],{type:'text/markdown;charset=utf-8'}))
 link.download=name+'.md';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function copy(){
 return copyLink(location.href)
}
async function copyLink(url){
 try{await navigator.clipboard.writeText(url);notice('Локальная ссылка скопирована')}
 catch{notice('Скопируйте адрес из строки браузера')}
}
let popupAnchor, popupLink
function closePopup(){
 popup.hidden = true
 popupAnchor?.setAttribute('aria-expanded', 'false')
 if(selected&&popupAnchor===selected&&selected.matches('.emoji')){
   selected.classList.remove('chosen')
   selected=null
 }
 popupAnchor = null
 popupLink = null
}
function positionLinkOpeningMenu(){
 const menu=popup.querySelector('.link-opening-menu:not([hidden])')
 if(!menu)return
 const trigger=popup.querySelector('.link-opening-trigger').getBoundingClientRect()
 const choice=menu.querySelector('[aria-pressed=true]')
 const left=trigger.left-31
 const top=trigger.top+trigger.height/2-choice.offsetTop-choice.offsetHeight/2
 menu.style.left=Math.max(8,Math.min(left,innerWidth-menu.offsetWidth-22))+'px'
 menu.style.top=Math.max(8,Math.min(top,innerHeight-menu.offsetHeight-8))+'px'
}
function positionPopup(){
 if (!popupAnchor || popup.hidden) return
 const anchor = popupAnchor.getBoundingClientRect()
 if (popup.classList.contains('file-menu')) {
   const close = popup.querySelector('.file-menu-close')
   const centerX = anchor.left + anchor.width / 2
   const top = anchor.top + anchor.height / 2 - close.offsetTop - close.offsetHeight / 2
   popup.style.setProperty('--file-menu-max-width', Math.max(0,centerX - 8) + 'px')
   popup.style.setProperty('--menu-height', Math.max(0,innerHeight - top) + 'px')
   popup.style.left = centerX - popup.offsetWidth + 'px'
   popup.style.top = top + 'px'
   return
 }
 const width = popup.offsetWidth
 if(popup.classList.contains('emoji-widget-picker')){
   const bounds=scrollbox.getBoundingClientRect()
   if(!article.contains(popupAnchor)||anchor.bottom<=bounds.top||anchor.top>=bounds.bottom){
     deselect()
     return
   }
   popup.style.left=Math.max(8,Math.min(anchor.left+8,innerWidth-width-8))+'px'
   popup.style.top=Math.max(8,Math.min(anchor.top+8,innerHeight-popup.offsetHeight-8))+'px'
   return
 }
 if(popup.classList.contains('html-editor')){
   const left=anchor.right+10+width<=innerWidth-8?anchor.right+10:anchor.left-width-10
   popup.style.left=Math.max(8,Math.min(left<8?anchor.left:left,innerWidth-width-8))+'px'
   popup.style.top=Math.max(8,Math.min(anchor.top,innerHeight-popup.offsetHeight-8))+'px'
   return
 }
 if(popupLink){
   const link=popupLink.getBoundingClientRect()
   const bounds=scrollbox.getBoundingClientRect()
   if(!article.contains(popupLink)||link.bottom<=bounds.top||link.top>=bounds.bottom||floating.contains(popupAnchor)&&floating.hidden){
     closePopup()
     return
   }
   const right=Math.min(bounds.right,innerWidth)
   const height=popup.offsetHeight
   const before=link.left-width-10
   const after=link.right+10
   let left=before
   let top=link.top+height<=bounds.bottom-8?link.top:link.bottom-height
   if(before<8){
     left=after
     if(after+width>right-8){
       left=link.left
       top=link.bottom+8
       if(top+height>bounds.bottom-8){
         const above=floating.contains(popupAnchor)?floating.getBoundingClientRect().top:link.top
         top=above-height-8
       }
     }
   }
   popup.style.left=Math.max(8,Math.min(left,right-width-8))+'px'
   popup.style.top=Math.max(bounds.top+8,Math.min(top,bounds.bottom-height-8))+'px'
   positionLinkOpeningMenu()
   return
 }
 if (popup.matches('.table-menu,.table-style-popup')) {
   if(floating.hidden||!popupAnchor.isConnected){
     closePopup()
     return
   }
   const toolbar=floating.getBoundingClientRect()
   popup.style.left=Math.max(8,Math.min(anchor.left,innerWidth-width-18))+'px'
   const bottom=toolbar.bottom+4
   popup.style.top=Math.max(8,bottom+popup.offsetHeight<=innerHeight-8?bottom:toolbar.top-popup.offsetHeight-4)+'px'
   positionToolbarSubmenu()
   return
 }
 if (popup.classList.contains('widget-menu')) {
   if (!popupAnchor.getClientRects().length) {
     closePopup()
     return
   }
   const bounds = scrollbox.getBoundingClientRect()
   popup.style.setProperty('--widget-menu-max-height', Math.max(0, bounds.height - 16) + 'px')
   const height = popup.offsetHeight
   if (popup.classList.contains('image-menu')) {
     const toolbar = floating.getBoundingClientRect()
     const left = anchor.left + anchor.width / 2 - 32
     const top = toolbar.bottom + 4
     popup.style.left = Math.max(8, Math.min(left, innerWidth - width - 18)) + 'px'
     popup.style.top = Math.max(bounds.top + 8, Math.min(top, bounds.bottom - height - 8)) + 'px'
     return
   }
   const beside = anchor.left - width - 10
   const fitsBeside = beside >= 8
   const left = fitsBeside ? beside : Math.min(anchor.left, innerWidth - width - 8)
   let top = anchor.bottom + 2
   if (fitsBeside) top = anchor.top + (anchor.height - height) / 2
   else if (top + height > bounds.bottom - 8) top = anchor.top - height - 4
   popup.style.left = Math.max(8, left) + 'px'
   popup.style.top = Math.max(bounds.top + 8, Math.min(top, bounds.bottom - height - 8)) + 'px'
   return
 }
 const toolbarMenu = popup.classList.contains('toolbar-menu')
 const styleMenu = popup.classList.contains('style-menu')
 const selectionStyleMenu = popup.classList.contains('selection-style-menu')
 let left = anchor.left
 if (toolbarMenu) {
   const icon = popup.querySelector('.file-menu-list .ui-menu__item > i').getBoundingClientRect()
   const iconCenterOffset = icon.left + icon.width / 2 - popup.getBoundingClientRect().left
   left = anchor.left + anchor.width / 2 - iconCenterOffset
 } else if (styleMenu) {
   // Align the style labels with the field label, including the menu and row insets.
   left = anchor.left - (selectionStyleMenu ? 16 : 19)
 } else if (popup.classList.contains('link-editor')) {
   left = anchor.left + anchor.width / 2 - 16
 }
 const rightInset = toolbarMenu ? 28 : 8
 popup.style.left = Math.max(8, Math.min(left, innerWidth - width - rightInset)) + 'px'

 const offset=popup.classList.contains('link-editor')?-2:styleMenu&&!selectionStyleMenu?-1:2
 let top = anchor.bottom + offset
 if(popup.classList.contains('widget-editor')&&top+popup.offsetHeight>innerHeight-8){
   top = Math.max(8,anchor.top-popup.offsetHeight-4)
 }
 popup.style.setProperty('--menu-height', Math.max(0, innerHeight - top - 8) + 'px')
 popup.style.top = top + 'px'
 positionToolbarSubmenu()
 positionLinkOpeningMenu()

}
function openPopup(anchor, variant){
 if (popupAnchor === anchor) {
   closePopup()
   return false
 }
 closePopup()
 popupAnchor = anchor
 anchor.setAttribute('aria-expanded', 'true')
 popup.className = 'ui-menu ' + variant
 popup.replaceChildren()
 popup.hidden = false
 return true
}
function menu(anchor){
 if (!openPopup(anchor, 'file-menu')) return
 const dismiss = button(popup, 'Закрыть меню', null, () => {
   closePopup()
   anchor.focus({preventScroll:true})
 })
 dismiss.className = 'close-button close-button--external ui-menu__external-close file-menu-close'
 const list = document.createElement('div')
 list.className = 'file-menu-list'
 list.setAttribute('role','region')
 list.setAttribute('aria-label','Действия с файлом')
 popup.append(list)
 const items = document.createElement('div')
 items.className = 'file-menu-items'
 list.append(items)
 const edit = isEditing()
 const run = action => () => {
   closePopup()
   anchor.focus({preventScroll:true})
   action()
 }
 let group = items
 const add = (label, icon, action=unavailableCommand) => toolbarMenuItem(group,label,icon,run(action))
 const withSubmenu = (label, icon) => {
   const item = add(label,icon)
   item.classList.add('file-menu-chevron')
   return item
 }
 const separator = () => {
   const line = document.createElement('hr')
   line.className = 'file-menu-separator'
   group.append(line)
 }
 withSubmenu('Ссылка/Поделиться','e6a7')
 if(!edit)add('Редактировать','e660',startEditing)
 const downloadItem = withSubmenu('Скачать','e628')
 const size = new TextEncoder().encode(draft).length
 const sizeLabel = document.createElement('span')
 sizeLabel.className = 'file-menu-meta'
 sizeLabel.textContent = size<1024 ? size+' Б' : Math.round(size/1024)+' КБ'
 downloadItem.append(sizeLabel)
 withSubmenu('Конвертировать','e62c')
 add('Переименовать','e698')
 separator()
 add('В Избранное','e607')
 add('Вырезать','e969')
 add('Копировать','e669')
 if(edit){
   add('Сохранить черновиком','ea0f',saveDraft)
 }else{
   add('Удалить','e65c').classList.add('file-menu-danger')
   add('Снять с публикации','e62f')
 }
 const history = showRevision => {
   add('Доступ','e654',()=>notice('Файл доступен только на этом устройстве'))
   if(!showRevision)return
   const changes = document.createElement('div')
   changes.className = 'file-menu-changes'
   const revision = toolbarMenuItem(changes,'Изменения',null,run(versions))
   const avatar = document.createElement('img')
   avatar.src = 'imgUserImage.png'
   avatar.alt = ''
   revision.prepend(avatar)
   const date = document.createElement('span')
   date.className = 'file-menu-meta'
   date.textContent = revisionDate()
   revision.append(date)
   button(changes,'Сравнить','ea3d',run(unavailableCommand))
   group.append(changes)
 }
 const extra = document.createElement('div')
 extra.className = 'file-menu-extra'
 extra.hidden = true
 group = extra
 add('Распечатать','e633')
 withSubmenu('Подписание','e68a')
 add('Зашифровать','e647')
 items.append(extra)
 group = items
 const extraSeparator = document.createElement('hr')
 extraSeparator.className = 'file-menu-separator'
 extraSeparator.hidden = !edit
 items.append(extraSeparator)
 const discuss = add('Обсудить','e65d')
 discuss.hidden = true
 const historyGroup = document.createElement('div')
 historyGroup.className = 'file-menu-extra'
 historyGroup.hidden = !edit
 group = historyGroup
 history(!edit || localStorage.getItem(key+':date')!==null)
 items.append(historyGroup)
 const footer = document.createElement('div')
 footer.className = 'file-menu-footer'
 const disclosure = button(footer,'Ещё',null,()=>{
   extra.hidden = !extra.hidden
   discuss.hidden = extra.hidden
   extraSeparator.hidden = !edit && extra.hidden
   historyGroup.hidden = !edit && extra.hidden
   disclosure.setAttribute('aria-expanded',String(!extra.hidden))
   disclosure.ariaLabel = disclosure.title = extra.hidden?'Ещё':'Свернуть'
   positionPopup()
 })
 disclosure.className = 'file-menu-disclosure'
 disclosure.setAttribute('aria-expanded','false')
 const locationLabel = document.createElement('div')
 locationLabel.className = 'file-menu-location'
 locationLabel.textContent = 'ФАЙЛ НАХОДИТСЯ В МОЕМ ДИСКЕ'
 const folder = document.createElement('a')
 folder.className = 'file-menu-folder'
 folder.href = 'https://online.saby.ru/shared/disk/8eacde2a-7c54-4bc1-9127-30924c921353'
 folder.target = '_blank'
 folder.rel = 'noopener noreferrer'
 folder.innerHTML = '<img src="file-menu-folder.png" alt=""><span><strong>Статьи для базы знаний</strong><small></small></span>'
 folder.querySelector('small').textContent = folder.href
 folder.onclick = closePopup
 footer.append(locationLabel,folder)
 list.append(footer)
 positionPopup()
 list.querySelector('button').focus({preventScroll:true})
}
function revisionDate(){
 const savedDate = localStorage.getItem(key+':date')?.split(',')[0]||'15 окт'
 const [day, month, year] = savedDate.split('.').map(Number)
 return year
   ? new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'})
     .format(new Date(Date.UTC(year,month-1,day))).replace(/\.$/,'')
   : savedDate
}
function startEditing(){
 draft=readDocument(key+':draft')??saved
 display(mode==='view-rich'?'rich':'md')
 return false
}
function saveDraft(){
 localStorage.setItem(key+':draft',draft)
 draft=saved
 display(mode==='rich'?'view-rich':'view')
}
function versions(){notice(localStorage.getItem(key+':date')||'Исходная версия документа')}
function save(){
 if(saved!==draft){
   localStorage.setItem(key,draft)
   localStorage.setItem(key+':date',new Date().toLocaleString('ru-RU'))
   saved=draft
 }
 localStorage.removeItem(key+':draft')
 display(mode==='rich'?'view-rich':'view');return false
}
const header=BuilderHeader.mount($('header'),{
 title:name,icon:'ECA7',devices:false,history:{undo:false,redo:false},zoomMin:50,zoomMax:200,
 onZoom:z=>{page.style.zoom=z/100;fit();measureMarkdownOutline();highlight()},onRevision:versions,
 onEdit:startEditing,onSave:save,
 onUndo:()=>step(past,future),onRedo:()=>step(future,past),
 onClose:()=>isEditing()?save():location.assign('index.html')
})
function sync(){
 $('[data-bhd-cmd="undo"]')?.toggleAttribute('disabled',!past.length)
 $('[data-bhd-cmd="redo"]')?.toggleAttribute('disabled',!future.length)
}
function change(text){
 if(text===draft)return
 past.push(draft);if(past.length>200)past.shift()
 draft=text;future=[];sync()
}
function record(){
 change(mode==='rich'?richText():source.value)
 if(mode==='rich')outline()
 else {
   fit()
   outlineTarget = null
   renderRich(source.value, false, source)
 }
}
function step(from,to){
 if(!from.length)return
 const pos=scrollbox.scrollTop
 const caret=titleFocused?article.querySelector('.document-title')?.selectionStart:null
 to.push(draft);draft=from.pop()
 paint();sync();scrollbox.scrollTop=pos
 const title=article.querySelector('.document-title')
 if(caret!=null&&title&&!article.hidden){
   title.focus({preventScroll:true})
   title.setSelectionRange(caret,caret)
 }
}
function paint(){
 setTitleFocus(false)
 range=null
 unquotedLine=null
 deselect()
 textToolbar.hidden=true
 quickInsert.hidden=true
 hoveredWidget=null
 hoveredTableCell=null
 positionTablePlus()
 handleWidget=null
 widgetHandle.hidden=true
 imageTools.hidden=true
 cellPlaceholder.hidden=true
 if(popup.classList.contains('widget-menu'))closePopup()
 const rich=mode==='rich'
 const preview=mode==='view-rich'
 article.hidden=!rich&&!preview
 article.contentEditable=String(rich)
 if(rich)article.setAttribute('role','textbox')
 else article.removeAttribute('role')
 article.setAttribute('aria-label',preview?'Предпросмотр':'БТР')
 source.hidden=mode!=='md'
 markdownPreview.hidden=mode!=='view'
 if(rich){renderRich(draft);updateEditingTools()}
 else if(preview)renderRich(draft,false)
 else{
   if(mode==='view')markdownPreview.textContent=draft
   else{
     source.value=draft
     fit()
     source.focus({preventScroll:true})
   }
   const view = mode === 'view' ? markdownPreview : source
   renderRich(view === source ? source.value : draft, false, view)
 }
}
function display(next){
 const position = scrollbox.scrollTop
 const previousMarkdown = mode === 'md' || mode === 'view'
 const nextMarkdown = next === 'md' || next === 'view'
 const section = position && previousMarkdown !== nextMarkdown
   ? outlineItems.find(({row}) => row.classList.contains('current'))
   : null
 const headingIndex = section?.headingIndex
 range=null;tools.querySelectorAll('.active').forEach(b=>b.classList.remove('active'))
 const edit=isEditing(next),rich=next==='rich'
 mode=next
 if(!edit){past=[];future=[]}
 closePopup()
 document.body.classList.toggle('edit',edit)
 header.update({mode:edit?'edit':'read',revision:{image:'imgUserImage.png',date:revisionDate(),editing:true}})
 document.body.classList.toggle('rich-mode', rich)
 document.body.classList.toggle('preview-mode', next==='view-rich')
 const center=$('.bhd__center')
 $('.bhd__zoom').before(center)
 center.innerHTML='<div class="tumbler tumbler--size-m" role="radiogroup" aria-label="Представление документа"></div>'
 const views=edit
   ? [['rich','БТР','e764'],['md','Markdown','ea88']]
   : [['view-rich','Предпросмотр','e764'],['view','Markdown','ea88']]
 for(const [id,title,icon] of views){
   const b=button(center.firstChild,title,icon,()=>{
     if(mode===id)return
     display(id)
     if(!edit)$('.bhd__center [aria-checked="true"]').focus({preventScroll:true})
   })
   b.className='tumbler__item';b.setAttribute('aria-checked',mode===id);b.setAttribute('role','radio')
   b.firstChild.className='tumbler__icon'
 }
 const side=$('aside');side.replaceChildren()
 button(side,'Копировать ссылку','e6a7',copy)
 button(side,'Скачать','e628',download)
 button(side,'Доступ','e654',()=>notice('Файл доступен только на этом устройстве'))
 button(side,'Изменения','e9c3',versions)
 const more = button(side,'Открыть меню','e9d9',e=>menu(e.currentTarget))
 more.setAttribute('aria-expanded','false')
 more.setAttribute('aria-controls',popup.id)
 button(side,'Помощь',null,()=>notice(edit?'Глаз — БТР, скобки — Markdown. Выделите текст, чтобы открыть форматирование.':'Нажмите «Изменить», чтобы открыть БТР'))
 side.lastChild.innerHTML='<img alt="" src="imgContainer.svg">';side.lastChild.className='help'
 tools.hidden=!rich
 outlineTarget = null
 paint();sync()
 const target = outlineItems.find(item => item.headingIndex === headingIndex)
 if (target) jumpToHeading(target)
 else scrollbox.scrollTop = position
 highlight()
}
let range
let widgetCell
let unquotedLine
let editingList=false
let titleFocused=false

function setTitleFocus(active){
 if(titleFocused===active)return
 titleFocused=active
 for(const control of tools.querySelectorAll('button'))control.disabled=active
 if(active){
   range=null
   deselect()
   closePopup()
 }
 updateEditingTools()
}
article.addEventListener('focusin',event=>setTitleFocus(event.target.matches('.document-title')))

function editorElement(node){
 return node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement
}
function cursorElement(){
 return editorElement(range?.startContainer)
}
function selectRange(next){
 const selection = getSelection()
 selection.removeAllRanges()
 selection.addRange(next)
 range = next.cloneRange()
}
function placeCaret(node, atEnd=false){
 article.focus({preventScroll:true})
 const next = document.createRange()
 next.selectNodeContents(node)
 next.collapse(!atEnd)
 selectRange(next)
}
function restore(){
 article.focus({preventScroll:true})
 setTitleFocus(false)
 if(range && article.contains(range.startContainer) && article.contains(range.endContainer)){
   selectRange(range)
 }else{
   let last = article.lastElementChild
   if(!last?.matches('p,div:not(.raw),h1,h2,h3,h4,h5') || last.querySelector('img:only-child')){
     last = blankParagraph()
     article.append(last)
   }
   placeCaret(last,true)
 }
 return range
}
function deselect(){
 if(floating.contains(popupAnchor)||popupAnchor===selected)closePopup()
 if(selected){
   selected.classList.remove('chosen')
   if(!selected.className)selected.removeAttribute('class')
 }
 selected=null
 widgetCell=null
 tableSelection=null
 hideTableSelection()
 floating.hidden=true
 imageTools.hidden=true
 cellPlaceholder.hidden=true
}
function positionToolbar(bar, rect){
 const box = scrollbox.getBoundingClientRect()
 bar.hidden = rect.bottom <= box.top || rect.top >= box.bottom || rect.left >= box.right
 if(bar.hidden)return
 const gap = bar === textToolbar || tableSelection ? 10 : 9
 const x = bar === textToolbar ? rect.left - bar.offsetWidth / 2 : rect.left
 const above = rect.top-bar.offsetHeight-gap
 const below = Math.min(rect.bottom+gap,box.bottom-bar.offsetHeight-4)
 bar.style.left=Math.max(box.left+4,Math.min(x,box.right-bar.offsetWidth-4))+'px'
 bar.style.top=Math.max(box.top+4,above>=box.top+4?above:below)+'px'
}
function position(){
 updateEditingTools()
 const tableSelectionRect=positionTableSelection()
 if(selected&&article.contains(selected)&&!selected.matches('.emoji')&&textToolbar.hidden){
   positionToolbar(floating,tableSelectionRect||selected.getBoundingClientRect())
 }else floating.hidden=true
 positionWidgetHover()
 positionCellPlaceholder()
 positionTablePlus()
}
function floatingButton(bar,label,icon,action,caption=false){
 const control=button(bar,label,icon,action,caption)
 control.className='tb__btn'
 if(icon)control.firstChild.className='tb__icon'
 return control
}
let hoveredWidget=null, handleWidget=null
const imageActions=[
 ['Загрузить','Заменить изображение','e671'],
 ['Редактировать','Редактировать изображение','e660'],
 ['Открыть на весь экран','Открыть на полный экран','e95f']
]
function positionWidgetHover(){
 const cursorQuote=range?.collapsed&&cursorElement()?.closest('blockquote:not(.info)')
 if(popupAnchor!==widgetHandle)handleWidget=hoveredWidget||cursorQuote||null
 const bounds=scrollbox.getBoundingClientRect()
 const right=bounds.right
 const visibleRect=element=>{
   if(mode!=='rich'||!textToolbar.hidden||!article.contains(element))return null
   const rect=element.getBoundingClientRect()
   return rect.top>=bounds.top&&rect.top<bounds.bottom&&rect.left<right?rect:null
 }
 const rect=visibleRect(handleWidget)
 widgetHandle.hidden=!rect||(handleWidget===selected&&selected.matches('img'))
 if(!widgetHandle.hidden){
   widgetHandle.style.left=Math.max(bounds.left,rect.left-widgetHandle.offsetWidth)+'px'
   widgetHandle.style.top=rect.top+'px'
 }
 const image=selected?.matches('img')&&visibleRect(selected)
 imageTools.hidden=!image
 if(!imageTools.hidden){
   const edge=Math.min(image.right,right)
   if(edge-image.left<imageTools.offsetWidth+6){
     imageTools.hidden=true
     return
   }
   imageTools.style.left=edge-imageTools.offsetWidth-6+'px'
   imageTools.style.top=image.top+6+'px'
 }
}
function positionCellPlaceholder(){
 cellPlaceholder.hidden=floating.hidden||!!tableSelection||!widgetCell||!isEmptyBlock(widgetCell)
 if(cellPlaceholder.hidden)return
 const rect=widgetCell.getBoundingClientRect()
 const bounds=scrollbox.getBoundingClientRect()
 cellPlaceholder.hidden=rect.top<bounds.top||rect.bottom>bounds.bottom
 cellPlaceholder.style.left=rect.left+8+'px'
 cellPlaceholder.style.top=(rect.top+rect.bottom)/2+'px'
 cellPlaceholder.style.maxWidth=Math.max(0,rect.width-16)+'px'
}
document.addEventListener('pointerover',event=>{
 if(event.target.closest('.table-plus,.table-select'))return
 if(!event.target.matches('article table')){
   const cell=event.target.closest('article :is(td,th)')
   if(cell!==hoveredTableCell){
     hoveredTableCell=cell
     positionTablePlus()
   }
 }
 if(event.target.closest('#widget-handle,#image-tools')||popupAnchor===widgetHandle)return
 const widget=event.target.closest('article :is(img,blockquote:not(.info))')
 if(widget===hoveredWidget)return
 hoveredWidget=widget
 positionWidgetHover()
})
widgetHandle.onclick=()=>showWidgetMenu(widgetHandle,handleWidget)
function showWidgetMenu(anchor,element,fromImageToolbar=false){
 if(!article.contains(element)||!openPopup(anchor,'widget-menu'))return
 const list=fromImageToolbar?document.createElement('div'):popup
 if(fromImageToolbar){
   popup.classList.add('image-menu')
   list.className='image-menu-list'
   popup.append(list)
   const dismiss=button(popup,'Закрыть меню',null,()=>{
     closePopup()
     anchor.focus({preventScroll:true})
   })
   dismiss.className='close-button close-button--external ui-menu__external-close'
 }
 const imageItems=fromImageToolbar?imageActions.map(([label,,icon])=>[label,icon]):[]
 for(const [label,icon] of [
   ...imageItems,
   ['Вырезать','e969'],['Скопировать','e6fd'],['Вставить','e9a1'],['Дублировать','e669']
 ]){
   const item=toolbarMenuItem(list,label,icon,()=>{})
   item.setAttribute('aria-disabled','true')
   item.tabIndex=-1
 }
 toolbarMenuItem(list,'Удалить','eb72',()=>deleteWidget(element)).classList.add('delete-widget')
 positionPopup()
}
function widgetPreview(bar,label,icon,caption=false){
 const control=floatingButton(bar,label,icon,()=>{},caption)
 control.setAttribute('aria-disabled','true')
 control.tabIndex=-1
 return control
}
function widgetDeleteButton(bar,action,label='Удалить'){
 const control=floatingButton(bar,label,'eb72',action)
 control.classList.add('tb__btn--delete')
}
for(const [,label,icon] of imageActions)widgetPreview(imageTools,label,icon)
widgetDeleteButton(imageTools,()=>deleteWidget(selected),'Удалить изображение')
function deleteWidget(element){
 if(!element||!article.contains(element))return
 const parent=element.parentElement
 const next=document.createRange()
 next.setStartBefore(element)
 next.collapse(true)
 deselect()
 if(hoveredWidget===element)hoveredWidget=null
 if(element.contains(hoveredTableCell))hoveredTableCell=null
 closePopup()
 element.remove()
 if(parent.matches('p')&&isEmptyBlock(parent)){
   parent.replaceChildren(document.createElement('br'))
   placeCaret(parent)
 }else{
   article.focus({preventScroll:true})
   selectRange(next)
 }
 if(!article.childNodes.length){
   article.append(blankParagraph())
   placeCaret(article.firstChild)
 }
 record()
 position()
}
function widget(element, cell=null, selection=null){
 if(selected===element&&widgetCell===cell&&tableSelection===selection)return
 deselect()
 selected=element
 widgetCell=cell
 tableSelection=selection
 element.classList.add('chosen')
 if(element.matches('.emoji')){
   position()
   return
 }
 floating.replaceChildren()
 floating.classList.toggle('image-widget-toolbar',element.matches('img'))
 floating.classList.toggle('table-widget-toolbar',element.matches('table'))
 const isLink=element.matches('a')
 floating.classList.toggle('link-widget-toolbar',isLink)
 floating.setAttribute('aria-label',selection==='row'?'Строки':selection==='col'?'Столбцы':isLink?'Гиперссылка':element.matches('table')?'Ячейка':'Виджет')
 if(element.matches('table')){
   tableToolbar(element,cell||element.rows[0].cells[0],selection)
   position()
   return
 }
 const preview=(title,icon,caption=false)=>widgetPreview(floating,title,icon,caption)
 if(isLink){
   preview('Скопировать ссылку','e6a7')
   preview('Перейти по ссылке','e63c')
   const separator=document.createElement('span')
   separator.className='tb__sep'
   separator.setAttribute('aria-hidden','true')
   floating.append(separator)
   preview('Снять ссылку','e6d0')
   const settings=floatingButton(floating,'Настройки','e75d',event=>showAssetEditor(event.currentTarget,'a',element))
   settings.setAttribute('aria-controls',popup.id)
   settings.setAttribute('aria-expanded','false')
   widgetDeleteButton(floating,()=>deleteWidget(element))
   position()
   return
 }
 const isHtml=element.matches('.html-widget')
 const isDivider=element.matches('.divider-widget')
 if(isDivider)floating.setAttribute('aria-label','Разделитель')
 if(isHtml){
   floatingButton(floating,'Настройки','e75d',()=>showHtmlEditor(element))
 }
 if(element.matches('img')){
   const handle=floatingButton(floating,'Меню виджета','eba3',event=>showWidgetMenu(event.currentTarget,element))
   handle.classList.add('widget-handle')
   handle.setAttribute('aria-controls',popup.id)
   handle.setAttribute('aria-expanded','false')
   for(const [label,,icon] of imageActions)preview(label,icon)
 }else if(element.matches('pre')){
   const language=element.querySelector('code')?.className.match(/language-(\S+)/)?.[1]
   preview(language||'Язык','ea88',true)
   const lines=preview('Номера строк','e6c8')
   lines.setAttribute('aria-pressed',String(element.hasAttribute('data-line-numbers')))
   preview('Скопировать код','e6a7')
 }
 widgetDeleteButton(floating,()=>deleteWidget(element))
 if(isHtml||isDivider){
   const more=floatingButton(floating,'Ещё','eab4',()=>{})
   more.dataset.staticWidgetMore=''
 }else if(element.matches('img')){
   const more=floatingButton(floating,'Открыть меню','eab4',event=>showWidgetMenu(event.currentTarget,element,true))
   more.setAttribute('aria-controls',popup.id)
   more.setAttribute('aria-expanded','false')
 }
 position()
}
article.onclick=e=>{
 if(mode!=='rich')return
 const link=e.target.closest('a')
 if(link){
   e.preventDefault()
   if(getSelection().isCollapsed&&link.hasAttribute('href'))widget(link)
   return
 }
 const atomic=e.target.closest(focusableBlockWidgets)
 if(atomic){
   focusBlockWidget(atomic)
   return
 }
 const element=e.target.closest('img,table,pre,hr,.emoji')
 if(element&&getSelection().isCollapsed){
   widget(element,e.target.closest('td,th'))
   if(element.matches('.emoji'))showEmojiWidgetPicker(element)
 }
}
article.addEventListener('mousedown',e=>{
 if(mode==='rich'&&e.target.closest(focusableBlockWidgets))e.preventDefault()
})
for(const bar of [tools,floating,textToolbar,quickInsert,imageTools,widgetHandle]){
 bar.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}
}
document.addEventListener('pointerdown',e=>{
 if(e.target.closest('[data-static-widget-more]'))return
 if(!popup.hidden&&!e.target.closest('.link-opening-menu,.link-opening-trigger')){
   const trigger=popup.querySelector('.link-opening-trigger[aria-expanded=true]')
   if(trigger)trigger.click()
 }
 if(!e.target.closest('#floating,#popup,#tools,#text-toolbar,#quick-insert,#widget-handle,#image-tools,.table-plus,.table-select')&&
    !(popupAnchor===selected&&selected?.contains(e.target))){
   deselect()
   if(!article.contains(e.target)){
     textToolbar.hidden=true
     quickInsert.hidden=true
   }
 }
 if(!popupAnchor?.contains(e.target)&&!popup.contains(e.target))closePopup()
})
popup.onmousedown=e=>{if(popup.matches('.table-menu,.table-style-popup'))e.preventDefault()}
popup.onclick=e=>{
 const item=e.target.closest('button:not(.submenu-trigger,[aria-disabled=true])')
 if(item&&popup.contains(item)&&!popup.matches('.widget-editor,.file-menu,.table-style-popup'))closePopup()
}
scrollbox.onscroll=()=>{highlight();position();positionPopup()}
tools.addEventListener('scroll',positionPopup)
window.onresize=()=>{position();positionPopup()}
article.onbeforeinput=event=>{
 if(mode!=='rich'||event.isComposing||!/^delete.*Backward$/.test(event.inputType))return
 const selection=getSelection()
 if(!selection.isCollapsed||!selection.rangeCount)return
 const caret=selection.getRangeAt(0)
 const element=editorElement(caret.startContainer)
 const quote=element?.closest('blockquote:not(.info)')
 if(quote&&isEmptyBlock(quote)&&!quote.querySelector('blockquote')){
   event.preventDefault()
   unquotedLine=blankParagraph()
   quote.replaceWith(unquotedLine)
   placeCaret(unquotedLine)
   syncSelection()
   record()
   return
 }
 if(unquotedLine&&element?.closest('p')===unquotedLine&&isEmptyBlock(unquotedLine)){
   event.preventDefault()
   let next=unquotedLine.nextElementSibling
   if(!next?.matches(styledBlocks)||next.querySelector('img:only-child')){
     next=blankParagraph()
     unquotedLine.after(next)
   }
   unquotedLine=null
   placeCaret(next)
   syncSelection()
   next.scrollIntoView({block:'nearest'})
   return
 }
 const [target]=event.getTargetRanges()
 const title=article.querySelector(':scope > .document-title')
 if(!title||!target)return
 const deletion=document.createRange()
 deletion.setStart(target.startContainer,target.startOffset)
 deletion.setEnd(target.endContainer,target.endOffset)
 if(deletion.intersectsNode(title))event.preventDefault()
}
article.oninput=()=>{
 if(mode!=='rich'||editingList)return
 if(tableSelection)deselect()
 if(unquotedLine&&!isEmptyBlock(unquotedLine))unquotedLine=null
 for(const element of article.querySelectorAll('pre[data-line-numbers]'))updateLineNumbers(element)
 record()
 syncSelection()
}
source.oninput=()=>{if(mode==='md')record()}

const textStyles=new Map([['p','Текст основной'],...[1,2,3,4,5].map(level=>['h'+level,'Заголовок '+level])])
const styledBlocks=[...textStyles.keys()].join(',')
let currentStyle='p'
function showStyles(anchor){
 if(!openPopup(anchor,anchor===selectionStyles?'style-menu selection-style-menu':'style-menu'))return
 addStyleChoices(popup)
 positionPopup()
}
const styles=button(tools,'Стиль текста',null,()=>showStyles(styles))
const selectionStyles=floatingButton(textToolbar,'Стиль выделенного текста',null,()=>showStyles(selectionStyles))
function addStyleChoices(panel){
 const compact=panel.classList.contains('selection-style-menu')
 for(const [value,label] of [...textStyles].sort(([first],[second])=>first.localeCompare(second))){
   const icon=compact ? (value==='p'?'eac9':(0xebd2+Number(value[1])).toString(16)) : null
   const item=button(panel,label,icon,()=>applyTextStyle(value),true)
   item.className='ui-menu__item style-choice '+value
   if(value===currentStyle)item.setAttribute('aria-current','true')
 }
}
function applyTextStyle(value){
 restore()
 if(!canFormat(range)||cursorElement()?.closest('td,th'))return
 if(range.collapsed&&selected?.matches('.emoji')){
   const caret=document.createRange()
   caret.setStartAfter(selected)
   caret.collapse(true)
   selectRange(caret)
   deselect()
 }
 const first=cursorElement()?.closest(styledBlocks)
 const last=editorElement(range.endContainer)?.closest(styledBlocks)
 const siblings=first&&first.parentElement===last?.parentElement?[...first.parentElement.children]:[]
 const blocks=siblings.slice(siblings.indexOf(first),siblings.indexOf(last)+1)
 if(blocks.length&&blocks.every(block=>block.matches(styledBlocks))){
   const {startContainer,startOffset,endContainer,endOffset}=range
   if(first!==last){
     const leading=document.createRange()
     leading.selectNodeContents(last)
     leading.setEnd(endContainer,endOffset)
     if(!leading.toString()&&!leading.cloneContents().querySelector(atomicWidgets+',br'))blocks.pop()
   }
   // Change the block tags without letting the browser split or merge their contents.
   const replacements=new Map()
   for(const block of blocks){
     if(block.localName===value)continue
     const replacement=document.createElement(value)
     replacement.append(...block.childNodes)
     block.replaceWith(replacement)
     replacements.set(block,replacement)
   }
   if(!replacements.size)return
   const selection=document.createRange()
   selection.setStart(replacements.get(startContainer)??startContainer,startOffset)
   selection.setEnd(replacements.get(endContainer)??endContainer,endOffset)
   selectRange(selection)
 }else{
   document.execCommand('formatBlock',false,value)
 }
 syncSelection()
 record()
}
styles.className='style-trigger'
selectionStyles.classList.add('style-trigger')
for(const trigger of [styles,selectionStyles])trigger.setAttribute('aria-expanded','false')
function updateStyle(value){
 currentStyle=value
 styles.textContent=textStyles.get(value)
 selectionStyles.textContent=styles.textContent
}
function canFormat(selection){
 if(!selection)return true
 const protectedRegion='.raw,pre,.document-title'
 return !editorElement(selection.startContainer)?.closest(protectedRegion) &&
   !editorElement(selection.endContainer)?.closest(protectedRegion) &&
   ![...article.querySelectorAll(protectedRegion)].some(element=>selection.intersectsNode(element))
}
function canFormatCode(selection){
 const block=editorElement(selection.startContainer)?.closest(textBlocks)
 return !!block&&block===editorElement(selection.endContainer)?.closest(textBlocks)
}
function codeCaret(tag){
 const node=document.createElement(tag)
 node.dataset.codeCaret=''
 node.textContent='\uFEFF'
 return node
}
function formatCode(){
 if(!canFormatCode(range))return
 const first=editorElement(range.startContainer)
 const code=first?.closest('code')
 if(code&&code.contains(range.endContainer)){
   const before=range.cloneRange()
   const after=range.cloneRange()
   before.selectNodeContents(code)
   before.setEnd(range.startContainer,range.startOffset)
   after.selectNodeContents(code)
   after.setStart(range.endContainer,range.endOffset)
   const leading=code.cloneNode(false)
   const trailing=code.cloneNode(false)
   leading.append(before.cloneContents())
   trailing.append(after.cloneContents())
   const collapsed=range.collapsed
   const content=range.cloneContents()
   if(collapsed)content.append(codeCaret('span'))
   const start=content.firstChild, end=content.lastChild
   code.before(leading,content,trailing)
   code.remove()
   if(!leading.textContent)leading.remove()
   if(!trailing.textContent)trailing.remove()
   if(collapsed)placeCodeCaret(start)
   else{
     const selection=document.createRange()
     selection.setStartBefore(start)
     selection.setEndAfter(end)
     selectRange(selection)
   }
 }else if(range.collapsed){
   const code=codeCaret('code')
   range.insertNode(code)
   placeCodeCaret(code)
 }else{
   const code=document.createElement('code')
   code.append(range.extractContents())
   range.insertNode(code)
   const selection=document.createRange()
   selection.selectNodeContents(code)
   selectRange(selection)
 }
}
function placeCodeCaret(node){
 const selection=document.createRange()
 selection.setStart(node.firstChild,1)
 selection.collapse(true)
 selectRange(selection)
}
function applyFormat(command){
 restore()
 if(!canFormat(range))return
 if(command==='code')formatCode()
 else{
   document.execCommand('styleWithCSS',false,false)
   document.execCommand(command)
 }
 syncSelection()
 record()
}
const formattingItems=[]
function addSelectionToolbarSeparator(){
 const separator=document.createElement('span')
 separator.className='tb__sep'
 separator.setAttribute('aria-hidden','true')
 textToolbar.append(separator)
}
addSelectionToolbarSeparator()
for(const [title,cmd,icon] of [['Жирный','bold','e6c3'],['Курсив','italic','e6c6'],['Зачёркнутый','strikeThrough','e6cb'],['Строчный код','code','ea88']]){
 const action=()=>applyFormat(cmd)
 button(tools,title,icon,action).dataset.cmd=cmd
 floatingButton(textToolbar,title,icon,action).dataset.cmd=cmd
 formattingItems.push([title,icon,action,cmd])
}
addSelectionToolbarSeparator()
floatingButton(textToolbar,'Ссылка',icons['Гиперссылка'],e=>showAssetEditor(e.currentTarget,'a'))
function isEmptyBlock(element){
 return !element.textContent.trim()&&!element.querySelector('img,hr,input,.emoji,.html-widget,table,pre')
}
const textBlocks='p,div:not(.raw),h1,h2,h3,h4,h5,li,td,th'
function updateEditingTools(){
 const imageLine=range?.collapsed ? cursorElement()?.closest('p:has(> img:only-child)') : null
 article.toggleAttribute('data-image-caret',!!imageLine&&!imageLine.textContent.trim())
 if(titleFocused){
   styles.textContent='Название'
   textToolbar.hidden=true
   quickInsert.hidden=true
   for(const b of tools.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed','false')
   return
 }
 if(mode!=='rich'||!range||!article.contains(range.commonAncestorContainer)){
   if(mode==='rich')updateStyle('p')
   textToolbar.hidden=true
   quickInsert.hidden=true
   for(const b of tools.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed','false')
   for(const b of document.querySelectorAll('[data-cmd]')){
     b.disabled=false
     b.setAttribute('aria-pressed','false')
   }
   styles.disabled=false
   return
 }
 const element=cursorElement()
 const enabled=canFormat(range)
 updateStyle(element.closest('h1,h2,h3,h4,h5')?.localName||'p')
 styles.disabled=!enabled||!!element.closest('th,td')
 selectionStyles.disabled=styles.disabled
 for(const control of document.querySelectorAll('[data-cmd]')){
   const cmd=control.dataset.cmd
   const active=cmd==='code'?!!element.closest('code'):document.queryCommandState(cmd)
   control.disabled=!enabled||(cmd==='code'&&!canFormatCode(range))
   control.setAttribute('aria-pressed',String(enabled&&active))
 }
 const list=element.closest('ul,ol')
 const listType=list?.matches('ol')?'numbered':list?.querySelector(':scope > li > input')?'checklist':list?'bullet':''
 for(const control of tools.querySelectorAll('[data-list]')){
   control.setAttribute('aria-pressed',String(control.dataset.list===listType))
 }
 const selectionRect=range.getBoundingClientRect()
 const textSelected=enabled&&!range.collapsed&&range.toString().trim()&&selectionRect.width
 if(textSelected){
   floating.hidden=true
   positionToolbar(textToolbar,selectionRect)
 }else textToolbar.hidden=true
 const line=element.closest(textBlocks)
 const bounds=scrollbox.getBoundingClientRect()
 if(enabled&&range.collapsed&&line&&line!==article&&!line.closest('table')&&isEmptyBlock(line)){
   const box=line.getBoundingClientRect()
   quickInsert.hidden=box.top<bounds.top||box.bottom>bounds.bottom||box.right>bounds.right
   if(!quickInsert.hidden){
     quickInsert.style.left=Math.max(box.left+12,box.right-quickInsert.offsetWidth)+'px'
     quickInsert.style.top=(box.top+box.height/2-quickInsert.offsetHeight/2)+'px'
   }
 }else quickInsert.hidden=true
}
function syncSelection(){
 const selection=getSelection()
 if(mode!=='rich'||titleFocused||!selection.rangeCount||!article.contains(selection.anchorNode)||!article.contains(selection.focusNode))return
 const next=selection.getRangeAt(0)
 const atomic=editorElement(next.startContainer)?.closest(focusableBlockWidgets)
 if(next.collapsed&&atomic){
   focusBlockWidget(atomic)
   return
 }
 if(next.collapsed&&next.startContainer===article){
   const before=article.childNodes[next.startOffset-1]
   const after=article.childNodes[next.startOffset]
   const widgetAtCaret=[before,after].find(node=>node?.nodeType===Node.ELEMENT_NODE&&node.matches(focusableBlockWidgets))
   if(widgetAtCaret){
     const forward=range&&article.contains(range.startContainer)
       ? range.comparePoint(article,next.startOffset)>=0
       : widgetAtCaret===before
     movePastBlockWidget(widgetAtCaret,forward)
     return
   }
 }
 range=next.cloneRange()
 const element=cursorElement()
 const table=element.closest('table')
 const pre=element.closest('pre')
 if(tableSelection&&range.collapsed&&widgetCell===element.closest('td,th'))return position()
 if(range.collapsed&&selected?.matches('a')&&selected.contains(element))return position()
 if(range.collapsed&&table)widget(table,element.closest('td,th'))
 else if(range.collapsed&&pre)widget(pre)
 else if(selected&&!(range.collapsed&&selected.matches('img,hr,.emoji,.html-widget')))deselect()
 position()
}
document.addEventListener('selectionchange',syncSelection)
const widgetItems = new Map()
const listCommands = {
 'Маркированный список':['bullet','insertUnorderedList'],
 'Нумерованный список':['numbered','insertOrderedList'],
 'Чек-лист':['checklist','insertUnorderedList']
}
function setChecklist(list,enabled){
 for(const item of list.children){
   const marker=item.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]')
   if(enabled&&!marker){
     const input=document.createElement('input')
     input.type='checkbox'
     input.contentEditable='false'
     item.prepend(input)
   }else if(enabled&&marker!==item.firstChild){
     item.prepend(marker)
   }else if(!enabled)marker?.remove()
 }
}
function listEdit(action){
 editingList=true
 try{action()}
 finally{editingList=false}
 syncSelection()
 record()
}
function normalizeLists(){
 const {startContainer,startOffset,endContainer,endOffset}=range
 for(const wrapper of article.querySelectorAll('p, div:not(.raw)')){
   if(wrapper.childNodes.length===1&&wrapper.firstChild.nodeType===Node.ELEMENT_NODE&&
      wrapper.firstChild.matches('ul,ol')){
     wrapper.replaceWith(wrapper.firstChild)
   }
 }
 if(article.contains(startContainer)&&article.contains(endContainer)){
   const next=document.createRange()
   next.setStart(startContainer,startOffset)
   next.setEnd(endContainer,endOffset)
   selectRange(next)
 }
}
function placeAtTextOffset(block,offset){
 const walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){
   const text=walk.currentNode
   if(offset<=text.length){
     const next=document.createRange()
     next.setStart(text,offset)
     next.collapse(true)
     selectRange(next)
     return
   }
   offset-=text.length
 }
 placeCaret(block,true)
}
function applyList(title){
 restore()
 if(!canFormat(range)||cursorElement()?.closest('th,td'))return
 const textBlock=cursorElement()?.closest('li,p,h1,h2,h3,h4,h5')
 let offset
 if(range.collapsed&&textBlock){
   const leading=range.cloneRange()
   leading.selectNodeContents(textBlock)
   leading.setEnd(range.startContainer,range.startOffset)
   offset=leading.toString().length
 }
 const [type,command]=listCommands[title]
 const list=cursorElement()?.closest('ul,ol')
 const isChecklist=list?.matches('ul')&&!!list.querySelector(':scope > li > input, :scope > li > p > input')
 listEdit(()=>{
   if(list&&list.matches('ul')&&isChecklist!==(type==='checklist')&&type!=='numbered'){
     setChecklist(list,type==='checklist')
   }else{
     if(isChecklist)setChecklist(list,false)
     document.execCommand(command)
     syncSelection()
     normalizeLists()
     if(type==='checklist'){
       const lists=[...article.querySelectorAll('ul')].filter(list=>range.intersectsNode(list))
       for(const target of lists)setChecklist(target,true)
     }
   }
   const target=cursorElement()?.closest('li,p,h1,h2,h3,h4,h5')
   if(offset!==undefined&&target){
     if(type==='checklist'&&target.matches('li')&&isEmptyListItem(target))placeAfterCheckbox(target)
     else placeAtTextOffset(target,offset)
   }
 })
}
function placeAfterCheckbox(item){
 const marker=item.querySelector(':scope > input,:scope > p > input')
 if(!marker)return
 const next=document.createRange()
 next.setStartAfter(marker)
 next.collapse(true)
 selectRange(next)
}
function isEmptyListItem(item){
 return !item.textContent.trim()&&!item.querySelector('img,hr,.emoji,ul,ol')
}
function currentBlock(){
 const element=cursorElement()
 if(element===article){
   const child=article.childNodes[range.startOffset]
   return child?.nodeType===Node.ELEMENT_NODE?child:null
 }
 let block=element
 while(block&&block.parentElement!==article)block=block.parentElement
 return block
}
function insertBlock(node,replace,current=currentBlock()){
 if(current){
   if(replace||current.matches('p,div:not(.raw)')&&isEmptyBlock(current))current.replaceWith(node)
   else current.after(node)
 }else article.append(node)
}
function insertInline(node, contents=range){
 contents.deleteContents()
 contents.insertNode(node)
 const caret=document.createRange()
 caret.setStartAfter(node)
 caret.collapse(true)
 article.focus({preventScroll:true})
 selectRange(caret)
}
function codeBlock(text=''){
 const pre=document.createElement('pre')
 const code=document.createElement('code')
 code.className='language-javascript'
 code.append(text||document.createElement('br'))
 pre.append(code)
 pre.dataset.lineNumbers=''
 updateLineNumbers(pre)
 return pre
}
function updateLineNumbers(pre){
 pre.dataset.lineNumbers=pre.textContent.split('\n').map((_,index)=>index+1).join('\n')
}
function applyBlockWidget(title){
 restore()
 if(!canFormat(range)&&!cursorElement()?.closest('pre'))return
 const block=currentBlock()
 let node
 let target
 let replace=false
 if(title==='Таблица'){
   node=document.createElement('table')
   const header=node.createTHead().insertRow()
   for(let i=0;i<2;i++)header.append(newCell('th'))
   const body=node.createTBody()
   for(let i=0;i<2;i++)body.insertRow().append(newCell('td'),newCell('td'))
   target=header.cells[0]
 }else if(title==='Блок кода'){
   replace=block?.matches('p,h1,h2,h3,h4,h5,blockquote,pre,div:not(.raw)')
   node=codeBlock(replace?block.innerText.trimEnd():'')
   target=node.firstElementChild
 }else{
   const info=title==='Инфоблок'
   if(block?.matches('blockquote')&&block.classList.contains('info')===info){
     if(info)block.querySelector(':scope > .info-marker')?.remove()
     const paragraph=block.children[0]||blankParagraph()
     block.replaceWith(...(block.childElementCount?[...block.children]:[paragraph]))
     placeCaret(paragraph,true)
     deselect()
     record()
     return
   }
   node=document.createElement('blockquote')
   if(info)markInfoBlock(node,'NOTE')
   replace=block?.matches('p,h1,h2,h3,h4,h5,pre,div:not(.raw)')
   target=replace?block:blankParagraph()
 }
 insertBlock(node,replace,block)
 if(node.matches('blockquote'))node.append(target)
 placeCaret(target,replace)
 if(node.matches('table,pre'))widget(node,node.matches('table')?target:null)
 record()
}
function newCell(tag,align){
 const cell=document.createElement(tag)
 cell.append(document.createElement('br'))
 if(align)cell.setAttribute('align',align)
 return cell
}
function focusBlockWidget(node){
 node.focus({preventScroll:true})
 getSelection().removeAllRanges()
 range=null
 widget(node)
 position()
}

function movePastBlockWidget(node,forward){
 const property=forward?'nextElementSibling':'previousElementSibling'
 let target=node[property]
 while(target?.matches('.html-widget,hr,.document-title,p:has(> img:only-child)'))target=target[property]
 if(!target){
   target=blankParagraph()
   node[forward?'after':'before'](target)
 }
 deselect()
 placeCaret(target,!forward)
 target.scrollIntoView({block:'nearest'})
 position()
}

function insertBlockWidgetAtCaret(node){
 const caret=restore().cloneRange()
 caret.collapse(true)
 const block=currentBlock()
 if(caret.startContainer===article){
   article.insertBefore(node,article.childNodes[caret.startOffset]??null)
 }else if(block?.matches('p,h1,h2,h3,h4,h5,div:not(.raw,.html-widget)')){
   const before=caret.cloneRange()
   before.setStart(block,0)
   if(isEmptyBlock(block))block.replaceWith(node)
   else if(isEmptyBlock(before.cloneContents()))block.before(node)
   else{
     const after=caret.cloneRange()
     after.setEnd(block,block.childNodes.length)
     if(!isEmptyBlock(after.cloneContents())){
       const tail=block.cloneNode(false)
       tail.append(after.extractContents())
       block.after(tail)
     }
     block.after(node)
   }
 }else insertBlock(node,false,block)
 focusBlockWidget(node)
 record()
}

function showHtmlEditor(node){
 const original=node.dataset.htmlCode
 const form=editorForm(node,'Вставка HTML',()=>{
   node.dataset.htmlCode=field.value
   focusBlockWidget(node)
 },'link-editor html-editor')
 if(!form)return
 const submit=form.querySelector('button[type=submit]')
 const reset=button(submit.parentElement,'Сбросить','e629',()=>{
   field.value=original
   reset.disabled=true
   field.focus()
 })
 reset.type='button'
 reset.className='link-editor-reset'
 reset.disabled=true
 submit.before(reset)
 form.querySelector('[aria-label="Закрыть"]').onclick=()=>{
   closePopup()
   focusBlockWidget(node)
 }
 const card=document.createElement('div')
 card.className='link-editor-fields html-code-fields'
 const heading=document.createElement('div')
 heading.className='html-code-heading'
 const label=document.createElement('label')
 label.htmlFor='html-widget-code'
 label.textContent='КОД'
 heading.append(label)
 const expand=button(heading,'Открыть окно редактирования кода','e95f',()=>{
   const expanded=popup.classList.toggle('html-editor-expanded')
   expand.setAttribute('aria-expanded',String(expanded))
   positionPopup()
   field.focus()
 })
 expand.type='button'
 expand.setAttribute('aria-expanded','false')
 const field=document.createElement('textarea')
 field.id=label.htmlFor
 field.spellcheck=false
 field.value=original
 field.oninput=()=>{reset.disabled=field.value===original}
 card.append(heading,field)
 form.append(card)
 positionPopup()
 field.focus({preventScroll:true})
}

function editorForm(anchor,title,apply,variant=''){
 if(!openPopup(anchor,variant ? 'widget-editor '+variant : 'widget-editor'))return
 const form=document.createElement('form')
 form.className='widget-form'
 const heading=document.createElement('div')
 heading.className='widget-form-heading'
 heading.append(document.createTextNode(title))
 const submit=button(heading,'Применить','e75e',()=>{})
 submit.type='submit'
 const dismiss=button(heading,'Закрыть',null,()=>{
   closePopup()
   restore()
 },!variant)
 dismiss.type='button'
 if(variant){
   form.setAttribute('role','dialog')
   form.setAttribute('aria-label',title)
   dismiss.className='close-button close-button--link-button'
 }
 form.append(heading)
 form.onsubmit=e=>{
   e.preventDefault()
   if(apply(form)===false)return
   closePopup()
   record()
 }
 popup.append(form)
 return form
}
function editorField(form,title,value='',placeholder=''){
 const label=document.createElement('label')
 label.append(title)
 const field=document.createElement('input')
 field.value=value
 field.placeholder=placeholder
 label.append(field)
 form.append(label)
 return field
}
function linkAddressField(fields,value){
 const row=document.createElement('div')
 row.className='link-address-row'
 const label=document.createElement('label')
 label.htmlFor='link-address'
 label.textContent='По клику'
 const control=document.createElement('div')
 control.className='link-address-control'
 const address=document.createElement('input')
 address.id='link-address'
 address.value=value
 address.placeholder='Адрес'
 const clear=button(control,'Очистить адрес','e66c',()=>{
   address.value=''
   address.dispatchEvent(new Event('input',{bubbles:true}))
   address.focus({preventScroll:true})
 })
 clear.type='button'
 control.prepend(address)
 row.append(label,control)
 fields.append(row)
 return address
}
function linkOpeningField(fields,initial){
 const options=new Map([['_blank','В новой вкладке'],['_self','На странице']])
 const row=document.createElement('div')
 row.className='link-opening-row'
 const label=document.createElement('span')
 label.id='link-opening-label'
 label.textContent='Открывать'
 const value=document.createElement('input')
 value.type='hidden'
 const menu=document.createElement('div')
 menu.id='link-opening-menu'
 menu.className='link-opening-menu'
 menu.setAttribute('role','group')
 menu.setAttribute('aria-labelledby',label.id)
 menu.hidden=true
 const closeMenu=()=>{
   menu.hidden=true
   trigger.setAttribute('aria-expanded','false')
 }
 const trigger=button(row,'Открывать',null,()=>{
   if(!menu.hidden){
     closeMenu()
     return
   }
   menu.hidden=false
   trigger.setAttribute('aria-expanded','true')
   positionLinkOpeningMenu()
   menu.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 })
 trigger.type='button'
 trigger.className='link-opening-trigger'
 trigger.removeAttribute('aria-label')
 trigger.removeAttribute('title')
 trigger.id='link-opening-value'
 trigger.setAttribute('aria-labelledby',label.id+' '+trigger.id)
 trigger.setAttribute('aria-controls',menu.id)
 trigger.setAttribute('aria-expanded','false')
 const choose=(target)=>{
   value.value=target
   trigger.textContent=options.get(target)
   for(const option of menu.querySelectorAll('[data-target]')){
     option.setAttribute('aria-pressed',String(option.dataset.target===target))
   }
 }
 for(const [target,caption] of options){
   const option=button(menu,caption,null,()=>{
     choose(target)
     closeMenu()
     trigger.focus({preventScroll:true})
     value.dispatchEvent(new Event('input',{bubbles:true}))
   },true)
   option.type='button'
   option.className='ui-menu__item'
   option.dataset.target=target
 }
 const dismiss=button(menu,'Закрыть список',null,()=>{
   closeMenu()
   trigger.focus({preventScroll:true})
 })
 dismiss.type='button'
 dismiss.className='close-button close-button--external ui-menu__external-close'
 row.prepend(label)
 row.append(value,menu)
 fields.append(row)
 choose(initial==='_self'?'_self':'_blank')
 return {field:value,choose}
}
function validDestination(address,image){
 if(!address||/[\u0000-\u001f\u007f]/.test(address))return false
 try{
   const url=new URL(address,location.href)
   const hasScheme=/^[a-z][a-z0-9+.-]*:/i.test(address)
   return ['https:','http:'].includes(url.protocol)||(!hasScheme&&url.protocol===location.protocol)||(!image&&['mailto:','tel:'].includes(url.protocol))
 }catch{return false}
}
function showAssetEditor(anchor,tag,existing=null){
 const image=tag==='img'
 let selection=existing?null:restore().cloneRange()
 const link=!image&&selection&&cursorElement()?.closest('a')
 if(link&&link.contains(selection.endContainer)){
   existing=link
   selection=null
 }
 if(selection&&(!canFormat(selection)||cursorElement()?.closest('code')||
    editorElement(selection.startContainer)?.closest(textBlocks)!==editorElement(selection.endContainer)?.closest(textBlocks)))return
 const attribute=image?'src':'href'
 const form=editorForm(anchor,image?'Изображение':'Ссылка',()=>{
   const address=url.value.trim()
   if(!validDestination(address,image)){
     url.setCustomValidity('Введите адрес или путь к файлу')
     url.reportValidity()
     return false
   }
   const node=existing||document.createElement(tag)
   const label=text.value.trim()
   node.setAttribute(attribute,address)
   if(image){
     node.alt=label
     node.contentEditable='false'
   }else if(!existing||label!==existing.textContent){
     if(!existing&&label===selection.toString()&&label){
       const fragment=selection.cloneContents()
       for(const nested of fragment.querySelectorAll('a'))nested.replaceWith(...nested.childNodes)
       node.append(fragment)
     }
     else node.textContent=label||address
   }
   if(image){
     if(title.value.trim())node.title=title.value.trim()
     else node.removeAttribute('title')
   }else if(opening.field.value==='_self'){
     node.setAttribute('target','_self')
   }else{
     node.removeAttribute('target')
   }
   if(!existing){
     selectRange(selection)
     if(image){
       const paragraph=document.createElement('p')
       paragraph.append(node)
       insertBlock(paragraph,false)
       const following=paragraph.nextElementSibling
       if(following?.matches('p'))placeCaret(following)
       else {
         paragraph.after(blankParagraph())
         placeCaret(paragraph.nextElementSibling)
       }
     }else insertInline(node)
   }
   if(image)widget(node)
 },image?'':'link-editor')
 if(!form)return
 if(!image)popupLink=existing
 const fieldsPanel=image?form:document.createElement('div')
 if(!image){
   fieldsPanel.className='link-editor-fields'
   form.append(fieldsPanel)
 }
 const initial=existing?(image?existing.alt:existing.textContent):selection.toString()
 const address=existing?.getAttribute(attribute)||''
 const text=editorField(fieldsPanel,image?'Описание':'Текст',initial,image?'Описание изображения':'Введите текст')
 const url=image?editorField(form,'Путь или URL',address,'Адрес или путь к файлу'):linkAddressField(fieldsPanel,address)
 const title=image?editorField(form,'Подсказка',existing?.title||''):null
 const opening=image?null:linkOpeningField(fieldsPanel,existing?.getAttribute('target'))
 url.required=true
 url.oninput=()=>url.setCustomValidity('')
 if(!image){
   const initialValues=[text.value,url.value,opening.field.value]
   const submit=form.querySelector('button[type=submit]')
   const reset=button(submit.parentElement,'Сбросить','e629',()=>{
     text.value=initialValues[0]
     url.value=initialValues[1]
     opening.choose(initialValues[2])
     url.setCustomValidity('')
     updateReset()
     url.focus({preventScroll:true})
   })
   reset.type='button'
   reset.className='link-editor-reset'
   submit.before(reset)
   const updateReset=()=>{
     reset.disabled=[text.value,url.value,opening.field.value].every((value,index)=>value===initialValues[index])
   }
   form.addEventListener('input',updateReset)
   updateReset()
 }
 positionPopup()
 url.focus({preventScroll:true})
}
const emojiChoices={
 '🙂':'Улыбка','😃':'Радость','😘':'Поцелуй','👍':'Палец вверх','✅':'Готово','❌':'Ошибка',
 '📌':'Кнопка','📊':'Диаграмма','⚠️':'Внимание','💡':'Идея','🔥':'Огонь','🎉':'Праздник',
 '👀':'Глаза','❤️':'Сердце','🚀':'Ракета','⭐':'Звезда','📎':'Скрепка','➡️':'Стрелка'
}
function showEmojiWidgetPicker(emoji){
 if(!openPopup(emoji,'emoji-widget-picker'))return
 const image=document.createElement('img')
 image.src='emoji-picker.png'
 image.alt='Панель эмодзи'
 popup.append(image)
 const dismiss=button(popup,'Закрыть панель эмодзи',null,()=>{
   deselect()
   article.focus({preventScroll:true})
 })
 dismiss.className='emoji-widget-picker-close'
 positionPopup()
 dismiss.focus({preventScroll:true})
}
function showEmoji(anchor,existing=null,iconsOnly=false){
 const insertion=existing?null:restore().cloneRange()
 if(insertion&&!canFormat(insertion))return
 if(!openPopup(anchor,'widget-editor'))return
 const search=document.createElement('input')
 search.type='search'
 search.placeholder='Найти'
 search.setAttribute('aria-label','Найти эмодзи')
 const grid=document.createElement('div')
 grid.className='emoji-grid'
 for(const [emoji,label] of Object.entries(emojiChoices)){
   if(iconsOnly&&!/^[📌📊✅❌⚠💡⭐📎➡]/u.test(emoji))continue
   const option=button(grid,label,null,()=>{
     if(existing)existing.textContent=emoji
     else insertInline(makeEmoji(emoji),insertion)
     closePopup()
     syncSelection()
     record()
   })
   option.textContent=emoji
 }
 search.oninput=()=>{
   const query=search.value.trim().toLocaleLowerCase('ru')
   for(const item of grid.children)item.hidden=!item.title.toLowerCase().includes(query)&&!item.textContent.includes(query)
 }
 popup.append(search,grid)
 positionPopup()
 search.focus({preventScroll:true})
}
const sampleWidgets={
 'Изображение':['paragraph',/^!\[/],
 'Таблица':['table'],
 'Эмодзи':['paragraph',/✅/,true,'.emoji'],
 'Инфоблок':['blockquote',/^> \[!NOTE\]/],
 'Цитата':['blockquote',/^> \*\*/]
}
const sampleWidgetTokens=marked.lexer(samples.design_system+'\n'+sampleInfoBlock)
const releaseWidgetTokens=marked.lexer(samples['Пример Markdown'])

function splitAtCaret(element){
 const after=range.cloneRange()
 after.setEnd(element,element.childNodes.length)
 const tail=element.cloneNode(false)
 tail.append(after.extractContents())
 return tail
}

function insertSampleBlock(node){
 if(range.startContainer===article){
   article.insertBefore(node,article.childNodes[range.startOffset]??null)
 }else{
   const block=currentBlock()
   if(block.matches('table,pre')){
     block.after(node)
   }else{
     const withinListItem=range.startContainer!==block
     const tail=splitAtCaret(block)
     if(tail.matches('ol'))tail.start=block.start+block.children.length-Number(withinListItem)
     if(block.matches('blockquote.info')){
       block.querySelector(':scope > .info-marker')?.remove()
       tail.querySelector(':scope > .info-marker')?.remove()
     }
     block.after(node)
     if(!isEmptyBlock(tail)){
       if(tail.matches('blockquote.info'))markInfoBlock(tail,tail.dataset.infoType)
       node.after(tail)
     }
     if(isEmptyBlock(block))block.remove()
     else if(block.matches('blockquote.info'))markInfoBlock(block,block.dataset.infoType)
   }
 }
 if(node.matches('blockquote:not(.info)')){
   placeCaret(node.querySelector('p'))
 }else{
   if(!node.nextElementSibling?.matches('p,h1,h2,h3,h4,h5'))node.after(blankParagraph())
   placeCaret(node.nextElementSibling)
 }
 node.scrollIntoView({block:'nearest',inline:'nearest'})
 const image=node.querySelector('img')
 if(image)widget(image)
}

function insertSampleWidget(title){
 const caret=restore().cloneRange()
 caret.collapse(true)
 const [type,match,release,inlineSelector]=sampleWidgets[title]
 const element=editorElement(caret.startContainer)
 if(!canFormat(caret)||element.closest('.info-marker')||inlineSelector&&element.closest('code'))return
 selectRange(caret)
 const token=(release?releaseWidgetTokens:sampleWidgetTokens)
   .find(token=>token.type===type&&(!match||match.test(token.raw)))
 const example=renderToken(token)
 const inline=inlineSelector&&example.querySelector(inlineSelector)
 closePopup()
 deselect()
 if(inline){
   insertInline(inline)
   inline.scrollIntoView({block:'nearest',inline:'nearest'})
 }else insertSampleBlock(example)
 syncSelection()
 record()
}

function widgetCommand(title,anchor){
 if(popup.contains(anchor)){
   anchor=tools.querySelector('[aria-label="'+title+'"]')
   if(!anchor||!anchor.getClientRects().length)anchor=toolbarMenuTrigger
 }
 if(title==='Разделитель')insertBlockWidgetAtCaret(dividerWidget())
 else if(title==='HTML'){
   const node=htmlWidget()
   insertBlockWidgetAtCaret(node)
   showHtmlEditor(node)
 }
 else if(listCommands[title])applyList(title)
 else if(title==='Гиперссылка'||title==='Изображение')showAssetEditor(anchor,title==='Гиперссылка'?'a':'img')
 else if(title==='Эмодзи'||title==='Инлайн-иконка')showEmoji(anchor,null,title==='Инлайн-иконка')
 else applyBlockWidget(title)
}
for(const [title,icon] of Object.entries(icons)){
 const insert=Object.hasOwn(sampleWidgets,title)
   ? ()=>insertSampleWidget(title)
   : e=>widgetCommand(title,e.currentTarget)
 widgetItems.set(title,[title,icon,insert])
 if(title!=='Инлайн-иконка'){
   const item=button(tools,title,icon,insert)
   if(listCommands[title])item.dataset.list=listCommands[title][0]
 }
}
for(const title of ['Маркированный список','Нумерованный список','Изображение','Таблица']){
 button(quickInsert,title,icons[title],e=>widgetCommand(title,e.currentTarget))
}
const voiceTools = ['Голосовой ввод','voice', unavailableCommand]
const aiTools = ['Saby AI','ai', unavailableCommand]
button(tools,...voiceTools).classList.add('group-divider')
button(tools,...aiTools)
for (const label of ['Жирный','Маркированный список']) {
 tools.querySelector('[aria-label="' + label + '"]').classList.add('group-divider')
}
const toolbarMenuTrigger = button(tools, 'Меню тулбара', 'eab4', () => {
 if (!openPopup(toolbarMenuTrigger, 'toolbar-menu')) return
 const list = document.createElement('div')
 list.className = 'file-menu-list'
 popup.append(list)
 const dismiss = button(popup, 'Закрыть меню', null, closePopup)
 dismiss.className = 'close-button close-button--external ui-menu__external-close'
 submenuItem(list, 'Сменить стиль текста', 'eac9', 'style-menu', addStyleChoices)
 submenuItem(list, 'Настроить оформление', 'e764', 'format-menu', panel => {
   for(const [label,icon,action,cmd] of formattingItems){
     toolbarMenuItem(panel,label,icon,action).dataset.cmd=cmd
   }
   updateEditingTools()
 })
 for (const title of ['Маркированный список','Нумерованный список','Чек-лист','Изображение','Гиперссылка','Таблица','Эмодзи','Блок кода','Инфоблок','Цитата','Инлайн-иконка']) {
   const [label, icon, insert] = widgetItems.get(title)
   const item = toolbarMenuItem(list, title === 'Гиперссылка' ? 'Ссылка' : label, icon, insert)
   if (title === 'Маркированный список') item.classList.add('group-start')
 }
 toolbarMenuItem(list, ...voiceTools).classList.add('group-start')
 toolbarMenuItem(list, ...aiTools)
 list.addEventListener('pointerover', event => {
   if (event.target.closest('.ui-menu__item:not(.submenu-trigger)')) closeToolbarSubmenu()
 })
 list.addEventListener('scroll', closeToolbarSubmenu)
 positionPopup()
})
toolbarMenuTrigger.className = 'toolbar-menu-trigger'
toolbarMenuTrigger.setAttribute('aria-expanded', 'false')
toolbarMenuTrigger.setAttribute('aria-controls', popup.id)
function toolbarMenuItem(list, title, icon, action){
 const item = button(list, title, icon, action, true)
 item.className = 'ui-menu__item'
 return item
}
function closeToolbarSubmenu(){
 popup.querySelector('.toolbar-submenu')?.remove()
 popup.querySelector('.submenu-trigger[aria-expanded=true]')?.setAttribute('aria-expanded', 'false')
}
function submenuItem(list, title, icon, variant, fill){
 const open = () => {
   if (item.getAttribute('aria-expanded') === 'true') return
   closeToolbarSubmenu()
   item.setAttribute('aria-expanded', 'true')
   const panel = document.createElement('div')
   panel.className = 'ui-menu toolbar-submenu ' + variant
   popup.append(panel)
   fill(panel)
   positionToolbarSubmenu()
 }
 const item = toolbarMenuItem(list, title, icon, open)
 item.classList.add('submenu-trigger')
 item.setAttribute('aria-expanded', 'false')
 item.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') open() })
}
function positionToolbarSubmenu(){
 const panel = popup.querySelector('.toolbar-submenu')
 if (!panel) return
 const root = popup.getBoundingClientRect()
 const anchor = popup.querySelector('.submenu-trigger[aria-expanded=true]').getBoundingClientRect()
 const left = root.left - panel.offsetWidth
 const right = root.right + panel.offsetWidth
 const fitsBeside = left >= 8 || right <= innerWidth - 8
 panel.style.left = (left >= 8 ? left : fitsBeside ? root.right : Math.max(8, root.left - 12)) + 'px'
 const top = fitsBeside ? anchor.top - 12 : anchor.bottom
 panel.style.top = Math.max(8, Math.min(top, innerHeight - panel.offsetHeight - 8)) + 'px'
}
document.onkeydown=e=>{
 if(e.key==='Escape'){
   if(!popup.hidden&&popup.classList.contains('html-editor')){
     const node=popupAnchor
     closePopup()
     focusBlockWidget(node)
     return
   }
   if(!popup.hidden&&popup.classList.contains('file-menu')){
     const anchor=popupAnchor
     closePopup()
     anchor?.focus({preventScroll:true})
     return
   }
   const opening=popup.hidden?null:popup.querySelector('.link-opening-trigger[aria-expanded=true]')
   if(opening){
     opening.click()
     opening.focus({preventScroll:true})
     return
   }
   if(tableSelection){
     const cell=widgetCell
     placeCaret(cell)
     widget(selected,cell)
     return
   }
   if(!popup.hidden&&popup.contains(document.activeElement))restore()
   deselect();closePopup();position()
   textToolbar.hidden=true;quickInsert.hidden=true
   if (outlinePanel.contains(document.activeElement)) outlinePanel.focus()
   outlinePanel.setAttribute('data-dismissed', '')
 }
 if(e.target.matches('.document-title')&&e.key==='Enter'&&!e.isComposing){
   e.preventDefault()
   let body=e.target.nextElementSibling
   if(!body?.matches('p,h1,h2,h3,h4,h5,.raw')||body.querySelector('img:only-child')){
     body=blankParagraph()
     e.target.after(body)
   }
   placeCaret(body)
   syncSelection()
   body.scrollIntoView({block:'nearest'})
   return
 }
 if(mode==='rich'&&e.target.matches('.divider-widget')&&['Backspace','Delete'].includes(e.key)){
   e.preventDefault()
   deleteWidget(e.target)
   return
 }
 if(mode==='rich'&&e.target.matches(focusableBlockWidgets)&&/^Arrow(Left|Right|Up|Down)$/.test(e.key)){
   e.preventDefault()
   movePastBlockWidget(e.target,e.key==='ArrowRight'||e.key==='ArrowDown')
   return
 }
 if(mode==='rich'&&article.contains(e.target)&&!e.target.matches('.document-title')){
   const element=cursorElement()
   const pre=element?.closest('pre')
   const raw=element?.closest('.raw')
   const cell=element?.closest('td,th')
   const item=element?.closest('li')
   if(e.key==='Enter'&&(pre||raw)){
     e.preventDefault()
     insertLiteral('\n')
     return
   }
   if(e.key==='Enter'&&cell&&!e.shiftKey){
     e.preventDefault()
     document.execCommand('insertLineBreak')
     return
   }
   if(e.key==='Enter'&&item&&!e.shiftKey&&item.parentElement.querySelector(':scope > li input')){
     e.preventDefault()
     listEdit(()=>{
       const marker=item.querySelector(':scope > input,:scope > p > input')
       if(isEmptyListItem(item))marker?.remove()
       const wasChecked=marker?.checked===true
       document.execCommand('insertParagraph')
       syncSelection()
       const next=cursorElement()?.closest('li')
       if(next){
         setChecklist(next.parentElement,true)
         if(next!==item){
           const previousMarker=item.querySelector(':scope > input,:scope > p > input')
           if(previousMarker){
             previousMarker.checked=wasChecked
             previousMarker.toggleAttribute('checked',wasChecked)
           }
           const checkbox=next.querySelector(':scope > input,:scope > p > input')
           checkbox.checked=false
           checkbox.removeAttribute('checked')
           placeAfterCheckbox(next)
         }
       }
     })
     return
   }
   if(e.key==='Tab'&&(cell||item||pre)){
     e.preventDefault()
     if(cell){
       const table=cell.closest('table')
       const cells=Array.from(table.rows).flatMap(row=>[...row.cells])
       const next=cells[cells.indexOf(cell)+(e.shiftKey?-1:1)]
       if(next)placeCaret(next)
       else if(!e.shiftKey)insertTableRow(table,-1,cell.cellIndex)
     }else if(item){
       document.execCommand(e.shiftKey?'outdent':'indent')
       syncSelection()
       record()
     }else if(!e.shiftKey)insertLiteral('  ')
     return
   }
   if((e.ctrlKey||e.metaKey)&&['KeyB','KeyI','KeyU'].includes(e.code)){
     e.preventDefault()
     if(e.code!=='KeyU')applyFormat(e.code==='KeyB'?'bold':'italic')
     return
   }
 }
 if(!isEditing()||!(e.ctrlKey||e.metaKey))return
 if(e.code==='KeyS'){e.preventDefault();save()}
 if(e.code==='KeyZ'||e.code==='KeyY'){
   e.preventDefault()
   if(e.shiftKey||e.code==='KeyY')step(future,past)
   else step(past,future)
 }
}
function insertLiteral(text){
 const current=restore()
 current.deleteContents()
 const node=document.createTextNode(text)
 current.insertNode(node)
 current.setStartAfter(node)
 current.collapse(true)
 selectRange(current)
 article.oninput()
}
article.onpaste=e=>{
 if(mode!=='rich'||e.target.matches('.document-title'))return
 e.preventDefault()
 const text=e.clipboardData.getData('text/plain')
 if(cursorElement()?.closest('pre,.raw'))insertLiteral(text)
 else document.execCommand('insertText',false,text)
}
document.execCommand('defaultParagraphSeparator',false,'p')
const linkedHeading = /^#heading-(\d+)$/.exec(location.hash)
display(linkedHeading ? 'view' : 'view-rich')
if (linkedHeading) jumpToMarkdownHeading(Number(linkedHeading[1]))
