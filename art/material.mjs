// Optional material authoring step. Run once with node art/material.mjs (requires cwebp).
// Four architectural elevations. Red stores lamp intensity, green stores neon,
// Blue carries the silhouette at left, with the vehicle lights in the top right.
import {execFileSync} from 'node:child_process'
const rgb=Buffer.alloc(512*512*3)
// Rasterise simple outlines at build time. Keep the negative space at the elbows.
function contour(points){
  for(let y=0;y<512;y++){
    const xs=[]
    for(let i=0;i<points.length;i+=2){
      const j=(i+2)%points.length
      const a=points[i+1],b=points[j+1]
      if((a>y)!==(b>y))xs.push(points[i]+(points[j]-points[i])*(y-a)/(b-a))
    }
    xs.sort((a,b)=>a-b)
    for(let i=0;i<xs.length;i+=2)
      for(let x=Math.round(xs[i]);x<xs[i+1];x++)rgb[(y*512+x)*3+2]=255
  }
}
// Original hooded traveller, with an asymmetrical split coat in the wind.
contour([96,72,101,48,105,25,117,11,131,3,148,17,155,31,158,58,162,74,132,108])
contour([87,58,122,78,168,58,182,87,168,146,164,180,174,215,143,226,82,218,92,180,88,146,74,91])
for(const s of [-1,1]){
  const side=points=>contour(points.map((v,i)=>i%2?v:128+v*s))
  side([22,72,61,82,72,95,77,146,81,172,89,221,86,228,89,252,77,264,68,247,65,230,53,196,55,171,46,135])
  side([-5,220,44,220,49,261,54,310,53,338,63,371,61,400,66,475,81,495,81,511,36,511,33,458,20,399,18,371,2,294])
}
contour([96,179,160,179,177,231,196,284,226,318,254,335,208,333,229,359,175,347,146,334,130,310,83,410,82,382,42,389,70,294,84,228])
// Shade a fine rim into the silhouette so it stays readable even at phone sizes.
const outline=Buffer.from(rgb)
for(let y=0;y<512;y++)for(let x=0;x<256;x++){
  const i=3*(y*512+x)+2
  if(!outline[i])continue
  let level=134
  for(const span of [8,4]){
    if(!outline[i-span*3]||!outline[i+span*3]||!outline[i-span*1536]||!outline[i+span*1536])level+=60
  }
  rgb[i]=level
}
// Baked light scattering in a 6.4 x 1.6 metre rectangle; the chassis is rendered in 3D.
for(let y=0;y<64;y++)for(let x=0;x<256;x++){
  const dx=x-152,dy=y-27
  const tail=Math.exp(-Math.abs(dy)*.56+Math.min(0,dx)*.019)*(dx<0?1:0)
  const head=Math.exp(-Math.abs(dy)*.75-Math.abs(x-208)*.068)
  const pools=Math.exp(-.16*Math.hypot(dx,dy))+.85*Math.exp(-.19*Math.hypot(x-208,dy))
  rgb[3*(y*512+256+x)+2]=Math.min(255,12*Math.round(18*(tail+head+pools)))
}
let state=37
const random=()=> (state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
function paint(x,y,w,h,r,g=0){
  for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++){
    const i=(512*v+u)*3
    rgb[i]=r;rgb[i+1]=g
  }
}
function strip(x,y,w,h,power=255){
  for(let i=6;i>0;i--)paint(x-i,y,w+i*2,h,8,Math.round(power*.43/(i+1)))
  paint(x,y,w,h,90,power)
}
for(let j=0;j<4;j++){
  const start=j*128
  // Each 4 x 8 texel bay has its own light schedule in the shader.
  for(let y=0;y<512;y+=8){
    const level=random()
    for(let x=4;x<124;x+=4){
      const value=random()+level*.48
      const lum=value<.83?4:value<1.08?58:value<1.23?146:248
      const w=(x%16===0&&j===1)?2:3
      paint(start+x,y+1,w,5,lum)
      paint(start+x,y+1,w,1,lum>>1)
      paint(start+x,y+5,w,1,lum>>2)
      if(x%8===0)paint(start+x+3,y,1,8,0,4)
    }
    if(level<.13)paint(start+3,y,122,7,3,13)
    if(j===1&&y%40===0)paint(start+2,y,124,1,36,160)
  }
  for(const x of [2,32,64,96,124])paint(start+x,4,2,500,2,10)
  paint(start+2,2,124,2,65,185)
  if(!j){
    for(const x of [8,12,116])strip(x,3,2,378)
    for(let y=12;y<120;y+=6)paint(24,y,80,1,12,146)
    for(let y=143;y<389;y+=66)paint(20,y,86,2,4,48)
    strip(20,127,88,1)
  }else if(j===1){
    strip(144,68,4,376,210)
    strip(234,5,3,235)
    for(let y=64;y<180;y+=20)paint(157,y,65,2,4,80)
  }else if(j===2){
    for(const x of [267,283,350,366])strip(x,5,2,135,180)
    for(let y=212;y<400;y+=14)paint(298,y,5,6,40,155)
    // Split illuminated fins and an asymmetric mechanical crown.
    for(const x of [302,308,336])strip(x,4,2,62,210)
    strip(303,80,2,278,180)
    strip(310,80,4,144)
    for(let y=80;y<203;y+=14)paint(314,y,6+(y%17),2,105,198)
    for(let y=245;y<340;y+=8)paint(322,y,9,2,0,159)
  }else{
    for(let y=4;y<196;y+=13)paint(390,y,114,2,32,135)
    strip(463,209,3,270)
    strip(475,209,2,270)
  }
}
const input=Buffer.concat([Buffer.from('P6\n512 512\n255\n'),rgb])
execFileSync('cwebp',['-quiet','-lossless','-m','6','-o','dist/material.webp','--','-'],{input})
