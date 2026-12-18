import {catalogue, surface, capture, features, classify, commit, checks} from './engine.js'

const $ = selector => document.querySelector(selector)
const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>'
const price = n => '$'+n.toFixed(2)
const emblem = symbol => '<span class="emblem '+symbol+'">'+icon(symbol)+'</span>'
const storageKey = 'printing-study/v1'
const dialog = $('dialog'), content = $('#content'), grip = $('#grip')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let paused = motion.matches, refs, image, scan, result, index=0, height=86
let ledger=[], temporary=false, activeLoad=0

try {
  const saved=JSON.parse(sessionStorage.getItem(storageKey) || '[]')
  if (Array.isArray(saved)) ledger=[...new Set(saved.filter(id=>catalogue.some(c=>c.sku===id)))]
} catch {temporary=true}

function save(next) {
  ledger=next
  try {sessionStorage.setItem(storageKey,JSON.stringify(next))} catch {temporary=true}
  render()
}

function setPause(value) {
  paused=value
  document.body.classList.toggle('paused',value)
  $('#motion').innerHTML=icon(value?'play':'pause')
  $('#motion').title=value?'Resume motion':'Pause motion'
  $('#motion').setAttribute('aria-label',$('#motion').title)
}
setPause(paused)
motion.onchange=()=>setPause(motion.matches)
$('#motion').onclick=()=>setPause(!paused)

