const {chromium}=require('playwright'),fs=require('fs');
const out='build/';
fs.mkdirSync(out,{recursive:true});
let seed=17;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const ink='#0a223b',white='#fff4cf',gold='#ffce60',sea='#037892',teal='#48c3bf',red='#fe4526',pink='#ffa755';
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const g=(t,k,extra='')=>'<g transform="'+t+'" '+extra+'>'+k+'</g>';
const path=(d,fill='none',stroke='none',w=0,attr='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+attr+'/>';
const circ=(x,y,r,c,s='none',w=0,a='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" '+a+'/>';
const grad=(id,cols,x2=0,y2=1)=>'<linearGradient id="'+id+'" x2="'+x2+'" y2="'+y2+'">'+cols.map((c,i)=>'<stop offset="'+i/(cols.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const star=(x,y,size,c=white)=>g('translate('+x+' '+y+') scale('+size+')',path('M0 -1 Q.08 -.13 .72 0 Q.08 .13 0 1 Q-.08 .13 -.72 0 Q-.08 -.13 0 -1',c));
const crest=(n,c)=>n?path('M29 22A38 38 0 1 1 -9 -37A33 33 0 0 0 29 22',c)+star(16,-14,20,c):arr(8,i=>g('rotate('+i*45+')',path('M-7 -22L0 -43L7 -22Z',c)))+circ(0,0,18,c)+circ(0,0,9,ink);
function cloud(x,y,k,c){
return g('translate('+x+' '+y+') scale('+k+')',path('M-20 0H250Q268 -4 251 -10H205C225 -44 187 -62 165 -39C151 -110 71 -84 83 -42C61 -63 32 -40 40 -21H1Q-10 -16 4 -12H38L-20 -7Q-30 -3 -20 0Z M180 -7C210 -5 207 -40 186 -40 Q170 -40 171 -25Q172 -15 183 -20Q170 -22 183 -34Q202 -36 197 -19Q197 -9 180 -7Z',c,ink,2)+path('M15 10H182M201 10H238M83 19H157M95 -44C87 -75 153 -89 153 -43Q150 -14 122 -22C104 -30 118 -59 137 -42Q120 -48 120 -36Q119 -24 136 -30', 'none',ink,3));
}
function wave(x,y,k,c,foam){
return g('translate('+x+' '+y+') scale('+k+')',path('M-96 196Q39 131 85 37C159 -99 274 -29 239 51C208 0 180 64 170 90Q149 180 384 218L364 344H-120Z',c,ink,5)+
arr(9,i=>path('M'+(-88+i*30)+' '+(205+i*5)+' Q'+(88+i*6)+' '+(120+i*4)+' '+(98+i*7)+' '+(43+i*5)+'Q'+(160+i*6)+' -56 215 7','none',i%2?ink:teal,2+i%3))+
path('M35 112Q83 69 86 17L94 30Q107 -17 151 -23L143 -34Q183 -47 215 -24Q270 -8 240 60Q245 14 222 15Q235 24 219 53Q212 21 189 49Q197 23 201 16Q172 -1 162 53Q154 42 158 31Q150 32 138 65L137 52Q121 52 117 95Q104 85 112 70Q99 79 85 111L80 94Z',foam,ink,4)+arr(12,i=>circ(70+rand()*189,rand()*90-74,2+rand()*6,foam,ink,1.5)));
}
function fin(d,lines){return path(d,'url(#fin)',ink,8)+lines.map((l,i)=>path(l,'none',i%2===0?'#a82e22':ink,i%2?3:5)).join('')}
function koi(){
const body='M367 648C295 646 214 590 231 523C248 455 343 477 467 403Q591 336 584 205Q579 164 608 127Q596 110 559 122C498 130 366 154 300 236C235 296 98 340 101 488C99 613 219 709 367 676Z';
return fin('M330 680Q430 623 413 541C405 452 560 471 648 380Q644 477 572 514Q663 470 696 435C688 578 535 661 430 670C536 661 618 698 676 791Q594 745 517 767Q417 795 330 680Z',[
'M356 669Q488 628 487 561Q500 501 586 483','M366 669Q549 634 576 557Q644 527 673 488','M362 671Q534 669 639 573','M353 673Q411 610 448 529L490 497','M361 680Q518 680 625 752','M367 685Q449 754 549 751'])+
fin('M365 303C290 229 262 166 159 184Q191 198 199 221L83 209L139 266L36 273L99 317L22 364L95 391L42 480L118 464L86 573L166 517Z',['M311 290Q243 253 185 210','M277 330L124 227','M217 370L85 289','M170 413L61 359','M161 452L78 454'])+
path(body,'url(#body)',ink,10)+
'<clipPath id="curve"><path d="'+body+'"/></clipPath><g clip-path="url(#curve)">'+
path('M634 210Q525 286 367 308C195 332 86 571 316 658L442 680L482 350Z','#ff7c39')+
arr(11,r=>arr(9,k=>g('translate('+(78+44*k+(r%2)*21)+' '+(240+r*36)+') rotate('+(k*7-63)+')',path('M-24 -9Q-24 26 0 31Q22 24 24 -9Q0 -30 -24 -9Z',k+r>12?'#ffc665':(rand()>.55?'#fc4424':'#ed291e'),ink,3)+path('M-17 2Q-6 28 10 15Q-8 17 -17 2',gold))))+
path('M594 282C502 299 482 387 337 421C126 463 194 624 383 668L475 696L625 426Z',white,ink,7)+arr(12,i=>path('M'+(242+i*23)+' '+(453-i*11)+'q37 12 44 70','none','#b15c38',3))+
path('M66 330Q158 270 205 298L152 397L121 431L83 517Z','#a31626')+'</g>'+
path('M368 652Q197 683 138 523Q180 670 367 672Z',gold)+
fin('M422 353Q403 427 343 478Q320 540 351 575Q361 542 390 524C360 577 389 606 426 629C415 561 488 555 502 469Q509 377 422 353Z',['M442 389Q476 463 402 577','M434 387Q427 494 371 524','M457 398Q512 454 437 558','M426 385Q381 423 357 518'])+
path('M273 293C274 187 435 116 563 115Q620 91 625 123L605 158L627 157Q655 189 586 207C589 327 504 389 435 402Q310 415 273 293Z','url(#head)',ink,9)+
path('M290 263Q404 229 430 122Q351 179 304 145Q320 191 298 196L210 188Q219 222 290 263Z',red,ink,7)+
path('M607 187Q540 259 481 288Q441 364 350 349Q426 419 531 338Q570 313 581 200Z',white,ink,5)+
path('M343 239Q276 300 373 355Q453 405 498 265Q445 316 382 307Q344 298 343 239Z','#ba1724',ink,6)+
path('M353 255Q283 257 218 325Q277 304 311 327L211 424Q367 391 393 284Z','url(#fin)',ink,7)+
path('M365 282L266 362L355 308L281 390L380 321Z',red)+
path('M461 184Q520 135 576 137Q535 141 515 199Q478 257 427 243L379 210Z',ink)+
circ(465,206,40,gold,ink,8)+circ(474,200,26,ink)+circ(480,190,10,white)+circ(461,218,5,white)+
path('M346 188Q472 98 536 135Q476 122 428 197Q340 244 250 131Q313 174 346 165L316 112Q352 146 403 142Z',gold,ink,6)+
path('M579 126Q570 151 598 162Q545 172 542 193Q563 185 601 190M509 246L532 218L524 249L486 279Z',ink,ink,4)+
path('M607 157Q678 165 647 281C619 381 455 314 550 240C497 317 590 350 630 277Q670 202 604 179Z',gold,ink,5)+
path('M566 125C544 53 417 88 339 96Q256 106 249 49Q268 91 361 77C468 56 574 49 583 121Z',gold,ink,5)+
arr(7,i=>circ(360+rand()*50,227+rand()*56,2+rand()*4,gold));
}
function bird(){return g('translate(15 -24)',arr(13,i=>g('rotate('+(-50+i*6)+' 345 415)',path('M330 450Q286 252 405 '+(45+Math.abs(i-7)*30)+'Q426 325 378 463Z',i%2?white:'#f6bf67',ink,6)))+
arr(11,i=>g('rotate('+(-10+i*6)+' 377 430)',path('M310 439Q254 301 '+(57+i*5)+' 320Q157 408 350 489Z',i%2?teal:sea,ink,6)))+
arr(7,i=>g('rotate('+(-27+i*9)+' 314 476)',path('M360 407Q190 651 60 690Q285 673 400 463Z',i%2?red:gold,ink,6)))+
path('M191 523C221 352 461 433 469 312Q467 154 561 190L685 269L566 257C529 270 591 451 439 488Q335 536 191 523Z',white,ink,9)+path('M452 242Q512 103 590 218L548 225L538 214Z',red,ink,6)+path('M475 235L536 215L582 214L685 269L572 254L550 247Z',gold,ink,6)+circ(542,231,15,ink)+circ(546,227,5,white)+
arr(15,i=>g('rotate('+(-64+i*6)+' 370 436)',path('M365 425Q480 548 628 '+(681-i*10)+'Q471 681 365 498Z',i%3===0?gold:white,ink,7)))+
arr(7,i=>g('rotate('+(i*9-20)+' 275 478)',path('M275 482Q423 434 420 361Q334 361 275 482Z',i%2?teal:sea,ink,4))));}
function design(b,n){
seed=561+b;
return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1008"><defs>'+
grad('sky',b?['#180f41','#683286','#ee6e93','#fece81']:['#07132e','#005780','#2eb7b6','#7bdabb'])+
grad('body',['#fe941e','#ff290c','#b62226'],.5,.5)+grad('fin',[white,gold,'#fd631b','#df1a19'],.6,.4)+grad('head',['#ff9738','#fa2612','#b1182c'],.7,.7)+grad('foil',['#82613c','#fbc85f','#fffec0','#ed9b47','#fdf1a1','#aff8da','#faf3d3','#a75c2a','#ffe99a'],.3,1)+
'<clipPath id="frame"><rect x="28" y="28" width="664" height="952" rx="19"/></clipPath></defs>'+
'<rect width="720" height="1008" fill="'+ink+'"/><rect x="14" y="14" width="692" height="980" rx="34" fill="url(#foil)"/><g clip-path="url(#frame)"><rect width="720" height="1008" fill="url(#sky)"/>'+
g('translate(306 328)',arr(54,i=>g('rotate('+i*360/54+')',path('M0 0L-10 -620H10Z',white,'none',0,'opacity=".16"')))+circ(0,0,237,'none',gold,2)+circ(0,0,231,'none',gold,2,'stroke-dasharray="4 8"')+circ(0,0,206,b?'#fff7d8':'#ffb73b',gold,7)+arr(34,i=>path('M-200 '+(i*11-162)+'h400','none',red,2,'opacity=".22"')))+
arr(183,i=>circ(rand()*720,rand()*657,rand()*2.2,white))+
cloud(-44,204,1,white)+cloud(480,370,.94,gold)+cloud(33,422,.71,gold)+cloud(480,93,.48,white)+
wave(-32,521,1.12,sea,white)+g("translate(740 478) scale(-1 1)",wave(0,0,1,sea,white))+wave(480,582,1,sea,white)+
(b?bird():koi())+
wave(-67,638,1.24,sea,white)+wave(580,695,.85,ink,white)+wave(360,757,.7,sea,teal)+
[[125,125,28],[208,74,15],[51,378,22],[644,337,32],[607,422,12],[250,551,18],[482,667,28],[587,590,17],[89,562,14],[314,96,11],[687,538,19],[273,402,25],[478,452,17]].map(a=>star(...a)).join('')+
path('M0 690L65 757H262L360 717L458 757H655L720 690V1008H0Z',ink,'url(#foil)',11)+path('M24 744L62 775H267L360 739L453 775H658L696 744M38 884H682','none',gold,3)+
star(360,742,20,gold)+star(319,751,9,gold)+star(401,751,9,gold)+
arr(2,i=>g(i?'translate(720 0) scale(-1 1)':'',path('M36 135V36H167L127 55L86 57L46 98L46 157ZM46 858L82 858L52 824ZM47 902H89L47 942Z',gold)+path('M56 217V102L97 65H175M47 173V691M46 960H674','none',gold,2)+star(68,69,19,white)+star(56,220,11,gold)+star(68,814,19,gold)))+
circ(360,932,60,ink,gold,4)+circ(360,932,51,'none',gold,2)+g('translate(360 932)',crest(n,gold))+'</g></svg>';
}
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',chromiumSandbox:true,headless:true});
try{
const p=await browser.newPage();
const font=fs.readFileSync(require.resolve('@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2')).toString('base64');
for(let b of [0,1])for(let n of [0,1]){
const data=await p.evaluate(async({svg,font,b})=>{
let fam=new FontFace('fraunces','url(data:font/woff2;base64,'+font+')',{weight:'100 900'});document.fonts.add(await fam.load());
const img=new Image();img.src='data:image/svg+xml;base64,'+btoa(svg);await img.decode();
const c=document.createElement('canvas');c.width=720;c.height=1008;
const ctx=c.getContext('2d');ctx.drawImage(img,0,0);ctx.textAlign='center';
ctx.fillStyle='#fff7d0';ctx.font='650 87px fraunces';ctx.fillText(b?'Veilwing':'Sunwake',360,855);
ctx.fillStyle='#ffdb82';ctx.font='bold 21px sans-serif';ctx.letterSpacing='3px';ctx.fillText(b?'062 / 096':'018 / 096',190,934);ctx.fillText(b?'A I R':'T I D E',530,934);
const d=ctx.getImageData(0,0,720,1008);
let seed=7;for(let i=0;i<d.data.length;i+=4){const v=(.5-((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296))*25;for(let j=0;j<3;j++)d.data[i+j]+=v}
ctx.putImageData(d,0,0);return c.toDataURL('image/jpeg',.93).split(',')[1]
},{svg:design(b,n),font,b});fs.writeFileSync(out+(b?'veilwing':'sunwake')+(n?'-moon':'-sun')+'.jpg',Buffer.from(data,'base64'))
}
}finally{await browser.close()}
})()
