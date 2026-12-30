const $=s=>document.querySelector(s)
const article=$('article'), source=$('textarea'), page=$('#page'), scrollbox=$('#scroll')
const converter=new TurndownService({headingStyle:'atx',bulletListMarker:'-',emDelimiter:'*',codeBlockStyle:'fenced'})
converter.use(turndownPluginGfm.gfm)
const htmlAttributeEntities = {'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;','|':'&#124;','$':'&#36;','[':'&#91;'}
const escapeLinkAttribute = value => value.replace(/[&"<>|$\[]/g, character => htmlAttributeEntities[character])
converter.addRule('markdownLink', {
 filter: ['a','img'],
 replacement: (content, node) => {
   const image = node.nodeName === 'IMG'
   const url = node.getAttribute(image ? 'src' : 'href')
   if (!url) return content
   if (!image && node.target === '_self') {
     const title = node.title ? ' title="' + escapeLinkAttribute(node.title) + '"' : ''
     return '<a href="' + escapeLinkAttribute(url) + '" target="_self"' + title + '>' + content + '</a>'
   }
   const label = image ? (node.getAttribute('alt') || '').replace(/[\\[\]]/g,'\\$&') : content.replace(/(?<!\\)\]/g,'\\]')
   const destination = url.replace(/[\s<>]/g, character => encodeURIComponent(character))
   const title = node.getAttribute('title')?.replace(/[\\"]/g, '\\$&')
   return (image ? '!' : '') + '[' + label + '](<' + destination + '>' + (title ? ' "' + title + '"' : '') + ')'
 }
})
converter.addRule('strike',{filter:['del','s','strike'],replacement:s=>'~~'+s+'~~'})
converter.addRule('tableUnderline',{
 filter:node=>node.matches('td u,th u'),
 replacement:content=>'<u>'+content+'</u>'
})
converter.addRule('pipe',{filter:['td','th'],replacement:(s,node)=>
 (node.cellIndex?'':'|')+' '+s.trim().replace(/ *\n */g,' ').replace(/(?<!\\)\|/g,'\\|')+' |'})
converter.addRule('info', {
 filter: node => node.nodeName === 'BLOCKQUOTE' && node.classList.contains('info'),
 replacement: content => '\n\n' + content.trim()
   .replace(/^\\?\[!(\w+)\\?\]\n*/, '[!$1]\n').trimEnd()
   .split('\n').map(line=>line?'> '+line:'>').join('\n') + '\n\n'
})
function fencedCode(node){
 const body=node.firstElementChild.textContent
 const language=node.firstElementChild.className.match(/language-(\S+)/)?.[1]||''
 const fence='~'.repeat(Math.max(2,...Array.from(body.matchAll(/^\s*(~{3,})/gm),match=>match[1].length))+1)
 return fence+language+'\n'+body+'\n'+fence
}
converter.addRule('codeBlock', {
 filter: node => node.nodeName === 'PRE' && node.firstElementChild?.matches('code'),
 replacement: (_, node) => '\n\n'+fencedCode(node)+'\n\n'
})
converter.addRule('ordered',{filter:'li',replacement:(s,node)=>{
 const parent=node.parentNode
 const prefix=parent.nodeName==='OL'?(Number(parent.getAttribute('start')||1)+[...parent.children].indexOf(node))+'. ':'- '
 let text=s.trim()
 if(/^\[[x ]\]$/.test(text)&&node.querySelector(':scope > input,:scope > p > input'))text+=' &#32;'
 return prefix+text.replace(/\n+/g,'\n'+' '.repeat(prefix.length))+(node.nextElementSibling?'\n':'')
}})
let originals=new Map(), prefix=''
const atomicWidgets = 'img,hr,input,.emoji'
const focusableBlockWidgets = '.html-widget,.divider-widget'

function dividerWidget(editable=true){
 const node=document.createElement('hr')
 node.className='divider-widget'
 node.contentEditable='false'
 if(editable)node.tabIndex=0
 node.setAttribute('aria-label','Разделитель')
 return node
}
const graphemes = new Intl.Segmenter(undefined, {granularity: 'grapheme'})
const emojiPattern = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u

function makeEmoji(value){
 const node = document.createElement('span')
 node.className = 'emoji'
 node.contentEditable = 'false'
 node.textContent = value
 return node
}

function prepareWidgets(root){
 for (const widget of root.querySelectorAll(atomicWidgets)) widget.contentEditable = 'false'
 for (const input of root.querySelectorAll('input[type=checkbox]')) input.disabled = false
 const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
 const texts = []
 while (walker.nextNode()) texts.push(walker.currentNode)
 for (const text of texts) {
   if (text.parentElement.closest('pre,code,.emoji,.raw') || !emojiPattern.test(text.data)) continue
   text.replaceWith(...Array.from(graphemes.segment(text.data), ({segment}) =>
     emojiPattern.test(segment) ? makeEmoji(segment) : segment))
 }
}

function blankParagraph(){
 const paragraph = document.createElement('p')
 paragraph.append(document.createElement('br'))
 return paragraph
}

function markInfoBlock(block, type){
 block.classList.add('info')
 block.dataset.infoType=type
 const marker=document.createElement('p')
 marker.className='info-marker'
 marker.contentEditable='false'
 marker.hidden=type==='NOTE'
 marker.textContent='[!'+type+']'
 block.prepend(marker)
}

function renderToken(token,raw=token.raw){
 let node=document.createElement('div')
 node.innerHTML=DOMPurify.sanitize(marked.parser([token]),{ALLOWED_TAGS:['p','h1','h2','h3','h4','h5','b','strong','em','i','s','del','code','pre','blockquote','ul','ol','li','input','table','thead','tbody','th','tr','td','img','a','hr','br',...(token.type==='table'?['u']:[])],ALLOWED_ATTR:['href','src','title','target','alt','class','start','align','type','checked','disabled']}).trim()
 if(node.childElementCount===1)node=node.firstElementChild
 if(node.matches('pre')&&token.type==='code')node.firstElementChild.textContent=token.text
 if(node.matches('blockquote')&&/^> \[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|$)/.test(raw)){
   const first=node.querySelector('p')
   const match=first?.firstChild?.textContent.match(/^\[!(\w+)\][ \t]*(?:\n|$)/)
   if(match){
     first.firstChild.textContent=first.firstChild.textContent.slice(match[0].length)
     if(!first.textContent.trim()&&!first.querySelector('img'))first.remove()
     if(!node.firstElementChild)node.append(blankParagraph())
     markInfoBlock(node,match[1])
   }
 }
 if(node.matches('blockquote')&&!node.firstElementChild)node.append(blankParagraph())
 prepareWidgets(node)
 if(node.matches(atomicWidgets))node.contentEditable='false'
 return node
}

const htmlWidgetMarker = /^<!-- saby-html:([A-Za-z0-9._!~*'()%]*) -->$/

function htmlWidget(code=''){
 const node=document.createElement('div')
 node.className='html-widget'
 node.contentEditable='false'
 node.tabIndex=0
 node.setAttribute('aria-label','HTML-виджет')
 node.dataset.htmlCode=code
 return node
}

function readHtmlWidget(raw){
 const marker=raw.match(htmlWidgetMarker)
 if(!marker)return null
 try{
   const code=JSON.parse(decodeURIComponent(marker[1]))
   return typeof code==='string'?htmlWidget(code):null
 }catch{
   return null
 }
}

const frontMatter=/^---\n[\s\S]*?\n---(?=\n|$)/

function renderRich(md, editable=true){
 article.replaceChildren()
 originals.clear()
 prefix=''
 // Keep front matter, HTML groups and footnotes as editable source.
 const parts=md.split(/(^<details\b[^>]*>[\s\S]*?<\/details>|^\[\^[^\]]+\]:[^\n]*)/gim)
 const yaml=parts[0].match(frontMatter)?.[0]
 if(yaml)parts[0]=parts[0].slice(yaml.length)
 const blocks=yaml?[{raw:yaml,type:'raw'}]:[]
 parts.forEach((part,i)=>{
   if(i%2)blocks.push({raw:part,type:'raw'})
   else blocks.push(...marked.lexer(part))
 })
 let last
 let atDocumentStart=true
 for(const token of blocks){
   const raw=token.raw.replace(/\n+$/,'')
   if(token.type==='space'||!raw){
     if(last)last.after+=token.raw
     else prefix+=token.raw
     continue
   }
   let node=document.createElement('div')
   let hasHtml=false
   marked.walkTokens([token], part=>{
     if(part.type==='html'&&(part.block||!/^<a href="[^"]*" target="_self"(?: title="[^"]*")?>$|^<\/a>$/.test(part.raw)))hasHtml=true
   })
   const plain=hasHtml||['raw','def'].includes(token.type)||token.depth>5||
      (token.type!=='code'&&/\[\^|\$[^$\n]+\$/.test(raw))
   const widget=token.type==='html'&&readHtmlWidget(raw)
   if(widget){
     if(!editable)continue
     node=widget
   }else if(token.type==='hr'){
     node=dividerWidget(editable)
   }else if(plain){
     node.className='raw'
     node.textContent=raw
   }else{
     node=renderToken(token,raw)
     if(atDocumentStart&&node.matches('h1')&&!editable)node.classList.add('document-title')
     else if(atDocumentStart&&node.matches('h1')){
       const title=document.createElement('input')
       title.type='text'
       title.className='document-title'
       title.contentEditable='false'
       title.setAttribute('aria-label','Название документа')
       title.placeholder='Название документа'
       title.value=node.textContent
       node=title
     }
   }
   if(raw!==yaml&&token.type!=='def')atDocumentStart=false
   article.append(node)
   if(last)last.next=node
   last={raw,after:token.raw.slice(raw.length),html:node.innerHTML,tag:node.tagName,value:node.value}
   originals.set(node,last)
 }
 if(!article.childNodes.length)article.append(blankParagraph())
 if(!editable){
   for(const checkbox of article.querySelectorAll('input[type=checkbox]'))checkbox.disabled=true
   for(const link of article.querySelectorAll('a[href]')){
     link.removeAttribute('href')
     link.setAttribute('role','link')
     link.setAttribute('aria-disabled','true')
   }
 }
 outline()
}
function richText(){
 let result=prefix
 let previous
 let startsWithDivider=false
 for(const el of article.childNodes){
   const orig=originals.get(el)
   let text
   if(el.nodeType===3) {
     const paragraph = document.createElement('p')
     paragraph.textContent = el.data
     text = converter.turndown(paragraph)
   }
   else if(el.matches('.divider-widget')){
     if(!result)startsWithDivider=true
     text=orig?.raw??'---'
   }else if(el.matches('.html-widget')){
     const code=encodeURIComponent(JSON.stringify(el.dataset.htmlCode)).replaceAll('-','%2D')
     text='<!-- saby-html:'+code+' -->'
   }else if(el.matches('.document-title')){
     const title=el.value.trim().replace(/[\\`*_[\]<>#~&!]/g,'\\$&')
     text=el.value===orig?.value?orig.raw:('# '+title).trimEnd()
   }
   else{
     const clean=cleanElement(el)
     if(orig&&orig.html===clean.innerHTML&&orig.tag===el.tagName)text=orig.raw
     else if(el.matches('.raw'))text=el.innerText
     else if(el.matches('pre')&&el.firstElementChild?.matches('code'))text=fencedCode(el)
     else text=converter.turndown(clean.outerHTML)
   }
   if(!text&&!orig)continue
   if(previous&&previous.next!==el&&!result.endsWith('\n\n')){
     result+=result.endsWith('\n')?'\n':'\n\n'
   }
   result+=text+(orig?.after??'\n')
   previous=orig||{}
 }
 // A leading blank line keeps two thematic breaks from being read as front matter.
 return startsWithDivider&&frontMatter.test(result)?'\n'+result:result
}

function cleanElement(element){
 if (!element.querySelector('.chosen,[data-code-caret]')) return element
 const clone = element.cloneNode(true)
 for (const widget of clone.querySelectorAll('.chosen')) {
   widget.classList.remove('chosen')
   if (!widget.className) widget.removeAttribute('class')
 }
 for (const marker of clone.querySelectorAll('[data-code-caret]')) {
   const walker=document.createTreeWalker(marker,NodeFilter.SHOW_TEXT)
   for(let node=walker.nextNode();node;node=walker.nextNode()){
     const offset=node.data.indexOf('\uFEFF')
     if(offset<0)continue
     node.deleteData(offset,1)
     break
   }
   marker.removeAttribute('data-code-caret')
   if(marker.matches('span'))marker.replaceWith(...marker.childNodes)
   else if(!marker.textContent)marker.remove()
 }
 return clone
}
const outlinePanel = $('nav')
const outlineList = $('#outline-list')
const outlineMarks = $('#outline-marks')
const outlineItems = []
let outlineTarget

function outline(){
 const headings = article.hidden ? [] : [...article.querySelectorAll(':is(h1,h2,h3,h4,h5):not(.document-title)')]
 const titleOffset = Number(!!article.querySelector('.document-title'))
 outlinePanel.classList.toggle('is-empty', !headings.length)
 if (headings.length) outlinePanel.tabIndex = 0
 else outlinePanel.removeAttribute('tabindex')
 outlinePanel.removeAttribute('data-dismissed')
 outlineTarget = null
 outlineMarks.replaceChildren()
 outlineList.replaceChildren()
 outlineItems.length = 0
 const ancestors = []
 for (const heading of headings) {
   const level = Number(heading.tagName.slice(1))
   while (ancestors.length && ancestors.at(-1).level >= level) ancestors.pop()
   const parent = ancestors.at(-1)
   const mark = document.createElement('span')
   const row = document.createElement('div')
   row.className = 'outline-row'
   row.classList.toggle('outline-root', !parent)
   row.style.setProperty('--depth', ancestors.length)
   const label = heading.textContent
   const headingButton = button(row, label, null, () => jumpToHeading(heading))
   headingButton.className = 'outline-heading'
   const caption = document.createElement('span')
   caption.className = 'outline-caption'
   caption.textContent = label
   headingButton.append(caption)
   const headingIndex = outlineItems.length + 1 + titleOffset
   const link = button(row, 'Скопировать ссылку', 'e6a7', () => {
     const url = new URL(location.href)
     url.hash = 'heading-' + headingIndex
     copyLink(url.href)
   })
   link.className = 'outline-link'
   if (parent && !parent.toggle) {
     parent.toggle = button(parent.row, 'Свернуть раздел', 'e9c1', () => {
       setOutlineExpanded(parent, !parent.expanded)
       updateOutlineRows()
     })
     parent.toggle.className = 'outline-expand'
     setOutlineExpanded(parent, true)
   }
   const item = {heading, headingIndex, level, parent, row, headingButton, mark}
   outlineItems.push(item)
   outlineMarks.append(mark)
   outlineList.append(row)
   ancestors.push(item)
 }
 highlight()
}

function jumpToHeading(heading){
 outlineTarget = heading
 const top = heading.getBoundingClientRect().top - scrollbox.getBoundingClientRect().top
 scrollbox.scrollTo({top: scrollbox.scrollTop + top - 24, behavior: 'instant'})
 highlight()
}

function jumpToMarkdownHeading(preview, index){
 const text = preview.firstChild
 if (!text || index < 1) return

 // Resolve the link using the same heading order as the rich-text outline.
 renderRich(text.data)
 const headings = article.querySelectorAll('.document-title,h1,h2,h3,h4,h5')
 const heading = headings[index - 1]
 if (!heading) return

 let block = heading
 while (block.parentElement !== article) block = block.parentElement
 let before = prefix
 for (let sibling = article.firstElementChild; sibling !== block; sibling = sibling.nextElementSibling) {
   const original = originals.get(sibling)
   before += original.raw + original.after
 }

 // The lexer normalizes line endings, so find the equivalent line in the original text.
 const lineIndex = before.split(/\r\n?|\n/).length - 1
 const lines = text.data.match(/[^\r\n]*(?:\r\n?|\n|$)/g)
 const offset = lines.slice(0, lineIndex).join('').length
 const target = document.createRange()
 target.setStart(text, offset)
 target.setEnd(text, offset + 1)
 const top = target.getBoundingClientRect().top - scrollbox.getBoundingClientRect().top
 scrollbox.scrollTo({top: scrollbox.scrollTop + top - 24, behavior: 'instant'})
}

function setOutlineExpanded(item, expanded){
 item.expanded = expanded
 item.toggle.setAttribute('aria-expanded', expanded)
 item.toggle.title = expanded ? 'Свернуть раздел' : 'Развернуть раздел'
 item.toggle.setAttribute('aria-label', item.toggle.title)
}

function updateOutlineRows(){
 for (const {row, parent} of outlineItems) {
   row.hidden = !!parent && (!parent.expanded || parent.row.hidden)
 }
}

$('#outline-collapse').onclick = () => {
 const activeBranch = new Set()
 for (let item = outlineItems.find(({row}) => row.classList.contains('current')); item; item = item.parent) {
   activeBranch.add(item)
 }
 for (const item of outlineItems) {
   if (item.toggle) setOutlineExpanded(item, activeBranch.has(item))
 }
 updateOutlineRows()
}

function highlight(){
 const cutoff = scrollbox.getBoundingClientRect().top + 25
 const current = outlineItems.find(({heading}) => heading === outlineTarget)
   || outlineItems.findLast(({heading}) => heading.getBoundingClientRect().top <= cutoff)
   || outlineItems[0]
 for (const item of outlineItems) {
   const active = item === current
   item.mark.classList.toggle('current', active)
   item.row.classList.toggle('current', active)
   if (active) item.headingButton.setAttribute('aria-current', 'location')
   else item.headingButton.removeAttribute('aria-current')
 }
}

scrollbox.addEventListener('wheel', () => { outlineTarget = null }, {passive: true})
scrollbox.addEventListener('pointerdown', () => { outlineTarget = null })
scrollbox.addEventListener('touchstart', () => { outlineTarget = null }, {passive: true})
outlinePanel.addEventListener('pointerleave', () => outlinePanel.removeAttribute('data-dismissed'))
outlinePanel.addEventListener('focusin', event => {
 if (event.target === outlinePanel) outlinePanel.removeAttribute('data-dismissed')
})
function fit(){
 if(source.hidden)return
 source.style.height='auto'
 source.style.height=source.scrollHeight+2+'px'
}
new ResizeObserver(fit).observe($('section'))
document.fonts.ready.then(fit)
article.ondrop=e=>e.preventDefault()
article.onchange=e=>{
 if(e.target.matches('input[type=checkbox]')){
   e.target.toggleAttribute('checked',e.target.checked)
   record()
 }
}
converter.addRule('check',{filter:el=>el.type==='checkbox',replacement:(_,el)=>el.checked?'[x] ':'[ ] '})
