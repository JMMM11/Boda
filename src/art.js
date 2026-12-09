// Ilustraciones "pintadas" generadas con SVG.
// Todo se dibuja con código: no hay imágenes con derechos de autor.
// Cada escena usa un generador aleatorio con semilla, así siempre
// sale igual y se puede ajustar cambiando la semilla.

export function rng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pick = (r, arr) => arr[Math.floor(r() * arr.length)]
const between = (r, a, b) => a + r() * (b - a)
const f = (n) => Math.round(n * 10) / 10
let uid = 0
const id = (p) => `${p}${++uid}`

// Filtros compartidos: bordes de pincel y textura de lienzo.
export const defs = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="paint" x="-6%" y="-6%" width="112%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="paint-soft" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G"/>
      <feGaussianBlur stdDeviation="0.4"/>
    </filter>
    <filter id="canvas-tex">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="g"/>
      <feColorMatrix in="g" type="saturate" values="0" result="gg"/>
      <feComponentTransfer in="gg" result="ga"><feFuncA type="linear" slope="0.18"/></feComponentTransfer>
      <feComposite in="ga" in2="SourceGraphic" operator="in" result="tex"/>
      <feBlend in="SourceGraphic" in2="tex" mode="multiply"/>
    </filter>
  </defs>
</svg>`

// Pinceladas cortas dentro de una zona (para que no se vea plano).
function strokes(r, { x, y, w, h }, colors, n, len = [6, 16], width = [2, 5], angle = [-0.4, 0.4], op = [0.35, 0.8]) {
  let s = ''
  for (let i = 0; i < n; i++) {
    const cx = x + r() * w
    const cy = y + r() * h
    const L = between(r, ...len)
    const a = between(r, ...angle)
    const dx = Math.cos(a) * L / 2
    const dy = Math.sin(a) * L / 2
    const bend = between(r, -2, 2)
    s += `<path d="M${f(cx - dx)} ${f(cy - dy)} Q${f(cx)} ${f(cy + bend)} ${f(cx + dx)} ${f(cy + dy)}" stroke="${pick(r, colors)}" stroke-width="${f(between(r, ...width))}" stroke-linecap="round" fill="none" opacity="${f(between(r, ...op))}"/>`
  }
  return s
}

// Contorno irregular (papel rasgado, rocas…)
function wobblyPath(points, r, amp = 3) {
  return 'M' + points.map(([x, y]) => `${f(x + between(r, -amp, amp))} ${f(y + between(r, -amp, amp))}`).join(' L') + ' Z'
}

function cloud(r, cx, cy, s = 1) {
  let g = ''
  const n = 6 + Math.floor(r() * 4)
  for (let i = 0; i < n; i++) {
    const ox = between(r, -38, 38) * s
    const oy = between(r, -10, 8) * s
    const rx = between(r, 16, 30) * s
    const ry = between(r, 10, 18) * s
    g += `<ellipse cx="${f(cx + ox)}" cy="${f(cy + oy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${pick(r, ['#fbf7f6', '#f3eef4', '#ffffff', '#e8e3f0'])}" opacity="${f(between(r, 0.75, 1))}"/>`
  }
  g += strokes(r, { x: cx - 40 * s, y: cy - 14 * s, w: 80 * s, h: 22 * s }, ['#ffffff', '#dcd6ea', '#c9c6e3'], 18, [8, 18], [2, 4], [-0.2, 0.2])
  return `<g filter="url(#paint-soft)">${g}</g>`
}

function flower(r, x, y, s = 1, tint) {
  const petal = tint || pick(r, ['#ffffff', '#fbeef1', '#f7e3ea', '#fff8f3'])
  let g = ''
  const rot = r() * 72
  for (let i = 0; i < 5; i++) {
    const a = rot + i * 72
    g += `<ellipse cx="0" cy="${f(-5.5 * s)}" rx="${f(3.8 * s)}" ry="${f(5.6 * s)}" fill="${petal}" stroke="#e7c3cf" stroke-width="0.5" transform="rotate(${f(a)})"/>`
  }
  g += `<circle r="${f(2.2 * s)}" fill="${pick(r, ['#d87a98', '#c9607f', '#e2a23f'])}"/>`
  g += `<circle r="${f(1 * s)}" fill="#f6d36b"/>`
  return `<g transform="translate(${f(x)} ${f(y)})">${g}</g>`
}

function leaf(r, x, y, a, s = 1) {
  const c = pick(r, ['#2f4a35', '#3e5d3e', '#4f7149', '#28402f', '#5d7d4d'])
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0 Q${f(6 * s)} ${f(-5 * s)} ${f(16 * s)} 0 Q${f(6 * s)} ${f(5 * s)} 0 0Z" fill="${c}"/><path d="M1 0 L${f(13 * s)} 0" stroke="#8fa77a" stroke-width="0.6" opacity="0.6"/></g>`
}

