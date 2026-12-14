// Build-time tool: writes the three project covers as SVG (1024 x 508).
// Render them to WebP with art/covers.py (headless Chrome + Pillow), or any
// rasteriser that supports SVG filters. The gallery expects equal sizes.
import {mkdirSync, writeFileSync} from 'node:fs'

const W = 1024, H = 508
const mono = 'font-family="SFMono-Regular,Consolas,monospace"'
const glow = (id, r) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
const svg = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`
// Deterministic pseudo-random numbers so rebuilding gives the same pictures.
let seed = 7
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647

function floor(color, horizon = 330) {
  let lines = ''
  for (let i = -14; i <= 14; i++) lines += `<path d="M${W / 2 + i * 22} ${horizon}L${W / 2 + i * 150} ${H}"/>`
  for (let k = 0; k < 9; k++) {
    const y = horizon + (H - horizon) * Math.pow(k / 8, 1.8)
    lines += `<path d="M0 ${y.toFixed(1)}H${W}"/>`
  }
  return `<g stroke="${color}" stroke-width="1" opacity=".22">${lines}</g>`
}

function wing() {
  seed = 11
  const teal = '#3DF5C8', blue = '#2A6F97'
  let rows = '', feathers = ''
  for (let r = 0; r < 6; r++) {
    const y = 150 + r * 52
    let spark = ''
    for (let n = 0; n < 9; n++) spark += (n ? 'L' : 'M') + (316 + n * 9) + ' ' + (y + 14 - rand() * 22).toFixed(1)
    const up = rand() > .3
    rows += `<rect x="198" y="${y - 18}" width="92" height="10" rx="3" fill="#cfe9ff" opacity=".75"/>`
      + `<rect x="198" y="${y}" width="56" height="7" rx="3" fill="#5f7f99"/>`
      + `<path d="${spark}" fill="none" stroke="${up ? teal : '#ff4f6d'}" stroke-width="2.5"/>`
      + `<rect x="${410 - 58}" y="${y - 16}" width="56" height="24" rx="5" fill="${up ? teal : '#ff4f6d'}" opacity=".9"/>`
  }
  for (let f = 0; f < 11; f++) {
    const a = -0.95 + f * 0.13, len = 470 - f * 22
    const x0 = 430, y0 = 300 - f * 4
    const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len * .72
    const cx = x0 + Math.cos(a - .35) * len * .55, cy = y0 + Math.sin(a - .35) * len * .55
    feathers += `<path d="M${x0} ${y0}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="url(#feather)" stroke-width="${(15 - f).toFixed(1)}" stroke-linecap="round" fill="none" opacity="${(1 - f * .055).toFixed(2)}"/>`
  }
  const defs = glow('g', 7) + glow('soft', 18)
    + `<radialGradient id="bg" cx="62%" cy="38%" r="80%"><stop offset="0" stop-color="#15384a"/><stop offset=".55" stop-color="#0b1620"/><stop offset="1" stop-color="#04080c"/></radialGradient>`
    + `<linearGradient id="feather" x1="0" x2="1"><stop offset="0" stop-color="${blue}"/><stop offset=".6" stop-color="${teal}"/><stop offset="1" stop-color="#eafffa"/></linearGradient>`
  return svg(defs, `<rect width="${W}" height="${H}" fill="url(#bg)"/>${floor(teal)}`
    + `<g filter="url(#soft)" opacity=".55">${feathers}</g><g filter="url(#g)">${feathers}</g>`
    + `<g transform="rotate(-6 300 260)"><rect x="170" y="70" width="268" height="400" rx="34" fill="#071017" stroke="${teal}" stroke-width="3" filter="url(#g)"/>`
    + `<rect x="262" y="88" width="84" height="12" rx="6" fill="#1b2d3a"/>`
    + `<text x="198" y="124" fill="${teal}" font-size="15" font-weight="bold" letter-spacing="3" ${mono}>WATCHLIST</text>`
    + `<circle cx="402" cy="119" r="6" fill="${teal}" filter="url(#g)"/>${rows}</g>`
    + `<text x="${W - 150}" y="${H - 84}" fill="${teal}" font-size="18" letter-spacing="6" text-anchor="end" ${mono}>TICKERWING // LIVE</text>`)
}