function modal(title,html) {
  $('#title').textContent=title
  content.innerHTML=html
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  $('#dismiss').focus({preventScroll:true})
}
$('#dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{activeLoad++}

function select(sample,uploaded) {
  const holder=$('.holder')
  holder.classList.remove('opening','dealing')
  void holder.offsetWidth
  if(!paused)holder.classList.add('dealing')
  index=sample
  image=uploaded || refs[index].image
  $('#index').textContent=uploaded?'Your image':'Sample '+(index+1)+' / 4'
  $('#download').hidden=!!uploaded
  if(!uploaded) $('#download').href=refs[index].card.file
  $('#image').getContext('2d').drawImage(image,0,0,720,1008)
  adjust(uploaded?100:86)
}
function reveal(){
  if(!paused)$('.holder').classList.add('opening')
  adjust(100)
  // A second tap on Reveal must never add a copy.
  const add=$('#add')
  if(add) {
    add.disabled=true
    setTimeout(()=>{
      add.disabled=false
      if(add.isConnected && document.activeElement===document.body)add.focus({preventScroll:true})
    },420)
  }
}
function adjust(n) {
  if(!image)return
  height=Math.max(65,Math.min(100,Math.round(n)))
  $('.holder').style.setProperty('--cut',height+'%')
  grip.setAttribute('aria-valuenow',height)
  grip.setAttribute('aria-valuetext',height+'% visible')
  scan=capture(image,height)
  result=classify(scan,refs)
  render()
}
function stock(card) {return card.initial+Number(ledger.includes(card.sku))}
function render() {
  const {matches,selected,kind}=result
  const added=selected && ledger.includes(selected.sku)
  const titleLine=$('h1')
  const spread=matches.length===2 ? Math.abs(matches[0].card.price-matches[1].card.price)/2 : 0
  const heading = kind==='unknown' ? 'No match.<br>Stock <em>unchanged.</em>'
    : 'One name.<br>Offers <em>$'+spread+' apart.</em>'
  if(titleLine.innerHTML!==heading) titleLine.innerHTML=heading
  const unknown=kind==='unknown'
  const review=kind==='hold'
  const title=unknown?'No reliable match':review?'Held for review':added?'1 copy added':selected.set+' matched'
  const detail=unknown?'Check the full card image.':review?'Set symbol unclear. Stock unchanged.':
     added?selected.sku+' · '+selected.initial+' → '+stock(selected)+' in stock':selected.sku+' · Ready to add'
  const status=$('#status')
  status.className=kind
  const msg=icon(selected?'check':'lock')+'<strong>'+title+'</strong><span>'+detail+'</span>'
  if(status.dataset.message!==msg){status.innerHTML=msg;status.dataset.message=msg}
  $('#image').setAttribute('aria-label',unknown?'Unrecognized card':matches[0].card.name+' · '+(selected?selected.set:'Unclear set symbol'))
  $('#choices').innerHTML=unknown?
   '<div class="unmatched">Only full, upright images of these samples can match. Other cards stay out of inventory.</div>':
   matches.map(({card:c})=>'<div class="row '+(c===selected?'selected':selected?'dim':'')+'">'+emblem(c.symbol)+
     '<div><b>'+c.name+' · '+c.set+'</b><small>'+c.sku+' &nbsp;·&nbsp; '+stock(c)+' in stock</small></div>'+
     '<div class="money"><b>'+price(c.price/2)+'</b><small>50% of '+price(c.price)+'</small></div></div>').join('')
  const actions=$('#actions')
  // Preserve focus while a crop is adjusted with the keyboard.
  const next=selected ? (added?'view':'add') : (height<100?'reveal':'retry')
  const labels={reveal:'Reveal set symbol '+icon('arrow'),add:'Add 1 to '+(selected?.sku||'')+icon('stock'),view:'View inventory '+icon('stock'),retry:'Try another image '+icon('up')}
  const actionHTML='<button class="primary" id="'+next+'">'+labels[next]+'</button>'+
    (unknown?'<button id="sample">Load sample</button>':'<button id="inspect">'+icon('eye')+'Review</button>')
  if(actions.dataset.state!==actionHTML){
    const focused=actions.contains(document.activeElement)
    actions.innerHTML=actionHTML
    actions.dataset.state=actionHTML
    if(focused && !$('#add')) actions.firstElementChild.focus({preventScroll:true})
  }
  $('#badge').hidden=!ledger.length
  $('#badge').textContent='+'+ledger.length
}

$('#actions').onclick=e=>{
  switch(e.target.closest('button')?.id) {
    case 'reveal': reveal(); break
    case 'add': save(commit(result,ledger)); break
    case 'view': inventory();break
    case 'inspect': review();break
    case 'sample':select(0);break
    case 'retry': upload();break
  }
}
$('#next').onclick=()=>{if(refs)select((index+1)%refs.length)}
$('#prev').onclick=()=>{if(refs)select(index<0?refs.length-1:(index+refs.length-1)%refs.length)}

let drag
grip.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  $('.holder').classList.remove('opening')
  grip.setPointerCapture(e.pointerId)
  drag={y:e.clientY,from:height,scale:100/$('.holder').getBoundingClientRect().height}
}
grip.onpointermove=e=>{
  if(!drag || !grip.hasPointerCapture(e.pointerId))return
  const h=Math.round(drag.from+(e.clientY-drag.y)*drag.scale)
  if(h!==height)adjust(h)
}
grip.onlostpointercapture=()=>{drag=null}
grip.onkeydown=e=>{
  $('.holder').classList.remove('opening')
  const targets={ArrowUp:height-1,ArrowLeft:height-1,ArrowDown:height+1,ArrowRight:height+1,Home:65,End:100,PageUp:height-5,PageDown:height+5}
  if(Object.hasOwn(targets,e.key)){e.preventDefault();adjust(targets[e.key])}
}

function review(){
  const card=result.selected
  modal('Check the set symbol','<div class="compare"><div><canvas id="actual" width="144" height="144"></canvas>Scan</div>'+
    result.matches.map(({card:c})=>'<div><canvas id="'+c.symbol+'Ref" width="144" height="144"></canvas>'+c.set+'</div>').join('')+
    '</div><p>'+(card?'The symbol matches '+card.set+'. Only '+card.sku+' can receive this copy.':
    'Both printings share the same art and name. Stock stays locked until the symbol is clear.')+'</p>'+
    '<button id="rescan" class="primary">'+(height<100?'Reveal full card':card?'Back to match':'Try another image')+'</button>')
  function crop(canvas,source){canvas.getContext('2d').drawImage(source,288,860,144,144,0,0,144,144)}
  crop($('#actual'),scan)
  for(const {card:c} of result.matches)crop($('#'+c.symbol+'Ref'),refs.find(r=>r.card===c).image)
  $('#rescan').onclick=()=>{
    if(height===100&&!card){upload();return}
    dialog.close()
    if(height<100)reveal()
  }
}