function lemon(r, x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(between(r, -30, 30))})"><ellipse rx="${f(8 * s)}" ry="${f(6 * s)}" fill="#f1cf3f"/><ellipse cx="${f(-2 * s)}" cy="${f(-2 * s)}" rx="${f(3 * s)}" ry="${f(1.6 * s)}" fill="#fbe98c" opacity="0.8"/><circle cx="${f(8 * s)}" cy="0" r="${f(1.2 * s)}" fill="#c9a52a"/></g>`
}

// Rama con hojas, flores y (opcional) limones.
export function branch(r, x, y, angle, len = 160, { flowers = 9, lemons = 0, s = 1 } = {}) {
  const a = (angle * Math.PI) / 180
  const ex = x + Math.cos(a) * len
  const ey = y + Math.sin(a) * len
  const mx = (x + ex) / 2 + between(r, -20, 20)
  const my = (y + ey) / 2 + between(r, -20, 20)
  let leaves = '', fl = '', lm = ''
  const at = (t) => {
    const u = 1 - t
    return [u * u * x + 2 * u * t * mx + t * t * ex, u * u * y + 2 * u * t * my + t * t * ey]
  }
  for (let i = 0; i < 34; i++) {
    const t = r()
    const [px, py] = at(t)
    leaves += leaf(r, px, py, angle + between(r, -110, 110), between(r, 0.8, 1.4) * s)
  }
  for (let i = 0; i < flowers; i++) {
    const t = between(r, 0.15, 1)
    const [px, py] = at(t)
    fl += flower(r, px + between(r, -12, 12), py + between(r, -12, 12), between(r, 0.9, 1.5) * s)
  }
  for (let i = 0; i < lemons; i++) {
    const [px, py] = at(between(r, 0.3, 0.9))
    lm += lemon(r, px + between(r, -8, 8), py + between(r, 4, 12), s * 1.1)
  }
  return `<g filter="url(#paint)"><path d="M${f(x)} ${f(y)} Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}" stroke="#4a3a2e" stroke-width="${f(3 * s)}" fill="none" stroke-linecap="round"/>${leaves}${lm}${fl}</g>`
}

function houses(r, edge, yTop, yBot, density = 1) {
  const items = []
  for (let y = yTop; y < yBot; y += between(r, 9, 14)) {
    const [x0, x1] = edge(y)
    let x = x0 + between(r, 0, 8)
    while (x < x1 - 10) {
      const w = between(r, 12, 26)
      const h = between(r, 10, 20)
      if (r() < 0.85 * density) items.push({ x, y, w, h })
      x += w + between(r, 1, 6)
    }
  }
  const wall = ['#f6e2c9', '#f2c4ad', '#e9a98f', '#fbefe0', '#e7b6a6', '#f4d7a8', '#ffffff', '#efc9c9', '#d99a83']
  return items
    .map(({ x, y, w, h }) => {
      let g = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${pick(r, wall)}"/>`
      g += `<rect x="${f(x - 1)}" y="${f(y - 2)}" width="${f(w + 2)}" height="2.5" fill="${pick(r, ['#b5684f', '#c77a5a', '#e8ddd0'])}"/>`
      const nw = 1 + Math.floor(r() * 3)
      for (let i = 0; i < nw; i++) {
        g += `<rect x="${f(x + 3 + i * (w - 6) / nw)}" y="${f(y + h * 0.35)}" width="2.4" height="${f(h * 0.32)}" fill="${pick(r, ['#5a4a5c', '#3f4f74', '#7a5a52'])}"/>`
      }
      g += `<rect x="${f(x + w - 3)}" y="${f(y)}" width="3" height="${f(h)}" fill="#000" opacity="0.08"/>`
      return g
    })
    .join('')
}

function cypress(r, x, y, h = 50) {
  return `<g><ellipse cx="${f(x)}" cy="${f(y - h / 2)}" rx="${f(h / 7)}" ry="${f(h / 2)}" fill="${pick(r, ['#24392b', '#2f4a35', '#1f3326'])}"/>${strokes(r, { x: x - h / 9, y: y - h, w: h / 4.5, h }, ['#3f6447', '#18291e'], 10, [4, 9], [1.5, 3], [1.3, 1.8])}</g>`
}