function scan() {
  seed = 23
  const orange = '#FF8A1F', red = '#FF2E63'
  let cells = '', blips = ''
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++) {
      const v = rand()
      const fill = v > .955 ? red : v > .9 ? orange : '#2a1a22'
      cells += `<rect x="${110 + c * 46}" y="${70 + r * 38}" width="38" height="30" fill="${fill}"${fill === '#2a1a22' ? '' : ' filter="url(#g)"'}/>`
    }
  for (let b = 0; b < 9; b++) {
    const a = rand() * Math.PI * 2, d = 40 + rand() * 150
    blips += `<circle cx="${(770 + Math.cos(a) * d).toFixed(1)}" cy="${(250 + Math.sin(a) * d).toFixed(1)}" r="${b % 3 ? 4 : 7}" fill="${b % 4 ? orange : red}" filter="url(#g)"/>`
  }
  let rings = ''
  for (let k = 1; k <= 4; k++) rings += `<circle cx="770" cy="250" r="${k * 50}" fill="none" stroke="${orange}" stroke-width="${k === 4 ? 2.5 : 1}" opacity="${k === 4 ? .9 : .35}"/>`
  const labels = ['8-K', 'ATM', 'DIL', 'TRD', 'OPT', 'PE', 'VOL', 'EPS', 'CTA'].map((t, i) => `<text x="${129 + i * 46}" y="56" fill="#d9b9a8" font-size="12" text-anchor="middle" ${mono}>${t}</text>`).join('')
  const defs = glow('g', 6)
    + `<radialGradient id="bg" cx="75%" cy="45%" r="75%"><stop offset="0" stop-color="#3a1420"/><stop offset=".6" stop-color="#140d12"/><stop offset="1" stop-color="#07050a"/></radialGradient>`
    + `<linearGradient id="sweep" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${orange}" stop-opacity="0"/><stop offset="1" stop-color="${orange}" stop-opacity=".55"/></linearGradient>`
    + `<linearGradient id="line" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${orange}" stop-opacity="0"/><stop offset=".5" stop-color="${orange}" stop-opacity=".5"/><stop offset="1" stop-color="${orange}" stop-opacity="0"/></linearGradient>`
  return svg(defs, `<rect width="${W}" height="${H}" fill="url(#bg)"/>${floor(red, 400)}${labels}${cells}`
    + `<rect x="90" y="214" width="440" height="44" fill="url(#line)"/><path d="M90 236H530" stroke="${orange}" stroke-width="2" filter="url(#g)"/>`
    + `${rings}<path d="M770 250L970 250A200 200 0 0 0 911 108Z" fill="url(#sweep)" transform="rotate(-18 770 250)"/>`
    + `<path d="M770 250L960 188" stroke="${orange}" stroke-width="3" filter="url(#g)"/>${blips}`
    + `<text x="${W - 150}" y="${H - 84}" fill="${orange}" font-size="18" letter-spacing="6" text-anchor="end" ${mono}>SCAN // PRE-MARKET</text>`)
}

function cart() {
  seed = 5
  const lime = '#C6FF3D', pink = '#FF4F6D'
  let chart = '', y = 150
  for (let n = 0; n <= 24; n++) {
    y += (rand() - .27) * 18
    chart += (n ? 'L' : 'M') + (560 + n * 17) + ' ' + y.toFixed(1)
  }
  const cartPath = 'M90 150h70l52 190h250l44-150H190'
  const defs = glow('g', 6) + glow('soft', 16)
    + `<radialGradient id="bg" cx="40%" cy="40%" r="80%"><stop offset="0" stop-color="#26301a"/><stop offset=".55" stop-color="#111417"/><stop offset="1" stop-color="#06070a"/></radialGradient>`
  const tag = (x, y, rot, color, top, big, strike) => `<g transform="rotate(${rot} ${x} ${y})">`
    + `<path d="M${x} ${y}h170l26 32-26 32H${x}Z" fill="#0d1012" stroke="${color}" stroke-width="3" filter="url(#g)"/>`
    + `<circle cx="${x + 172}" cy="${y + 32}" r="6" fill="none" stroke="${color}" stroke-width="2.5"/>`
    + `<text x="${x + 16}" y="${y + 24}" fill="#9aa3ab" font-size="13" letter-spacing="2" ${mono}>${top}</text>`
    + `<text x="${x + 16}" y="${y + 50}" fill="${color}" font-size="22" font-weight="bold" ${mono}>${big}</text>`
    + (strike ? `<path d="M${x + 12} ${y + 43}h${148}" stroke="${color}" stroke-width="3"/>` : '') + '</g>'
  return svg(defs, `<rect width="${W}" height="${H}" fill="url(#bg)"/>${floor(lime, 390)}`
    + `<g fill="none" stroke="${lime}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="${cartPath}" filter="url(#soft)" opacity=".6"/><path d="${cartPath}" filter="url(#g)"/>`
    + `<path d="M228 240h228M244 290h196" stroke-width="5" opacity=".7"/></g>`
    + `<circle cx="240" cy="392" r="24" fill="none" stroke="${lime}" stroke-width="8" filter="url(#g)"/><circle cx="430" cy="392" r="24" fill="none" stroke="${lime}" stroke-width="8" filter="url(#g)"/>`
    + `<path d="${chart}" fill="none" stroke="${lime}" stroke-width="3" filter="url(#g)"/>`
    + `<path d="M560 330H968" stroke="#3a4046" stroke-dasharray="4 8"/>`
    + tag(600, 210, -4, lime, 'STORE A', '$1.20/100G', false)
    + tag(720, 300, 5, pink, 'STORE B', '$1.45/100G', true)
    + `<text x="${W - 150}" y="${H - 84}" fill="${lime}" font-size="18" letter-spacing="6" text-anchor="end" ${mono}>PRICE CART // −17%</text>`)
}

const out = new URL('./covers/', import.meta.url)
mkdirSync(out, {recursive: true})
for (const [name, make] of [['wing', wing], ['scan', scan], ['cart', cart]])
  writeFileSync(new URL(name + '.svg', out), make())
console.log('wrote art/covers/{wing,scan,cart}.svg')
