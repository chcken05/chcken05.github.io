// Draws the Central Station scene as an SVG, with a crowd of people and three
// lost travellers hidden among them. Run it again after changing it:
//   node scripts/draw-scene.mjs
// It writes:
//   public/scenes/central.svg              the picture you search
//   public/scenes/central-<key>.svg        a portrait of each traveller, for the notice
//   ../api/prisma/scenes/central.json      where each traveller is (read by the seed)
// The crowd comes from a seeded random generator, so the picture is the same every run.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const W = 2200
const H = 1300

// ---------- random numbers that repeat ----------
function mulberry32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261213)
const pick = (list) => list[Math.floor(rand() * list.length)]
const between = (a, b) => a + rand() * (b - a)
const chance = (p) => rand() < p
const r1 = (n) => Math.round(n * 10) / 10

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))))
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
}

// ---------- colors ----------
const SKIN = ['#f3cfae', '#e7b48d', '#d09a72', '#b07b55', '#8a5a3b', '#66402a']
const HAIR = ['#1f1a17', '#1f1a17', '#3b2a1e', '#5c3d24', '#8a5a2b', '#c9a25c', '#9a9a96', '#b5472b']
const COATS = ['#24344d', '#3a3f45', '#b08a5a', '#5f6b3a', '#7a2f3b', '#1f6f73', '#8d949b', '#2b2b2e',
  '#4a6d96', '#d8cdb8', '#d98a9b', '#d9772b', '#3f7d4e', '#6d4a3a', '#a7b6c2', '#c24d3a']
const PANTS = ['#2f4a6e', '#2b2b2e', '#55595e', '#a89474', '#3d4a5c']
const BAGS = ['#2b2b2e', '#7a4b2a', '#1f6f73', '#a33b3b', '#5f6b3a', '#c9a25c', '#4a6d96']
const HATS = ['#2b2b2e', '#a33b3b', '#24344d', '#c9a25c', '#d98a9b', '#1f6f73']
const UMBRELLAS = ['#2b2b2e', '#24344d', '#1f6f73', '#5f6b3a', '#d98a9b']

