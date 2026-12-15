// Product posters for the gallery atlas. Figures come from dist/shots.
import {readFileSync, writeFileSync} from 'node:fs'
const out = new URL('./covers/',import.meta.url)
const mono = 'font-family="Menlo,Consolas,monospace"'
const text = (x,y,size,s,color='#f6fbff',extra='') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${s}</text>`
const rect = (x,y,w,h,fill,rx=0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`
const bold='font-weight="700"'
const end='text-anchor="end"'
function frame(accent,base,inner,content){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="508" viewBox="0 0 1024 508" font-family="Arial,PingFang SC,Microsoft YaHei,sans-serif">
  <defs>
    <radialGradient id="a" cx="26%" cy="45%" r="76%"><stop stop-color="${inner}"/><stop offset="1" stop-color="${base}"/></radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 48V0H48" fill="none" stroke="${accent}" stroke-opacity=".15"/></pattern>
    <filter id="b" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="shadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="-8" dy="16" stdDeviation="20" flood-color="#000" flood-opacity=".74"/></filter>
  </defs>
  ${rect(0,0,1024,508,'url(#a)')}${rect(0,0,1024,508,'url(#grid)')}
  ${content.trim()}
  <path d="M32 62V32H62M962 476H992V446" fill="none" stroke="${accent}" opacity=".6" stroke-width="2"/>
  </svg>`
}
function wing(zh){
  const mint='#55ffcf'
  const shot=readFileSync(new URL('../dist/shots/wing-detail-'+(zh?'zh':'en')+'.webp',import.meta.url)).toString('base64')
  return frame(mint,'#030d16','#175052',`
    <defs><linearGradient id="rim"><stop stop-color="#c6ffff"/><stop offset=".25" stop-color="#62827f"/><stop offset=".8" stop-color="#1a3334"/><stop offset="1" stop-color="#91c6cc"/></linearGradient></defs>
    <g transform="rotate(-10 295 254)" filter="url(#shadow)">
      <rect x="91" y="-63" width="412" height="930" rx="58" fill="#020404" stroke="url(#rim)" stroke-width="7"/>
      <image x="102" y="-64" width="390" height="845" href="data:image/webp;base64,${shot}"/>
      ${rect(82,128,7,66,'#7ea6ab',3)}${rect(82,209,7,66,'#7ea6ab',3)}
    </g>
    <circle cx="580" cy="144" r="12" fill="${mint}" filter="url(#b)"/><circle cx="580" cy="144" r="7" fill="${mint}"/>
    ${text(604,153,26,'NVDA  /  14 DEC 26',mint,mono+' '+bold+' letter-spacing="2"')}
    ${text(565,269,120,'123.62','#f5fbff',bold+' letter-spacing="-6"')}
    ${rect(575,317,346,12,'#415159',5)}${rect(799,317,73,12,mint)}
    <circle cx="592" cy="323" r="18" fill="white" filter="url(#b)"/><circle cx="592" cy="323" r="13" fill="white"/>
    ${text(574,385,31,zh?'估值区间':'Value zone','#d1e4ee')}${text(920,385,32,'185 – 205',mint,bold+' '+end)}`)
}
function cart(zh){
  const lime='#c6ff54',ink='#152009'
  let bars=''
  for(let x=194,n=0;x<450;n++){
    const w=[4,9,3,2,5,2,7,4,2,2][n%10]
    bars+=rect(x,316,w,62,ink)
    x+=w+3+n%4
  }
  return frame(lime,'#091008','#354c1b',`
    <g transform="rotate(-9 322 254)" filter="url(#shadow)">
      <path fill="${lime}" d="M155 42H489V466l-33-17-34 17-33-17-34 17-33-17-33 17-34-17-33 17-34-17-33 17Z"/>
      ${text(194,123,26,zh?'椰子水':'COCONUT WATER',ink,mono+' '+bold+' letter-spacing="2"')}
      <path stroke="${ink}" stroke-width="2" stroke-dasharray="6 6" d="M194 147H450"/>
      ${text(185,285,167,'1L',ink,bold+' letter-spacing="-12"')}${bars}
    </g>
    ${text(555,111,zh?28:24,zh?'Coles 每件便宜':'COLES · LESS PER UNIT',lime,mono+' '+bold)}
    ${text(546,245,140,'$0.20','#fbfff6',bold+' letter-spacing="-8"')}
    ${rect(554,279,365,1,'#556644')}${rect(554,341,365,1,'#556644')}
    ${text(554,324,34,'Coles')}${text(919,324,36,'$3.30',lime,end+' '+bold)}
    ${text(554,385,34,'Woolworths')}${text(919,385,36,'$3.50','white',end+' '+bold)}
    ${text(554,423,21,zh?'Woolworths 买两件时的单价':'Woolworths price when buying two','#cbd8b8')}`)
}
function scan(zh){
  const amber='#ffad59'
  let radar='',rows=''
  for(let r=56;r<320;r+=56)radar+=`<circle cx="239" cy="254" r="${r}" stroke="#ffc581" stroke-opacity=".4" fill="none" stroke-width="1.5"/>`
  for(const [x,y] of [[152,148],[102,307],[271,354],[294,180]]){
    radar+=`<circle cx="${x}" cy="${y}" r="15" fill="#ff7204" filter="url(#b)"/><circle cx="${x}" cy="${y}" r="8" fill="${x===102?'#ff686a':amber}"/>`
  }
  const table=[['QQQ','631.80','−1.4%'],['NVDA','123.62','−3.1%'],['GOOG','263.04','−0.7%']]
  for(const [i,[symbol,price,delta]] of table.entries()){
    const y=270+i*65,c=i===1?amber:'#fffcf7'
    rows+=rect(351,y-46,539,1,'#664135')+text(368,y,35,symbol,c,mono+' '+bold)+text(673,y,35,price,c,mono+' '+end)+text(872,y,35,delta,'#ff9682',mono+' '+end)
  }
  return frame(amber,'#140c10','#8d3411',`
    <defs><linearGradient id="mail" x2="1" y2="1"><stop stop-color="#39221c"/><stop offset="1" stop-color="#0f0b10"/></linearGradient>
    <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#ff7516" stop-opacity="0"/><stop offset="1" stop-color="#ff9b30" stop-opacity=".7"/></linearGradient></defs>
    ${radar}<path d="M239 254L266 -48H763Z" fill="url(#beam)"/><path d="M239 254L763 -48" stroke="#ffcb82" stroke-width="3"/>
    <rect x="326" y="66" width="590" height="376" rx="17" fill="url(#mail)" stroke="#b27e60" stroke-width="2" filter="url(#shadow)"/>
    <path d="M359 104h40v30h-40ZM359 106l20 15 20-15" stroke="${amber}" stroke-width="3" fill="none" stroke-linejoin="round"/>
    ${text(417,132,36,zh?'尾盘简报':'Closing report','white',bold)}${text(875,130,24,'14 DEC 26',amber,mono+' '+end)}
    ${text(368,202,26,zh?'代码':'Ticker','#d9bcae')}${text(673,202,26,zh?'收盘':'Close','#d9bcae',end)}${text(872,202,26,zh?'涨跌':'Change','#d9bcae',end)}
    ${rect(351,289,539,65,'#492716')}${rect(351,289,6,65,amber)}${rows}`)
}
for(const [key,make] of Object.entries({wing,cart,scan}))
  for(const zh of [false,true])writeFileSync(new URL(key+(zh?'-zh':'')+'.svg',out),make(zh))