function boats(r, n, area) {
  let g = ''
  for (let i = 0; i < n; i++) {
    const x = area.x + r() * area.w
    const y = area.y + r() * area.h
    const s = 0.6 + (y - area.y) / area.h
    g += `<path d="M${f(x)} ${f(y)} l${f(4 * s)} ${f(-10 * s)} l${f(1 * s)} ${f(10 * s)}z" fill="#ffffff"/><path d="M${f(x - 3 * s)} ${f(y + 1)} h${f(10 * s)}" stroke="#f4f0ea" stroke-width="${f(1.6 * s)}" stroke-linecap="round"/><path d="M${f(x - 6 * s)} ${f(y + 3)} h${f(16 * s)}" stroke="#ffffff" stroke-width="0.8" opacity="0.5"/>`
  }
  return g
}

function birds(r, n, area) {
  let g = ''
  for (let i = 0; i < n; i++) {
    const x = area.x + r() * area.w
    const y = area.y + r() * area.h
    const s = between(r, 0.6, 1.2)
    g += `<path d="M${f(x)} ${f(y)} q${f(3 * s)} ${f(-3 * s)} ${f(6 * s)} 0 q${f(3 * s)} ${f(-3 * s)} ${f(6 * s)} 0" stroke="#4a4660" stroke-width="0.9" fill="none"/>`
  }
  return g
}

function dome(r, x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><rect x="-10" y="0" width="20" height="16" fill="#f6ead8"/><path d="M-11 0 A11 13 0 0 1 11 0Z" fill="#3c8a6c"/><path d="M-11 0 A11 13 0 0 1 11 0" fill="none" stroke="#e3c34a" stroke-width="1.5" stroke-dasharray="3 3"/><path d="M-6 -2 A6 9 0 0 1 0 -11" stroke="#e3c34a" stroke-width="1.2" fill="none"/><rect x="-1" y="-17" width="2" height="6" fill="#d9b94a"/></g>`
}

function castle(r, x, y, s = 1) {
  const stone = '#d8c3a5'
  let g = `<rect x="-26" y="-30" width="52" height="40" fill="${stone}"/>`
  g += `<rect x="-38" y="-60" width="18" height="70" fill="#e6d4b8"/><rect x="18" y="-48" width="16" height="58" fill="#cdb594"/>`
  for (let i = 0; i < 4; i++) g += `<rect x="${-38 + i * 5}" y="-65" width="3" height="5" fill="#e6d4b8"/>`
  for (let i = 0; i < 4; i++) g += `<rect x="${18 + i * 4.5}" y="-53" width="3" height="5" fill="#cdb594"/>`
  g += `<rect x="-32" y="-45" width="3" height="8" fill="#5a4a5c"/><rect x="24" y="-35" width="3" height="7" fill="#5a4a5c"/><path d="M-6 10 v-12 a6 6 0 0 1 12 0 v12z" fill="#6b5a52"/>`
  g += strokes(r, { x: -38, y: -60, w: 72, h: 70 }, ['#bfa888', '#efe2cc', '#a88f72'], 40, [3, 8], [1, 2.5], [-0.2, 0.2], [0.3, 0.7])
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" filter="url(#paint)">${g}</g>`
}