// ---------- one person ----------
// Drawn around their feet at (0, 0), about 100 units tall at scale 1.
function personSvg(p) {
  const out = []
  const coatDark = shade(p.coat, 0.82)
  const bottom = p.longCoat ? -24 : -38
  out.push(`<ellipse cx="2" cy="1" rx="${p.suitcase ? 30 : 19}" ry="6" fill="#000" opacity=".16"/>`)
  // long hair and the hood sit behind the head
  if (p.facing === 'front' && p.hairStyle === 'long' && !p.hood) out.push(`<rect x="-12.5" y="-96" width="25" height="24" rx="7" fill="${p.hair}"/>`)
  // legs and shoes
  out.push(`<rect x="-10" y="-42" width="8" height="40" rx="2" fill="${p.pants}"/><rect x="2" y="-42" width="8" height="40" rx="2" fill="${p.pants}"/>`)
  out.push(`<ellipse cx="-6" cy="-2" rx="5.5" ry="3" fill="#1c1c1c"/><ellipse cx="6" cy="-2" rx="5.5" ry="3" fill="#1c1c1c"/>`)
  // back of a backpack peeks out on the sides when facing front
  if (p.backpack && p.facing === 'front') out.push(`<rect x="-15" y="-74" width="30" height="30" rx="6" fill="${shade(p.backpack, 0.8)}"/>`)
  // coat and arms
  out.push(`<path d="M-15 -70 Q-15 -77 -9 -77 L9 -77 Q15 -77 15 -70 L17 ${bottom} Q0 ${bottom + 3} -17 ${bottom} Z" fill="${p.coat}"/>`)
  if (p.coat === '#f2c200') out.push(`<line x1="0" y1="-76" x2="0" y2="${bottom + 1}" stroke="${coatDark}" stroke-width="1.6"/>`)
  out.push(`<rect x="-22.5" y="-73" width="7.5" height="35" rx="3.7" fill="${coatDark}"/><rect x="15" y="-73" width="7.5" height="35" rx="3.7" fill="${coatDark}"/>`)
  out.push(`<circle cx="-18.7" cy="-38" r="3.6" fill="${p.skin}"/><circle cx="18.7" cy="-38" r="3.6" fill="${p.skin}"/>`)
  if (p.backpack && p.facing === 'back') out.push(`<rect x="-12" y="-73" width="24" height="28" rx="5" fill="${p.backpack}"/><rect x="-8" y="-58" width="16" height="9" rx="3" fill="${shade(p.backpack, 0.8)}"/>`)
  if (p.backpack && p.facing === 'front') out.push(`<rect x="-11" y="-76" width="3.5" height="26" fill="${shade(p.backpack, 0.8)}"/><rect x="7.5" y="-76" width="3.5" height="26" fill="${shade(p.backpack, 0.8)}"/>`)
  if (p.scarf) out.push(`<rect x="-11" y="-80" width="22" height="7" rx="3.5" fill="${p.scarf}"/><rect x="2" y="-76" width="6" height="15" rx="2.5" fill="${p.scarf}"/>`)
  if (p.umbrella) out.push(`<line x1="17" y1="-40" x2="3" y2="-108" stroke="#333" stroke-width="1.8"/>`) // the pole goes behind the head
  // head
  out.push(`<rect x="-3.5" y="-82" width="7" height="6" fill="${shade(p.skin, 0.9)}"/>`)
  if (p.hood) {
    out.push(`<circle cx="0" cy="-89" r="14" fill="${p.coat}"/><circle cx="0" cy="-87.5" r="10" fill="${p.skin}"/>`)
  } else if (p.facing === 'back') {
    out.push(`<circle cx="0" cy="-89" r="11.5" fill="${p.hairStyle === 'bald' ? p.skin : p.hair}"/>`)
    if (p.hairStyle === 'long') out.push(`<rect x="-11" y="-92" width="22" height="20" rx="6" fill="${p.hair}"/>`)
  } else {
    out.push(`<circle cx="0" cy="-89" r="11" fill="${p.skin}"/>`)
    if (p.hairStyle !== 'bald') out.push(`<path d="M-11.6 -88 A11.6 11.6 0 0 1 11.6 -88 L11.6 -86 Q7 -93 0 -93 Q-7 -93 -11.6 -86 Z" fill="${p.hair}"/>`)
  }
  if (p.hairStyle === 'bun' && !p.hood && !p.hat) out.push(`<circle cx="0" cy="-102" r="5.5" fill="${p.hair}"/>`)
  if (p.facing === 'front' || p.hood) out.push(`<circle cx="-3.8" cy="-88" r="1.4" fill="#222"/><circle cx="3.8" cy="-88" r="1.4" fill="#222"/>`)
  if (p.glasses && p.facing === 'front') out.push(`<path d="M-7.5 -88 h6 M1.5 -88 h6 M-1.5 -88 h3" stroke="#222" stroke-width="1.3" fill="none"/><circle cx="-4.5" cy="-88" r="3" fill="none" stroke="#222" stroke-width="1.1"/><circle cx="4.5" cy="-88" r="3" fill="none" stroke="#222" stroke-width="1.1"/>`)
  if (p.hat === 'beanie') {
    out.push(`<path d="M-12 -90 A12 12 0 0 1 12 -90 Z" fill="${p.hatColor}"/><rect x="-12.6" y="-93" width="25.2" height="5" rx="2.5" fill="${shade(p.hatColor, 0.8)}"/><circle cx="0" cy="-102.5" r="3.4" fill="${shade(p.hatColor, 1.15)}"/>`)
  } else if (p.hat === 'cap') {
    out.push(`<path d="M-11.5 -91 A11.5 11.5 0 0 1 11.5 -91 Z" fill="${p.hatColor}"/>`)
    if (p.facing === 'front') out.push(`<ellipse cx="0" cy="-91" rx="13" ry="3" fill="${shade(p.hatColor, 0.8)}"/>`)
  }
  // things carried in the hands
  if (p.tote) out.push(`<path d="M15.5 -38 Q22 -50 28.5 -38" stroke="${shade(p.tote, 0.7)}" stroke-width="1.8" fill="none"/><rect x="14" y="-38" width="16" height="17" rx="2" fill="${p.tote}"/>`)
  if (p.suitcase) {
    out.push(`<path d="M18.7 -38 L32 -46 L32 -34" stroke="#3a3a3a" stroke-width="2.2" fill="none"/>`)
    out.push(`<rect x="21" y="-34" width="24" height="32" rx="4" fill="${p.suitcase}"/><line x1="27" y1="-31" x2="27" y2="-5" stroke="${shade(p.suitcase, 0.75)}" stroke-width="1.6"/><line x1="39" y1="-31" x2="39" y2="-5" stroke="${shade(p.suitcase, 0.75)}" stroke-width="1.6"/>`)
    out.push(`<circle cx="25" cy="-1" r="2.4" fill="#222"/><circle cx="41" cy="-1" r="2.4" fill="#222"/>`)
  }
  if (p.carrier) {
    out.push(`<path d="M20 -40 Q27 -50 34 -40" stroke="#555" stroke-width="2" fill="none"/>`)
    out.push(`<rect x="15" y="-40" width="24" height="18" rx="4" fill="#9aa1a8"/><rect x="27" y="-37" width="9" height="12" rx="2" fill="#2b2b2e"/><circle cx="31.5" cy="-31" r="3.6" fill="#e08a2e"/><path d="M28.5 -34 l1.2 -3 l1.4 2.4 M34.5 -34 l-1.2 -3 l-1.4 2.4" stroke="#e08a2e" stroke-width="1.4" fill="none"/>`)
  }
  if (p.cane) out.push(`<path d="M-18.7 -38 L-25 -1" stroke="#5b3a1e" stroke-width="2.6"/><path d="M-21 -40 q2 -4 5 0" stroke="#5b3a1e" stroke-width="2.6" fill="none"/>`)
  if (p.umbrella) {
    out.push(`<path d="M-27 -104 Q3 -138 33 -104 Q25.5 -99 18 -104 Q10.5 -99 3 -104 Q-4.5 -99 -12 -104 Q-19.5 -99 -27 -104 Z" fill="${p.umbrella}"/><path d="M3 -121 L3 -104 M-12 -104 Q-8 -118 3 -121 M18 -104 Q14 -118 3 -121" stroke="${shade(p.umbrella, 0.75)}" stroke-width="1.2" fill="none"/><circle cx="3" cy="-122" r="2" fill="#333"/>`)
  }
  return out.join('')
}