function upload(){
  modal('Try an image','<p>Save a sample, cover its symbol in an editor and upload it here. Keep the full card upright, edge to edge.</p>'+
    '<label class="file">Choose image<input id="file" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
    '<small>PNG, JPEG or WebP · up to 8 MB · stays in this tab</small><p id="error" role="alert"></p>')
  $('#file').onchange=async e=>{
    const file=e.target.files[0]
    if(!file || !refs)return
    const id=++activeLoad
    const error=$('#error')
    error.textContent='Reading…'
    e.target.value=''
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8000000){
      error.textContent='Choose a PNG, JPEG or WebP under 8 MB.'
      return
    }
    let decoded
    try {
      decoded=await createImageBitmap(file)
      if(id!==activeLoad||!dialog.open)return
      const {width:w,height:h}=decoded
      if(w<300||h<420||Math.abs(w/h-5/7)>.012){
        error.textContent='Use the full 5 × 7 portrait crop, at least 300 × 420 pixels.'
        return
      }
      const ctx=surface()
      ctx.fillStyle='white'
      ctx.fillRect(0,0,720,1008)
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(decoded,0,0,720,1008)
      select(-1,ctx.canvas)
      dialog.close()
    }catch{error.textContent='Couldn’t read that image. Try another file.'}
    finally{decoded?.close()}
  }
}
$('#upload').onclick=upload

function inventory(){
  modal('Sample inventory','<p>One copy per printing in this '+(temporary?'page view':'tab')+'. Nothing reaches the shop.</p>'+
    catalogue.map(c=>'<div class="row">'+emblem(c.symbol)+'<div><b>'+c.name+' · '+c.set+'</b><small>'+c.sku+'</small></div><strong class="money">'+c.initial+' → '+stock(c)+'</strong></div>').join('')+
    '<div class="tools"><button class="primary" id="export">Export CSV '+icon('down')+'</button><button id="resetStock" '+(ledger.length?'':'disabled')+'>Reset stock</button></div>')
  $('#export').onclick=()=>download('sample-inventory.csv','text/csv','sku,name,set,before,added,after,offer_cad\r\n'+catalogue.map(c=>[c.sku,c.name,c.set,c.initial,stock(c)-c.initial,stock(c),(c.price/2).toFixed(2)].join(',')).join('\r\n'))
  $('#resetStock').onclick=()=>{save([]);inventory()}
}
$('#inventory').onclick=inventory
function download(name,type,data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function run(){
  if(!refs)return
  const tests=checks(refs)
  modal(tests.filter(t=>t.pass).length+' / '+tests.length+' checks passed',
    '<p>Fresh scans of the four samples, with a separate inventory for tests.</p>'+
    '<div class="tools"><button id="again">Run again</button><button class="primary" id="report">Export JSON '+icon('down')+'</button></div>'+
    '<ul>'+tests.map(t=>'<li>'+t.label+'<strong>'+(t.pass?'Pass':'Fail')+'</strong></li>').join('')+'</ul>')
  $('#again').onclick=run
  $('#report').onclick=()=>download('scan-tests.json','application/json',JSON.stringify(tests,null,2))
}
$('#qa').onclick=run
$('#method').onclick=()=>modal('How it works',
  '<p>This independent demo explores a possible <a href="https://tcgscardsshop.com/careers/software-development-qa-intern" target="_blank" rel="noopener noreferrer">Card Business OS intake '+icon('external')+'</a> check using four fictional printings.</p>'+
  '<p>The browser compares pixels in the art, name and set symbol with saved samples. Drag the crop up to hide evidence. If the symbol can’t separate two matches, both stay locked.</p>'+
  '<p>Sample offers use the shop’s raw card rule. Actual submissions get manual review. This test cannot authenticate or value real cards.</p>')

async function start(){
  try {
    refs=await Promise.all([catalogue[0],catalogue[3],catalogue[1],catalogue[2]].map(async card=>{
      const img=new Image()
      img.src=card.file
      await img.decode()
      return {card,image:img,ref:features(capture(img,100))}
    }))
    select(0)
    for(const button of document.querySelectorAll('[data-needs-samples]'))button.disabled=false
  } catch {
    $('#status').innerHTML='Sample files unavailable. <button id="reload">Reload</button>'
    $('#reload').onclick=()=>location.reload()
  }
}
start()