// ── Escena 1: la costa (sobre, tarjeta, encabezados) ─────────
export function coast({ seed = 11, w = 400, h = 760, landmark = 'dome', branches = true, horizon = 0.42 } = {}) {
  const r = rng(seed)
  const sky = id('sky'), sea = id('sea'), cliffClip = id('cc'), seaClip = id('sc')
  const hy = h * horizon
  const cliff = [
    [0, hy - 70], [w * 0.22, hy - 55], [w * 0.36, hy - 10], [w * 0.5, hy + 70], [w * 0.58, hy + 150],
    [w * 0.52, hy + 240], [w * 0.4, hy + 300], [w * 0.2, h * 0.94], [0, h * 0.96],
  ]
  const edge = (y) => {
    let xr = 0
    for (let i = 0; i < cliff.length - 1; i++) {
      const [x1, y1] = cliff[i], [x2, y2] = cliff[i + 1]
      if ((y >= y1 && y <= y2) || (y >= y2 && y <= y1)) xr = Math.max(xr, x1 + ((y - y1) / (y2 - y1 || 1)) * (x2 - x1))
    }
    return [4, xr - 14]
  }
  let s = `<defs>
    <linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c6ec"/><stop offset="0.6" stop-color="#dcd8ee"/><stop offset="1" stop-color="#f3e2e2"/></linearGradient>
    <linearGradient id="${sea}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a77df"/><stop offset="0.4" stop-color="#2f4fc4"/><stop offset="1" stop-color="#1b2f96"/></linearGradient>
    <clipPath id="${cliffClip}"><path d="${wobblyPath(cliff, rng(seed + 1), 2)}"/></clipPath>
    <clipPath id="${seaClip}"><rect x="0" y="${f(hy)}" width="${w}" height="${h - hy}"/></clipPath>
  </defs>`
  s += `<rect width="${w}" height="${h}" fill="url(#${sky})"/>`
  s += `<g filter="url(#paint-soft)">${strokes(r, { x: 0, y: 0, w, h: hy }, ['#c7d0f0', '#e9e4f3', '#aebbe6', '#f5e9ee'], 90, [20, 50], [4, 9], [-0.15, 0.15], [0.25, 0.6])}</g>`
  for (let i = 0; i < 5; i++) s += cloud(r, between(r, 0, w), between(r, 20, hy - 60), between(r, 0.8, 1.5))
  // promontorio lejano
  s += `<path d="M${f(w * 0.45)} ${f(hy)} Q${f(w * 0.7)} ${f(hy - 60)} ${f(w * 0.82)} ${f(hy - 75)} Q${f(w * 0.95)} ${f(hy - 50)} ${w} ${f(hy - 40)} L${w} ${f(hy)}Z" fill="#8d8cc6" filter="url(#paint)"/>`
  s += `<g filter="url(#paint)">${strokes(r, { x: w * 0.55, y: hy - 70, w: w * 0.45, h: 70 }, ['#a6a5d8', '#7473b3', '#b9a9cf'], 40, [6, 14], [2, 4])}</g>`
  // mar
  s += `<rect x="0" y="${f(hy)}" width="${w}" height="${f(h - hy)}" fill="url(#${sea})"/>`
  s += `<g clip-path="url(#${seaClip})" filter="url(#paint)">${strokes(r, { x: 0, y: hy, w, h: h - hy }, ['#8ea6f2', '#ffffff', '#4466d6', '#1a2c8c', '#6c88ea'], 260, [6, 22], [1.5, 4], [-0.08, 0.08], [0.3, 0.75])}</g>`
  s += boats(r, 7, { x: w * 0.5, y: hy + 20, w: w * 0.48, h: h * 0.35 })
  s += birds(r, 5, { x: w * 0.4, y: hy - 160, w: w * 0.5, h: 90 })
  // acantilado con pueblo
  s += `<path d="${wobblyPath(cliff, rng(seed + 1), 2)}" fill="#c48d76" filter="url(#paint)"/>`
  s += `<g clip-path="url(#${cliffClip})"><g filter="url(#paint)">${strokes(r, { x: 0, y: hy - 70, w: w * 0.6, h: h - hy + 70 }, ['#a96b59', '#e2b49b', '#8c5a4f', '#d39c84', '#6f8a55'], 200, [5, 14], [2, 5], [-1, 1])}</g>`
  s += `<g filter="url(#paint)">${houses(r, edge, hy - 62, hy + 300)}</g>`
  for (let i = 0; i < 14; i++) s += cypress(r, between(r, 10, w * 0.5), between(r, hy - 30, hy + 320), between(r, 26, 52))
  s += `<g filter="url(#paint)">${strokes(r, { x: 0, y: hy - 40, w: w * 0.55, h: 360 }, ['#4b6b3f', '#6b8a4f', '#35503a'], 70, [4, 9], [3, 6], [-1, 1], [0.6, 0.9])}</g></g>`
  if (landmark === 'dome') s += dome(r, w * 0.24, hy + 92, 1.4)
  if (landmark === 'castle') s += castle(r, w * 0.27, h * 0.86, 1.3)
  // espuma al pie del acantilado
  s += `<g filter="url(#paint)">${strokes(r, { x: w * 0.38, y: hy + 120, w: w * 0.2, h: 200 }, ['#ffffff', '#dfe7ff'], 30, [5, 12], [1.5, 3], [-0.3, 0.3])}</g>`
  if (branches) {
    s += branch(r, -10, 10, 30, w * 0.55, { flowers: 10, lemons: 2 })
    s += branch(r, -10, h * 0.78, -10, w * 0.5, { flowers: 9 })
  }
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`
}

// ── Escena 2: cielo con nubes (encabezados suaves) ───────────
export function skyBand({ seed = 5, w = 400, h = 220, flip = false } = {}) {
  const r = rng(seed)
  const g = id('sk')
  let s = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9cfee"/><stop offset="1" stop-color="#efe7f1" stop-opacity="0"/></linearGradient></defs>`
  s += `<rect width="${w}" height="${h}" fill="url(#${g})"/>`
  for (let i = 0; i < 6; i++) s += cloud(r, between(r, 0, w), between(r, 20, h * 0.6), between(r, 0.9, 1.6))
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" ${flip ? 'style="transform:scaleY(-1)"' : ''}>${s}</svg>`
}

