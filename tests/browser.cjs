const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const {chromium} = require('playwright')
const base=process.env.BASE_URL || 'http://127.0.0.1:46231/'
const dir=process.env.EVIDENCE

async function verify(browser,width,height) {
  const mobile=width===390
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('blob:'))errors.push(r.url())})
  const $=selector=>page.locator(selector)
  const click=sel=>mobile?$(sel).tap():$(sel).click()
  const status=async text=>assert.match(await $('#status').innerText(),text)
  const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && (!document.querySelector('dialog').open||document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth)), 'overflow')
  async function snap(label){
    await fits()
    if(dir)await page.waitForTimeout(135)
    if(dir) await page.screenshot({path:dir+'/'+width+'-'+label+'.png'})
  }
  async function download(sel){
    const [file]=await Promise.all([page.waitForEvent('download'),click(sel)])
    const buffer=await fs.readFile(await file.path())
    if(dir && !file.suggestedFilename().endsWith('.jpg'))await fs.writeFile(dir+'/'+width+'-'+file.suggestedFilename(),buffer)
    return buffer
  }
  function upload(buffer,name='sample.png',mimeType='image/png'){
    return $('#file').setInputFiles({name,mimeType,buffer})
  }
  async function edit(action){
    const png=await page.evaluate(action=>{
      const source=document.querySelector('#image')
      const c=document.createElement('canvas')
      c.width=action==='square'?500:action==='resize'?540:720
      c.height=action==='square'?500:action==='resize'?756:1008
      const ctx=c.getContext('2d')
      if(action!=='blank')ctx.drawImage(source,0,0,c.width,c.height)
      ctx.fillStyle='#f2ebce'
      if(action==='mask')ctx.fillRect(300,883,121,107)
      if(action==='scratch')ctx.fillRect(351,888,16,75)
      if(action==='title')ctx.fillRect(110,771,500,98)
      return c.toDataURL().split(',')[1]
    },action)
    return Buffer.from(png,'base64')
  }
  async function drag(dy){
    const box=await $('#grip span').boundingBox()
    const x=box.x+box.width/2,y=box.y+box.height/2
    if(!mobile) {
      await page.mouse.move(x,y);await page.mouse.down()
      await page.mouse.move(x,y+dy,{steps:8});await page.mouse.up()
    }else{
      const cdp=await context.newCDPSession(page)
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
      await send('touchStart',[{x,y}])
      for(let i=1;i<=8;i++){
        await page.waitForTimeout(25)
        await send('touchMove',[{x,y:y+dy*i/8}])
      }
      await page.waitForTimeout(130)
      await send('touchEnd',[])
      await cdp.detach()
    }
  }
  page.setDefaultTimeout(4500)
  try{
    await page.goto(base)
    await $('#reveal').waitFor()
    await page.waitForTimeout(800)
    await status(/Held for review/)
    assert(await page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);return new Set(ids).size===ids.length}))
    await snap('entry')
    const phase=()=>page.evaluate(()=>getComputedStyle(document.querySelector('.beam'),'::after').top)
    const start=await phase()
    await page.waitForTimeout(5000)
    assert.notEqual(await phase(),start)
    await snap('five')
    await click('#motion')
    assert.equal(await $('#motion').getAttribute('aria-label'),'Resume motion')
    assert(await page.evaluate(()=>document.getAnimations().every(a=>a.playState==='paused')))
    await click('#motion')
    await click('#inspect');await snap('review');await click('#rescan')
    await status(/Daybreak matched/)
    await $('#add:enabled').waitFor()
    await click('#inspect');await snap('compare');await click('#rescan')
    await drag(-180);await status(/No reliable match/);await snap('cropped')
    assert.equal(await $('#add').count(),0)
    await click('#reveal');await $("#add:enabled").waitFor()
    await drag(-Math.round((await $('.holder').boundingBox()).height*.14))
    await status(/Held for review/)
    await drag(110);await status(/Daybreak matched/)
    await $('#grip').press('Home');await status(/No reliable match/)
    await $('#grip').press('End');await status(/Daybreak matched/)
    await $('#grip').press('PageUp');await status(/Held for review/)
    await $('#grip').press('ArrowDown')
    await click('#reveal');await $('#add:enabled').waitFor()
    await snap('revealed')
    await $('#add').dblclick()
    if(await $('dialog').isVisible())await click('#dismiss')
    await status(/5 → 6/)
    await snap('added')
    await click('#view');await snap('inventory')
    const csv=(await download('#export')).toString()
    assert(csv.includes('DB-018,Sunwake,Daybreak,5,1,6,20.00'))
    assert(csv.includes('MF-018,Sunwake,Moonfall,2,0,2,7.00'))
    await page.keyboard.press('Escape')
    await page.reload()
    await click('#reveal')
    await status(/5 → 6/)
    assert.equal(await $('#add').count(),0)
    await click('#inventory');await click('#resetStock');await click('#dismiss')
    await status(/Ready to add/)
    await click('#prev');await click('#next')
    await $('#reveal').dblclick()
    await $('#add:enabled').waitFor()
    await status(/Ready to add/)
    for(const [sku,set] of [['MF-062','Moonfall'],['MF-018','Moonfall'],['DB-062','Daybreak'],['DB-018','Daybreak']]){
      await click('#next')
      await status(/Held for review/)
      await click('#reveal')
      await $('#add:enabled').waitFor()
      await status(new RegExp(set+' matched'))
      assert((await $('#add').innerText()).includes(sku))
      if(sku==='MF-062')await snap('other')
    }
    const sample=await download('#download')
    const edits={}
    for (const action of ['square','blank','mask','scratch','title','resize'])edits[action]=await edit(action)
    await click('#upload');await snap('upload')
    await upload(Buffer.from('wrong'),'bad.txt','text/plain')
    await $('#error').filter({hasText:'Choose'}).waitFor()
    await upload(Buffer.from('corrupt'))
    await $('#error').filter({hasText:'read'}).waitFor()
    await upload(Buffer.alloc(8000001))
    await $('#error').filter({hasText:'Choose'}).waitFor()
    await upload(edits.square)
    await $('#error').filter({hasText:'portrait'}).waitFor()
    await snap('bad-file')
    await upload(edits.blank)
    await $('#retry').waitFor()
    await status(/No reliable match/)
    await snap('unknown')
    await click('#retry');await upload(edits.title)
    await $('dialog').waitFor({state:'hidden'})
    await status(/No reliable match/)
    await click('#sample')
    await click('#upload');await upload(edits.mask)
    await $('#retry').waitFor()
    await status(/Held for review/)
    await snap('masked')
    await click('#inspect');await snap('masked-review')
    await click('#rescan');await upload(edits.scratch)
    await $('dialog').waitFor({state:'hidden'})
    await status(/Held for review/)
    await click('#retry');await upload(edits.resize)
    await $('dialog').waitFor({state:'hidden'})
    await status(/Daybreak matched/)
    await click('#upload');await upload(sample,'veilwing-moon.jpg','image/jpeg')
    await $('dialog').waitFor({state:'hidden'})
    await status(/Daybreak matched/)
    await click('#add');await status(/5 → 6/)
    await click('#qa');await snap('qa')
    await click('#again')
    const report=JSON.parse(await download('#report'))
    assert(report.length===23&&report.every(t=>t.pass))
    await click('#dismiss')
    await click('#inventory')
    assert.equal((await download('#export')).toString(),csv)
    await click('#resetStock');await click('#dismiss')
    await click('#method');await snap('method')
    assert.equal(await $('#content a').getAttribute('href'),'https://tcgscardsshop.com/careers/software-development-qa-intern')
    assert.equal(await $('#intro a').getAttribute('href'),'https://tcgscardsshop.com/sell-your-cards')
    await click('#dismiss')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.reload();await $('#reveal').waitFor()
    assert(await page.evaluate(()=>document.getAnimations().every(a=>a.playState==='paused')))
    await click('#reveal');await $('#add:enabled').waitFor()
    await status(/Ready to add/)
    assert.deepEqual(errors,[])
    console.log(width+'×'+height+': PASS • scan, review, keyboard, drag, add, repeat, reload, all SKUs, edited uploads, recovery, exports, pause and reduced motion. Zero console or page errors.')
  }finally{await context.close()}
}

;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',chromiumSandbox:true,headless:true})
  try {
    await Promise.all([verify(browser,1440,900),verify(browser,390,844)])
    const page=await browser.newPage()
    await page.goto(base)
    await page.waitForSelector('#reveal')
    for(const width of [320,360,375,381,414,540,640,768,820,821,900,1000,1001,1150,1151,1280,1920]){
      await page.setViewportSize({width,height:800})
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' overflow')
    }
    console.log('PASS • responsive widths 320–1920')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