// The box around a person, in their own units (before scale and position)
function personBox(p) {
  const left = p.umbrella ? -28 : p.cane ? -27 : -24
  const right = p.suitcase ? 46 : p.carrier ? 40 : p.umbrella ? 34 : p.tote ? 31 : 24
  const top = p.umbrella ? -125 : p.hat === 'beanie' || p.hairStyle === 'bun' ? -107 : -101
  return { left, right, top, bottom: 4 }
}

// ---------- the three lost travellers ----------
const TRAVELLERS = [
  {
    key: 'rina',
    name: 'Rina',
    hint: 'Yellow raincoat with the hood up, and a red umbrella',
    x: 1668, y: 742,
    look: { facing: 'front', coat: '#f2c200', longCoat: true, hood: true, pants: '#2f4a6e', skin: '#d09a72', hair: '#1f1a17', hairStyle: 'short', umbrella: '#d62828' },
  },
  {
    key: 'tomas',
    name: 'Tomas',
    hint: 'Green beanie, glasses, and a big blue suitcase',
    x: 612, y: 1168,
    look: { facing: 'front', coat: '#8d949b', pants: '#2b2b2e', skin: '#e7b48d', hair: '#5c3d24', hairStyle: 'short', hat: 'beanie', hatColor: '#2e8b57', glasses: true, suitcase: '#2459b8' },
  },
  {
    key: 'bea',
    name: 'Lola Bea',
    hint: 'White hair in a bun, a purple coat, a cane and her cat',
    x: 1352, y: 1004,
    look: { facing: 'front', coat: '#6b3fa0', longCoat: true, pants: '#3a3f45', skin: '#b07b55', hair: '#f1f0ec', hairStyle: 'bun', cane: true, carrier: true },
  },
]