// ── Escena 3: jardín con fuente (paso a la sección oscura) ────
export function fountain({ seed = 21, w = 400, h = 420 } = {}) {
  const r = rng(seed)
  const g = id('fg'), fade = id('ff')
  let s = `<defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e2ef"/><stop offset="0.45" stop-color="#b7b2cc"/><stop offset="1" stop-color="#1c2420"/></linearGradient>
    <linearGradient id="${fade}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#1c2420" stop-opacity="0"/><stop offset="1" stop-color="#1c2420"/></linearGradient>
  </defs>`
  s += `<rect width="${w}" height="${h}" fill="url(#${g})"/>`
  for (let i = 0; i < 3; i++) s += cloud(r, between(r, 0, w), between(r, 20, 70), 1.2)
  // árboles de fondo
  for (let i = 0; i < 16; i++) s += cypress(r, i * (w / 15) + between(r, -8, 8), h * 0.5 + between(r, -6, 10), between(r, 90, 150))
  s += `<g filter="url(#paint)">${strokes(r, { x: 0, y: h * 0.38, w, h: h * 0.2 }, ['#3c5a40', '#557650', '#2a3f2f'], 90, [6, 14], [4, 8], [-1.4, 1.4], [0.7, 1])}</g>`
  // pasto y caminos
  s += `<rect x="0" y="${f(h * 0.56)}" width="${w}" height="${f(h * 0.44)}" fill="#4d6a45" filter="url(#paint)"/>`
  s += `<path d="M${f(w * 0.42)} ${h} L${f(w * 0.47)} ${f(h * 0.6)} L${f(w * 0.53)} ${f(h * 0.6)} L${f(w * 0.58)} ${h}Z" fill="#d8c9b5" filter="url(#paint)"/>`
  // fuente
  const cx = w / 2, cy = h * 0.66
  s += `<g filter="url(#paint)"><ellipse cx="${cx}" cy="${cy + 18}" rx="120" ry="24" fill="#cbbfb4"/><ellipse cx="${cx}" cy="${cy + 12}" rx="112" ry="18" fill="#7f9ccf"/>`
  s += strokes(r, { x: cx - 100, y: cy + 2, w: 200, h: 20 }, ['#ffffff', '#a9c0ee', '#5d7cc2'], 60, [6, 16], [1, 2.5], [-0.05, 0.05])
  s += `<rect x="${cx - 8}" y="${cy - 50}" width="16" height="60" fill="#d9cdc0"/><ellipse cx="${cx}" cy="${cy - 50}" rx="38" ry="8" fill="#cfc2b5"/><ellipse cx="${cx}" cy="${cy - 52}" rx="33" ry="5.5" fill="#8fa8d6"/><rect x="${cx - 4}" y="${cy - 78}" width="8" height="28" fill="#e2d6c8"/></g>`
  // chorros de agua
  for (let i = 0; i < 9; i++) {
    const dir = i % 2 ? 1 : -1
    const dx = between(r, 30, 95) * dir
    s += `<path d="M${cx} ${cy - 78} q${f(dx * 0.4)} ${f(-between(r, 30, 55))} ${f(dx)} ${f(between(r, 70, 90))}" stroke="#ffffff" stroke-width="${f(between(r, 0.8, 1.6))}" fill="none" opacity="0.85"/>`
  }
  // arbustos con flores rosadas
  for (const bx of [w * 0.12, w * 0.88, w * 0.3, w * 0.7]) {
    s += `<ellipse cx="${f(bx)}" cy="${f(h * 0.74)}" rx="46" ry="26" fill="#3f5c3c" filter="url(#paint)"/>`
    for (let i = 0; i < 16; i++) s += flower(r, bx + between(r, -40, 40), h * 0.74 + between(r, -20, 16), 0.8, pick(r, ['#f3c3d3', '#e89ab4', '#ffffff', '#f7d7e1']))
  }
  s += `<rect width="${w}" height="${h}" fill="url(#${fade})"/>`
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`
}

// ── Escena 4: pueblo colgando (encabezado de "El día") ───────
export function village({ seed = 33, w = 400, h = 170 } = {}) {
  const r = rng(seed)
  const pts = [[0, 0], [w, 0], [w, h * 0.5]]
  for (let x = w; x >= 0; x -= 20) pts.push([x, h * 0.55 + Math.sin(x / 37) * 22 + between(r, -10, 10)])
  pts.push([0, h * 0.6])
  const clip = id('vc')
  let s = `<defs><clipPath id="${clip}"><path d="${wobblyPath(pts, r, 2)}"/></clipPath></defs>`
  s += `<path d="${wobblyPath(pts, rng(seed), 2)}" fill="#b98672" filter="url(#paint)"/>`
  s += `<g clip-path="url(#${clip})"><g filter="url(#paint)">${strokes(r, { x: 0, y: 0, w, h }, ['#9d6b5c', '#d8a88f', '#6f8a55', '#4b6b3f'], 160, [5, 14], [2, 5], [-1, 1])}</g>`
  s += `<g filter="url(#paint)">${houses(r, () => [0, w], 6, h * 0.62, 0.9)}</g>`
  for (let i = 0; i < 10; i++) s += cypress(r, between(r, 0, w), between(r, 40, h * 0.7), between(r, 22, 40))
  s += '</g>'
  for (let i = 0; i < 4; i++) s += branch(r, between(r, 0, w), h * 0.45, between(r, 60, 120), 60, { flowers: 4, s: 0.8 })
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}</svg>`
}

