const $=s=>document.querySelector(s)
const article=$('article'), source=$('textarea'), page=$('#page'), scrollbox=$('#scroll')
const markdownPreview = $('#markdown-preview')
const outlineHeadingSelector = '.document-title,h1,h2,h3,h4,h5'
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

function renderRich(md, editable=true, sourceView){
 article.replaceChildren()
 originals.clear()
 prefix=''
 // Keep front matter, HTML groups and footnotes as editable source.
 if (sourceView) md = md.replace(/\r\n?/g, '\n')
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
 let line = 0
 const sourceHeadings = new Map()
 for(const token of blocks){
   const startLine = line
   line += token.raw.split('\n').length - 1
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
   if (sourceView) mapSourceHeadings(node, token, startLine, sourceHeadings)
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
 outline(sourceView, sourceHeadings)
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

// Container tokens strip quote and list markers, but keep the original line breaks.
function mapSourceHeadings(node, token, startLine, positions){
 if (node.matches(outlineHeadingSelector)) {
   positions.set(node, startLine)
   return
 }
 const headings = [...node.querySelectorAll(outlineHeadingSelector)]
 if (!headings.length) return

 const lines = token.raw.split('\n')
 let cursor = 0
 marked.walkTokens([token], part => {
   if (!headings.length || !['heading', 'code', 'paragraph', 'table', 'hr'].includes(part.type)) return
   const firstLine = part.raw.split('\n', 1)[0].trim()
   if (!firstLine) return
   const index = lines.findIndex((line, index) => {
     if (index < cursor) return false
     return line.trim() === firstLine ||
       line.replace(/^(?:\s*(?:>|[-+*]|\d+[.)])\s+|\s*>)+/, '').trim() === firstLine
   })
   if (index < 0) return
   cursor = index + part.raw.trimEnd().split('\n').length
   if (part.type === 'heading' && part.depth <= 5) positions.set(headings.shift(), startLine + index)
 })
}

const sourceMirror = document.createElement('div')
sourceMirror.setAttribute('aria-hidden', 'true')
sourceMirror.style.cssText = 'position:absolute;top:0;left:0;visibility:hidden;pointer-events:none;white-space:pre-wrap;overflow-wrap:break-word'
let markdownOutline
let outlineScrollTop

function measureMarkdownOutline(){
 if (!markdownOutline) return
 const {view, entries} = markdownOutline
 const editing = view === source
 if (editing) {
   const style = getComputedStyle(source)
   Object.assign(sourceMirror.style, {
     width: style.width,
     font: style.font,
     lineHeight: style.lineHeight,
     tabSize: style.tabSize,
     letterSpacing: style.letterSpacing
   })
   sourceMirror.textContent = source.value
   page.append(sourceMirror)
 }
 const text = (editing ? sourceMirror : view).firstChild
 if (text) {
   const range = document.createRange()
   const lines = [...text.data.matchAll(/[^\r\n]*(?:\r\n?|\n|$)/g)]
   const bounds = (editing ? sourceMirror : view).getBoundingClientRect()
   for (const entry of entries) {
     const offset = lines[entry.line]?.index
     if (offset == null || offset >= text.length) continue
     range.setStart(text, offset)
     range.setEnd(text, offset + 1)
     entry.top = range.getBoundingClientRect().top - bounds.top
   }
 }
 sourceMirror.remove()
}

function outline(sourceView, sourceHeadings){
 const headings = [...article.querySelectorAll(outlineHeadingSelector)]
 const entries = headings.map((heading, index) => ({
   heading,
   headingIndex: index + 1,
   label: heading.textContent,
   level: Number(heading.tagName.slice(1)),
   line: sourceHeadings?.get(heading)
 })).filter(entry => !sourceView || entry.line != null)
 markdownOutline = sourceView ? {view: sourceView, entries} : null
 measureMarkdownOutline()
 const sections = entries.filter(({heading}) => !heading.matches('.document-title'))
 outlinePanel.classList.toggle('is-empty', !sections.length)
 if (sections.length === outlineItems.length && sections.every((entry, index) => {
   const item = outlineItems[index]
   return entry.label === item.label && entry.level === item.level
 })) {
   sections.forEach((entry, index) => Object.assign(outlineItems[index], entry))
   if (outlineTarget && !outlineItems.includes(outlineTarget)) outlineTarget = null
   highlight()
   return
 }
 if (sections.length) outlinePanel.tabIndex = 0
 else outlinePanel.removeAttribute('tabindex')
 outlinePanel.removeAttribute('data-dismissed')
 outlineTarget = null
 outlineMarks.replaceChildren()
 outlineList.replaceChildren()
 outlineItems.length = 0
 const ancestors = []
 for (const entry of sections) {
   const {label, level} = entry
   while (ancestors.length && ancestors.at(-1).level >= level) ancestors.pop()
   const parent = ancestors.at(-1)
   const mark = document.createElement('span')
   const row = document.createElement('div')
   row.className = 'outline-row'
   row.classList.toggle('outline-root', !parent)
   row.style.setProperty('--depth', ancestors.length)
   const headingButton = button(row, label, null, () => jumpToHeading(item))
   headingButton.className = 'outline-heading'
   const caption = document.createElement('span')
   caption.className = 'outline-caption'
   caption.textContent = label
   headingButton.append(caption)
   const link = button(row, 'Скопировать ссылку', 'e6a7', () => {
     const url = new URL(location.href)
     url.hash = 'heading-' + item.headingIndex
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
   const item = {...entry, parent, row, headingButton, mark}
   outlineItems.push(item)
   outlineMarks.append(mark)
   outlineList.append(row)
   ancestors.push(item)
 }
 highlight()
}

function headingTop(item){
 if (!markdownOutline) return item.heading.getBoundingClientRect().top
 return markdownOutline.view.getBoundingClientRect().top + item.top
}

function jumpToHeading(item){
 if (!item) return
 outlineTarget = item
 const top = headingTop(item) - scrollbox.getBoundingClientRect().top
 scrollbox.scrollTo({top: scrollbox.scrollTop + top - 24, behavior: 'instant'})
 outlineScrollTop = scrollbox.scrollTop
 highlight()
}

function jumpToMarkdownHeading(index){
 jumpToHeading(outlineItems.find(item => item.headingIndex === index)
   || markdownOutline?.entries.find(entry => entry.headingIndex === index))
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
 if (outlineScrollTop !== scrollbox.scrollTop) outlineTarget = null
 const current = outlineTarget && outlineItems.includes(outlineTarget) ? outlineTarget
   : outlineItems.findLast(item => headingTop(item) <= cutoff)
   || outlineItems[0]
 for (const item of outlineItems) {
   const active = item === current
   item.mark.classList.toggle('current', active)
   item.row.classList.toggle('current', active)
   if (active) item.headingButton.setAttribute('aria-current', 'location')
   else item.headingButton.removeAttribute('aria-current')
 }
}

new ResizeObserver(() => {
 measureMarkdownOutline()
 highlight()
}).observe(scrollbox)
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
