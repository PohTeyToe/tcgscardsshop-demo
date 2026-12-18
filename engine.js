// All coordinates refer to a 720 × 1008 full card. No filename or EXIF features.
export const catalogue = [
  ['Sunwake', '018', 40, 14], ['Veilwing', '062', 18, 52]
].flatMap(([name, number, sun, moon]) => ['sun', 'moon'].map((symbol, i) => ({
  name, symbol, number, set: i ? 'Moonfall' : 'Daybreak',
  sku: (i ? 'MF-' : 'DB-') + number, price: i ? moon : sun,
  initial: (i ? 2 : 5) + (number === '062' ? 1 : 0),
  file: 'assets/' + name.toLowerCase() + '-' + symbol + '.jpg'
})))

export function surface(w=720,h=1008) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d',{willReadFrequently:true})
}

export function capture(source, visible) {
  const ctx = surface()
  ctx.fillStyle = '#000'
  ctx.fillRect(0,0,720,1008)
  ctx.beginPath()
  ctx.rect(0,0,720,Math.floor(1008*visible/100))
  ctx.clip()
  ctx.drawImage(source,0,0,720,1008)
  return ctx.canvas
}

function patch(image,x,y,w,h,scale) {
  const ctx = surface(w/scale,h/scale)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image,x,y,w,h,0,0,ctx.canvas.width,ctx.canvas.height)
  return ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data
}

export function features(c) {
  return {
    art: patch(c,48,48,624,672,8),
    name: patch(c,128,768,464,96,4),
    number: patch(c,130,916,46,22,2),
    mark: patch(c,316,888,88,88,2)
  }
}

// Require both low average error and few large deviations (local damage).
function missingEdge(mark) {
  // The crop fills unseen pixels black. Reject a whole missing bottom row
  // even if it affects very few bright pixels and passes the mean-error test.
  return !mark.subarray(-44*4).some((channel,i)=>i%4!==3 && channel>15)
}

function distance(a,b) {
  let error=0, bad=0
  for (let i=0; i<a.length; i+=4) {
    const d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3
    error+=d
    if (d>45) bad++
  }
  return {mean:error*4/a.length, fraction:bad*4/a.length}
}
export function classify(image, references) {
  const f=features(image)
  const matches=references.map(({card,ref})=>({
    card, art:distance(f.art,ref.art), name:distance(f.name,ref.name), number:distance(f.number,ref.number), mark:distance(f.mark,ref.mark)
  })).filter(({art,name})=>art.mean<14 && art.fraction<0.04 && name.mean<14 && name.fraction<0.05)
  if (matches.length!==2 || matches[0].card.name!==matches[1].card.name) return {kind:'unknown', matches:[]}
  const [best,other]=[...matches].sort((a,b)=>a.mark.mean-b.mark.mean)
  if (missingEdge(f.mark) || best.mark.mean>11 || best.mark.fraction>0.038 || other.mark.mean-best.mark.mean<30)
    return {kind:'hold', matches}
  if (best.number.mean>14 || best.number.fraction>0.06) return {kind:'unknown', matches:[]}
  return {kind:'clear', matches, selected:best.card}
}

export function commit(result, ledger) {
  if (result.kind!=='clear' || !catalogue.includes(result.selected) || ledger.includes(result.selected.sku)) return ledger
  return [...ledger,result.selected.sku]
}

export function checks(refs) {
  const tests=[]
  const row=(label,pass)=>tests.push({label,pass})
  for(const {image,card} of refs) {
    const full=classify(capture(image,100),refs)
    const covered=classify(capture(image,86),refs)
    const partial=classify(capture(image,93),refs)
    const edge=classify(capture(image,96),refs)
    const once=commit(full,[])
    row(card.sku+' · Clear image',full.selected===card && once.length===1 && once[0]===card.sku)
    row(card.sku+' · Hidden symbol',covered.kind==='hold' && !commit(covered,[]).length)
    row(card.sku+' · Partial symbol',partial.kind==='hold' && !commit(partial,[]).length)
    row(card.sku+' · Cropped edge',edge.kind==='hold' && !commit(edge,[]).length)
    row(card.sku+' · Repeat blocked',commit(full,once).length===1)
  }
  const unknown=classify(surface().canvas,refs)
  row('Blank image rejected',unknown.kind==='unknown' && !commit(unknown,[]).length)
  const ctx=surface()
  ctx.drawImage(refs[0].image,0,0)
  ctx.drawImage(refs.find(r=>r.card.name!==refs[0].card.name).image,128,768,464,96,128,768,464,96)
  row('Mismatched name rejected',classify(ctx.canvas,refs).kind==='unknown')
  ctx.drawImage(refs[0].image,0,0)
  ctx.drawImage(refs.find(r=>r.card.name!==refs[0].card.name).image,120,912,140,28,120,912,140,28)
  row('Mismatched number rejected',classify(ctx.canvas,refs).kind==='unknown')
  return tests
}