// A random passer-by. Some share one thing with a lost traveller (a yellow coat,
// a blue suitcase, white hair), but never the whole description, so the game stays fair.
function randomPerson(kid) {
  const p = {
    facing: chance(0.55) ? 'front' : 'back',
    coat: pick(COATS),
    longCoat: chance(0.35),
    pants: pick(PANTS),
    skin: pick(SKIN),
    hair: pick(HAIR),
    hairStyle: pick(['short', 'short', 'short', 'long', 'long', 'bun', 'bald']),
  }
  if (kid) {
    p.hairStyle = pick(['short', 'long'])
    if (chance(0.4)) p.backpack = pick(BAGS)
    return p
  }
  if (chance(0.06)) p.coat = '#f2c200' // yellow coat, never with a red umbrella
  if (chance(0.05)) p.coat = '#6b3fa0' // purple coat, never with white hair and a cat
  if (chance(0.04)) p.hair = '#f1f0ec'
  if (chance(0.22)) { p.hat = pick(['beanie', 'beanie', 'cap']); p.hatColor = chance(0.25) ? '#2e8b57' : pick(HATS) }
  if (chance(0.15)) p.glasses = true
  if (chance(0.1)) p.scarf = pick(['#a33b3b', '#c9a25c', '#1f6f73', '#d98a9b'])
  const carry = rand()
  if (carry < 0.18) p.suitcase = chance(0.3) ? '#2459b8' : pick(['#2b2b2e', '#7a2f3b', '#8d949b', '#c24d3a', '#3f7d4e'])
  else if (carry < 0.33) p.tote = pick(BAGS)
  else if (carry < 0.36) p.carrier = true
  if (chance(0.25)) p.backpack = pick(BAGS)
  if (!p.suitcase && !p.carrier && chance(0.1)) p.umbrella = chance(0.35) ? '#d62828' : pick(UMBRELLAS)
  if (chance(0.03) && !p.umbrella) p.cane = true
  if (p.facing === 'back') p.glasses = false
  // keep them different from the lost travellers
  if (p.coat === '#f2c200' && p.umbrella === '#d62828') p.umbrella = '#24344d'
  if (p.hat === 'beanie' && p.hatColor === '#2e8b57' && p.suitcase === '#2459b8') p.suitcase = '#2b2b2e'
  if (p.hair === '#f1f0ec' && p.coat === '#6b3fa0') p.coat = '#24344d'
  if (p.hair === '#f1f0ec' && p.carrier) p.carrier = false
  return p
}

// ---------- the station ----------
const FLOOR_TOP = 392
const scaleAt = (y) => 0.78 + 0.42 * ((y - FLOOR_TOP) / (H - FLOOR_TOP))

function background() {
  const s = []
  // roof
  s.push(`<rect width="${W}" height="110" fill="#3a4148"/>`)
  for (let x = -40; x < W; x += 110) s.push(`<path d="M${x} 0 L${x + 55} 70 L${x + 110} 0" stroke="#4d565e" stroke-width="5" fill="none"/>`)
  s.push(`<rect y="68" width="${W}" height="8" fill="#2c3237"/>`)
  // the train at the platform
  s.push(`<rect y="92" width="${W}" height="200" fill="#4d565e"/>`)
  for (let car = 0; car < 4; car++) {
    const x0 = car * 560 - 30
    s.push(`<rect x="${x0}" y="102" width="548" height="186" rx="14" fill="#e6e1d3"/><rect x="${x0}" y="102" width="548" height="14" rx="7" fill="#a6adb2"/><rect x="${x0}" y="238" width="548" height="16" fill="#1f6b4f"/>`)
    for (let w = 0; w < 5; w++) s.push(`<rect x="${x0 + 22 + w * 106}" y="134" width="78" height="56" rx="6" fill="#3d5566"/><path d="M${x0 + 30 + w * 106} 182 l26 -40" stroke="#6c8496" stroke-width="5"/>`)
    s.push(`<rect x="${x0 + 238}" y="126" width="72" height="162" fill="#d4cdbb"/><rect x="${x0 + 246}" y="136" width="24" height="60" rx="3" fill="#3d5566"/><rect x="${x0 + 278}" y="136" width="24" height="60" rx="3" fill="#3d5566"/>`)
  }
  // the station name, hanging from the roof
  s.push(`<rect x="1010" y="10" width="180" height="62" rx="6" fill="#141414"/><text x="1100" y="53" fill="#ffd200" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="34" text-anchor="middle">Central</text>`)
  s.push(`<line x1="1040" y1="0" x2="1040" y2="10" stroke="#141414" stroke-width="3"/><line x1="1160" y1="0" x2="1160" y2="10" stroke="#141414" stroke-width="3"/>`)
  // platform with its yellow edge line
  s.push(`<rect y="286" width="${W}" height="${FLOOR_TOP - 286}" fill="#b9bec1"/><rect y="292" width="${W}" height="12" fill="#f2c200"/>`)
  // concourse floor: big stone tiles and a round inlay in the middle
  s.push(`<rect y="${FLOOR_TOP}" width="${W}" height="${H - FLOOR_TOP}" fill="#dfe1dc"/>`)
  for (let y = FLOOR_TOP + 60; y < H; y += Math.round(60 + (y - FLOOR_TOP) * 0.06)) s.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#cfd2cc" stroke-width="2"/>`)
  for (let x = -1100; x <= W + 1100; x += 120) s.push(`<line x1="${1100 + (x - 1100) * 0.62}" y1="${FLOOR_TOP}" x2="${x}" y2="${H}" stroke="#cfd2cc" stroke-width="2"/>`)
  s.push(`<ellipse cx="1100" cy="870" rx="230" ry="96" fill="#d2d6cf"/><ellipse cx="1100" cy="870" rx="190" ry="78" fill="none" stroke="#b9bfb6" stroke-width="5"/>`)
  // way down to the street, bottom right
  s.push(`<path d="M1880 1300 L1920 1175 L2200 1175 L2200 1300 Z" fill="#3a4148"/>`)
  for (let i = 0; i < 5; i++) s.push(`<line x1="${1916 - i * 8}" y1="${1190 + i * 24}" x2="2200" y2="${1190 + i * 24}" stroke="#4d565e" stroke-width="5"/>`)
  s.push(`<path d="M1880 1300 L1920 1175" stroke="#8d949b" stroke-width="7"/>`)
  return s.join('')
}