// ── Guirnalda con azulejos (marco del contador) ──────────────
export function tileFrame({ seed = 44, w = 320, h = 360 } = {}) {
  const r = rng(seed)
  const pat = id('tile')
  const b = 26
  let s = `<defs><pattern id="${pat}" width="18" height="18" patternUnits="userSpaceOnUse">
    <rect width="18" height="18" fill="#fbf8f2"/><path d="M9 1 L17 9 L9 17 L1 9Z" fill="#2c4fae"/><circle cx="9" cy="9" r="2.6" fill="#fbf8f2"/><circle cx="9" cy="9" r="1.2" fill="#e2b43c"/>
    <path d="M0 0 h18 v18 h-18z" fill="none" stroke="#c9d3ee" stroke-width="0.6"/></pattern></defs>`
  s += `<path fill-rule="evenodd" d="M0 0 H${w} V${h} H0Z M${b} ${b} V${h - b} H${w - b} V${b}Z" fill="url(#${pat})" filter="url(#paint)"/>`
  // guirnalda de flores alrededor
  const edgePts = []
  for (let t = 0; t < 1; t += 0.018) {
    const p = t * 2 * (w + h)
    let x, y
    if (p < w) [x, y] = [p, 0]
    else if (p < w + h) [x, y] = [w, p - w]
    else if (p < 2 * w + h) [x, y] = [w - (p - w - h), h]
    else [x, y] = [0, h - (p - 2 * w - h)]
    edgePts.push([x, y])
  }
  let g = ''
  edgePts.forEach(([x, y]) => {
    if (r() < 0.55) g += leaf(r, x + between(r, -8, 8), y + between(r, -8, 8), r() * 360, 1)
    if (r() < 0.55) g += flower(r, x + between(r, -10, 10), y + between(r, -10, 10), between(r, 1, 1.6), pick(r, ['#ffffff', '#f7d6e0', '#f1b6c8', '#fbeef1']))
    if (r() < 0.05) g += lemon(r, x, y, 1)
  })
  return `<svg viewBox="-14 -14 ${w + 28} ${h + 28}" aria-hidden="true"><g>${s}</g><g filter="url(#paint)">${g}</g></svg>`
}