// Things on the floor. Each has the y of its base, so people in front of it are drawn over it.
const props = []
const blocked = [] // areas where nobody stands: [x1, y1, x2, y2]

function addGates() {
  for (let x = 40; x < W; x += 112) {
    props.push({ y: 398, svg: `<rect x="${x}" y="344" width="28" height="54" rx="4" fill="#8d949b"/><rect x="${x}" y="344" width="28" height="10" rx="4" fill="#5a6168"/><circle cx="${x + 14}" cy="365" r="4" fill="${x % 3 ? '#1fa463' : '#d62828'}"/><rect x="${x + 28}" y="360" width="42" height="18" rx="5" fill="#b9d3dd" opacity=".75"/>` })
  }
}

function addBoard() {
  const rows = [['10:42', 'Harbor Point', '3'], ['10:48', 'Ashby Hills', '1'], ['10:55', 'Northgate', '4'], ['11:02', 'Saltmarsh', '2'], ['11:10', 'Old Mill Road', '3']]
  let s = `<rect x="1590" y="560" width="12" height="90" fill="#3a4148"/><rect x="1938" y="560" width="12" height="90" fill="#3a4148"/>`
  s += `<rect x="1540" y="420" width="460" height="150" rx="8" fill="#141414"/><rect x="1540" y="420" width="460" height="28" rx="8" fill="#ffd200"/><rect x="1540" y="436" width="460" height="12" fill="#ffd200"/>`
  s += `<text x="1556" y="441" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="19" fill="#141414">Departures</text>`
  rows.forEach(([time, place, platform], i) => {
    const y = 472 + i * 21
    s += `<text x="1556" y="${y}" font-family="DejaVu Sans Mono, Menlo, monospace" font-size="16" fill="#ffd200">${time}</text><text x="1626" y="${y}" font-family="DejaVu Sans Mono, Menlo, monospace" font-size="16" fill="#f4f4f0">${place}</text><text x="1972" y="${y}" font-family="DejaVu Sans Mono, Menlo, monospace" font-size="16" fill="#ffd200" text-anchor="end">${platform}</text>`
  })
  props.push({ y: 650, svg: s })
  blocked.push([1560, 560, 1990, 655])
}

function addClock() {
  const s = `<rect x="756" y="470" width="10" height="160" fill="#3a4148"/><circle cx="761" cy="460" r="36" fill="#141414"/><circle cx="761" cy="460" r="29" fill="#f4f4f0"/><path d="M761 460 L761 439 M761 460 L776 468" stroke="#141414" stroke-width="4" stroke-linecap="round"/><ellipse cx="761" cy="630" rx="20" ry="6" fill="#3a4148"/>`
  props.push({ y: 632, svg: s })
  blocked.push([735, 600, 790, 640])
}

function addBooth() {
  let s = `<rect x="1095" y="650" width="10" height="160" fill="#3a4148"/><circle cx="1100" cy="642" r="26" fill="#ffd200"/><text x="1100" y="656" font-family="Georgia, serif" font-weight="700" font-style="italic" font-size="38" text-anchor="middle" fill="#141414">i</text>`
  s += `<path d="M1000 830 L1000 878 A100 34 0 0 0 1200 878 L1200 830 Z" fill="#141414"/><ellipse cx="1100" cy="830" rx="100" ry="34" fill="#3a4148"/><path d="M1000 856 A100 34 0 0 0 1200 856" stroke="#ffd200" stroke-width="6" fill="none"/>`
  props.push({ y: 905, svg: s })
  blocked.push([985, 790, 1215, 915])
}

function addKiosk() {
  let s = `<rect x="200" y="960" width="8" height="70" fill="#5a6168"/><rect x="452" y="960" width="8" height="70" fill="#5a6168"/>`
  for (let i = 0; i < 8; i++) s += `<path d="M${196 + i * 34} 938 h34 v24 q-17 10 -34 0 Z" fill="${i % 2 ? '#f4f4f0' : '#c24d3a'}"/>`
  s += `<rect x="196" y="1020" width="268" height="66" rx="6" fill="#6d4a3a"/><rect x="196" y="1020" width="268" height="12" fill="#5a3c2e"/><text x="330" y="1066" font-family="Georgia, serif" font-size="26" text-anchor="middle" fill="#f4e9d8">Coffee</text>`
  s += `<circle cx="230" cy="1012" r="8" fill="#f4f4f0"/><circle cx="252" cy="1012" r="8" fill="#f4f4f0"/><rect x="390" y="996" width="40" height="24" rx="3" fill="#8d949b"/>`
  props.push({ y: 1086, svg: s })
  blocked.push([180, 990, 480, 1095])
}

function addBench(x, y) {
  const s = `<rect x="${x}" y="${y - 40}" width="210" height="10" rx="4" fill="#7a4b2a"/><rect x="${x}" y="${y - 26}" width="210" height="12" rx="4" fill="#8a5a3b"/><rect x="${x + 14}" y="${y - 14}" width="8" height="14" fill="#3a4148"/><rect x="${x + 188}" y="${y - 14}" width="8" height="14" fill="#3a4148"/>`
  props.push({ y, svg: s })
  blocked.push([x - 10, y - 30, x + 220, y + 12])
}

function addPlanter(x, y) {
  const s = `<ellipse cx="${x}" cy="${y - 52}" rx="40" ry="34" fill="#3f7d4e"/><ellipse cx="${x - 16}" cy="${y - 64}" rx="22" ry="20" fill="#4f9460"/><path d="M${x - 28} ${y - 34} L${x - 22} ${y} L${x + 22} ${y} L${x + 28} ${y - 34} Z" fill="#8d949b"/>`
  props.push({ y, svg: s })
  blocked.push([x - 45, y - 25, x + 45, y + 12])
}

function addBin(x, y) {
  props.push({ y, svg: `<rect x="${x - 12}" y="${y - 36}" width="24" height="36" rx="4" fill="#1f6b4f"/><rect x="${x - 14}" y="${y - 40}" width="28" height="7" rx="3" fill="#14503a"/>` })
  blocked.push([x - 20, y - 15, x + 20, y + 8])
}