// ── Franja de azulejos para el pie ───────────────────────────
export function tileStrip({ seed = 55, w = 400, h = 90 } = {}) {
  const r = rng(seed)
  const pat = id('ts')
  let s = `<defs><pattern id="${pat}" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#f7f2ea"/><circle cx="15" cy="15" r="9" fill="none" stroke="#2c4fae" stroke-width="3"/><path d="M15 2 L18 12 L28 15 L18 18 L15 28 L12 18 L2 15 L12 12Z" fill="#3b63c4"/><circle cx="15" cy="15" r="2.5" fill="#e2b43c"/></pattern></defs>`
  s += `<rect width="${w}" height="${h}" fill="url(#${pat})" filter="url(#paint)"/>`
  let g = ''
  for (let i = 0; i < 22; i++) g += flower(r, between(r, 0, w), pick(r, [6, h - 6]) + between(r, -6, 6), between(r, 1.2, 1.8), pick(r, ['#e893ad', '#ffffff', '#c9607f']))
  for (let i = 0; i < 26; i++) g += leaf(r, between(r, 0, w), pick(r, [4, h - 4]), r() * 360, 1.1)
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}<g filter="url(#paint)">${g}</g></svg>`
}

// ── Marco de líneas finas para la sección oscura ─────────────
export function lineFrame() {
  const corner = (t) => `<g transform="${t}"><path d="M8 60 V20 Q8 8 20 8 H60" fill="none" stroke="currentColor" stroke-width="1"/><path d="M16 46 q0 -30 30 -30" fill="none" stroke="currentColor" stroke-width="0.8"/><path d="M28 28 q10 -14 22 -6 q-8 10 -22 6z M28 28 q-6 14 4 22 q6 -12 -4 -22z" fill="none" stroke="currentColor" stroke-width="0.8"/><circle cx="28" cy="28" r="2.5" fill="currentColor"/><path d="M60 8 q10 -6 18 0 M8 60 q-6 10 0 18" fill="none" stroke="currentColor" stroke-width="0.8"/></g>`
  return `<svg class="line-frame" viewBox="0 0 300 460" preserveAspectRatio="none" aria-hidden="true">
    <rect x="14" y="14" width="272" height="432" rx="2" fill="none" stroke="currentColor" stroke-width="0.8"/>
    <rect x="20" y="20" width="260" height="420" fill="none" stroke="currentColor" stroke-width="0.5" opacity="0.6"/>
    ${corner('')}${corner('translate(300 0) scale(-1 1)')}${corner('translate(0 460) scale(1 -1)')}${corner('translate(300 460) scale(-1 -1)')}
  </svg>`
}

// ── Lazo de satín del sobre ──────────────────────────────────
export function bow() {
  return `<svg viewBox="0 0 160 120" aria-hidden="true" filter="url(#paint)">
    <defs><linearGradient id="satin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#e9e4ee"/><stop offset="1" stop-color="#cfc8da"/></linearGradient></defs>
    <path d="M80 60 C50 20 10 22 14 50 C18 76 56 72 80 60Z" fill="url(#satin)" stroke="#c8c0d2" stroke-width="1"/>
    <path d="M80 60 C110 20 150 22 146 50 C142 76 104 72 80 60Z" fill="url(#satin)" stroke="#c8c0d2" stroke-width="1"/>
    <path d="M30 44 C46 40 62 48 74 58 M130 44 C114 40 98 48 86 58" stroke="#d8d1e1" stroke-width="2" fill="none"/>
    <path d="M76 64 L52 112 L62 108 L66 118 L82 66Z" fill="url(#satin)" stroke="#c8c0d2" stroke-width="1"/>
    <path d="M84 64 L104 110 L94 106 L92 116 L78 66Z" fill="url(#satin)" stroke="#c8c0d2" stroke-width="1"/>
    <ellipse cx="80" cy="61" rx="10" ry="9" fill="#f4f1f6" stroke="#c8c0d2" stroke-width="1"/>
  </svg>`
}

// ── Íconos pintados del programa ─────────────────────────────
export function icon(name, seed = 1) {
  const r = rng(seed)
  const glass = (x, rot) => `<g transform="translate(${x} 0) rotate(${rot} 0 40)"><path d="M-9 8 h18 l-2 18 q-7 8 -14 0z" fill="#f6e7b8" stroke="#8a7a6a" stroke-width="1.2"/><path d="M-7 14 h14 l-1.4 12 q-5.5 6 -11.2 0z" fill="#f0cf63"/><path d="M0 30 v12 M-6 42 h12" stroke="#8a7a6a" stroke-width="1.4"/></g>`
  const map = {
    brindis: `${glass(-10, -12)}${glass(10, 12)}${flower(r, 0, 6, 1.1)}<circle cx="-4" cy="4" r="1" fill="#e2b43c"/><circle cx="5" cy="2" r="1" fill="#e2b43c"/>`,
    anillos: `<circle cx="-7" cy="26" r="12" fill="none" stroke="#d9b14a" stroke-width="3.5"/><circle cx="8" cy="26" r="12" fill="none" stroke="#e8c96a" stroke-width="3.5"/><path d="M8 11 l3 -5 l3 5 l-3 3z" fill="#e9f0ff" stroke="#9fb0d8"/>${leaf(r, -20, 40, -150)}${flower(r, -20, 40, 1)}`,
    coctel: `<path d="M-14 8 h28 l-14 18z" fill="#f2b8c6" stroke="#8a7a6a" stroke-width="1.2"/><path d="M0 26 v14 M-7 40 h14" stroke="#8a7a6a" stroke-width="1.4"/>${lemon(r, 12, 8, 0.9)}<path d="M-6 2 l6 12" stroke="#5d7d4d" stroke-width="1.5"/><circle cx="-6" cy="2" r="2.5" fill="#6b9a4f"/>`,
    cena: `<ellipse cx="0" cy="26" rx="18" ry="12" fill="#fbf8f2" stroke="#9fb0d8" stroke-width="1.5"/><ellipse cx="0" cy="26" rx="11" ry="7" fill="none" stroke="#2c4fae" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M-24 14 v24 M-27 14 v7 M-21 14 v7 M24 14 q4 6 0 12 v12" stroke="#8a7a6a" stroke-width="1.6" fill="none"/>${leaf(r, -4, 24, 20, 0.7)}${lemon(r, 5, 25, 0.6)}`,
    pastel: `<rect x="-16" y="28" width="32" height="12" fill="#fbf3ea" stroke="#d7c4b8"/><rect x="-11" y="17" width="22" height="11" fill="#fbf3ea" stroke="#d7c4b8"/><rect x="-6" y="8" width="12" height="9" fill="#fbf3ea" stroke="#d7c4b8"/>${flower(r, -10, 28, 0.8, '#f3c3d3')}${flower(r, 8, 17, 0.8, '#ffffff')}${flower(r, 0, 7, 0.9, '#f3c3d3')}${leaf(r, 9, 30, 10, 0.6)}`,
    baile: `<path d="M-8 6 a5 5 0 1 1 0.1 0z" fill="#4a3a2e"/><path d="M-8 12 q-6 12 -12 28 h22 q-4 -16 -10 -28z" fill="#fbf8f2" stroke="#c8c0d2"/><path d="M9 6 a5 5 0 1 1 0.1 0z" fill="#4a3a2e"/><path d="M9 12 q-4 6 -3 16 l-3 14 h4 l3 -12 l3 12 h4 l-3 -14 q2 -10 -5 -16z" fill="#2f3b52"/><path d="M-2 18 q5 -3 9 0" stroke="#4a3a2e" stroke-width="1.6" fill="none"/>${flower(r, -14, 40, 0.8, '#f3c3d3')}`,
    musica: `<path d="M-8 12 v20 a5 4 0 1 1 -3 -3 M-8 12 l18 -5 v20 a5 4 0 1 1 -3 -3 M-8 17 l18 -5" stroke="#2c4fae" stroke-width="2.2" fill="none"/><circle cx="-12" cy="32" r="4" fill="#2c4fae"/><circle cx="6" cy="27" r="4" fill="#2c4fae"/>${flower(r, 14, 38, 0.9)}<path d="M-18 4 l2 4 l4 1 l-4 1 l-2 4 l-2 -4 l-4 -1 l4 -1z" fill="#e2b43c"/>`,
    despedida: `<path d="M-10 40 L-2 6 M10 40 L4 8" stroke="#8a7a6a" stroke-width="1.6"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M-2 6 l${f(Math.cos(i * 0.8) * 10)} ${f(Math.sin(i * 0.8) * 10)} M4 8 l${f(Math.cos(i * 0.8 + 0.4) * 9)} ${f(Math.sin(i * 0.8 + 0.4) * 9)}" stroke="${i % 2 ? '#e2b43c' : '#f2c4ad'}" stroke-width="1.4"/>`).join('')}<path d="M-20 34 a4 4 0 0 1 8 0 a4 4 0 0 1 8 0 q0 6 -8 10 q-8 -4 -8 -10z" fill="#d87a98"/>`,
  }
  return `<svg viewBox="-30 -4 60 52" aria-hidden="true"><g filter="url(#paint)">${map[name] || map.brindis}</g></svg>`
}