function addExitSign() {
  const s = `<rect x="2026" y="1060" width="8" height="115" fill="#3a4148"/><rect x="1970" y="1030" width="120" height="44" rx="5" fill="#141414"/><text x="1986" y="1061" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="22" fill="#ffd200">Exit</text><path d="M2052 1052 h22 m-9 -9 l9 9 l-9 9" stroke="#ffd200" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  props.push({ y: 1176, svg: s })
  blocked.push([1860, 1150, W, H], [2005, 1150, 2055, 1185])
}

function addPigeons() {
  for (const [x, y] of [[880, 1240], [905, 1252], [1480, 760], [140, 690]]) {
    props.push({ y, svg: `<ellipse cx="${x}" cy="${y - 6}" rx="9" ry="6" fill="#8d949b"/><circle cx="${x + 8}" cy="${y - 12}" r="4" fill="#6c757d"/><path d="M${x + 11} ${y - 12} l4 1 l-4 1 Z" fill="#d9772b"/>` })
  }
}

addGates(); addBoard(); addClock(); addBooth(); addKiosk(); addExitSign(); addPigeons()
addBench(560, 690); addBench(1720, 960); addBench(1720, 1110)
addPlanter(90, 560); addPlanter(2120, 560); addPlanter(90, 1270); addBin(1480, 680); addBin(150, 900)

// ---------- placing the crowd ----------
const people = []
const isBlocked = (x, y) => blocked.some(([x1, y1, x2, y2]) => x >= x1 && x <= x2 && y >= y1 && y <= y2)
const tooClose = (x, y, s) => people.some((q) => ((q.x - x) / (40 * s)) ** 2 + ((q.y - y) / (20 * s)) ** 2 < 1)
// Nobody may stand just in front of a lost traveller and cover them up
const coversTraveller = (x, y) => TRAVELLERS.some((t) => y > t.y && y < t.y + 70 && Math.abs(x - t.x) < 62)

for (const t of TRAVELLERS) people.push({ x: t.x, y: t.y, s: scaleAt(t.y), look: t.look, traveller: t })

function place(count, area, opts = {}) {
  let placed = 0
  for (let tries = 0; placed < count && tries < count * 200; tries++) {
    const x = between(area[0], area[2])
    const y = between(area[1], area[3])
    const kid = !opts.platform && chance(0.08)
    const s = (opts.platform ? 0.66 : scaleAt(y)) * (kid ? 0.68 : 1)
    if (!opts.platform && (isBlocked(x, y) || coversTraveller(x, y))) continue
    if (tooClose(x, y, s)) continue
    people.push({ x, y, s, look: randomPerson(kid) })
    placed++
  }
}

place(26, [20, 318, 2180, 384], { platform: true }) // waiting on the platform
place(48, [30, 410, 2170, 560]) // coming through the gates
place(30, [1500, 640, 2050, 820]) // reading the departures board
place(16, [470, 1040, 760, 1130]) // queuing for coffee
place(22, [900, 900, 1420, 1080]) // around the info booth
place(150, [20, 420, 2180, 1295]) // everyone else

// ---------- writing the files ----------
const drawPerson = (p) => `<g transform="translate(${r1(p.x)} ${r1(p.y)}) scale(${(Math.round(p.s * 1000) / 1000)})">${personSvg(p.look)}</g>`

const scene = [...props.map((p) => ({ y: p.y, svg: p.svg })), ...people.map((p) => ({ y: p.y, svg: drawPerson(p) }))]
  .sort((a, b) => a.y - b.y)
  .map((d) => d.svg)
  .join('\n')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n${background()}\n${scene}\n</svg>\n`

const clientOut = join(here, '..', 'public', 'scenes')
const apiOut = join(here, '..', '..', 'api', 'prisma', 'scenes')
mkdirSync(clientOut, { recursive: true })
mkdirSync(apiOut, { recursive: true })
writeFileSync(join(clientOut, 'central.svg'), svg)

const PAD = 6 // a little room around each traveller, so a click on their edge still counts
const characters = TRAVELLERS.map((t) => {
  const b = personBox(t.look)
  const s = scaleAt(t.y)
  // a portrait: the traveller alone on a floor tile
  const pw = b.right - b.left + 24
  const ph = b.bottom - b.top + 18
  writeFileSync(
    join(clientOut, `central-${t.key}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.left - 12} ${b.top - 12} ${pw} ${ph}" width="${pw * 2}" height="${ph * 2}"><rect x="${b.left - 12}" y="${b.top - 12}" width="${pw}" height="${ph}" fill="#dfe1dc"/>${personSvg(t.look)}</svg>\n`,
  )
  return {
    key: t.key,
    name: t.name,
    hint: t.hint,
    portrait: `/scenes/central-${t.key}.svg`,
    left: r4((t.x + (b.left - PAD) * s) / W),
    top: r4((t.y + (b.top - PAD) * s) / H),
    right: r4((t.x + (b.right + PAD) * s) / W),
    bottom: r4((t.y + (b.bottom + PAD) * s) / H),
  }
})
function r4(n) {
  return Math.round(n * 10000) / 10000
}

writeFileSync(
  join(apiOut, 'central.json'),
  JSON.stringify({ slug: 'central', title: 'Central Station', imagePath: '/scenes/central.svg', width: W, height: H, characters }, null, 2) + '\n',
)
console.log(`Drew ${people.length} people (${TRAVELLERS.length} lost). Scene: ${(svg.length / 1024).toFixed(0)} KB`)
