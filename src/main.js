import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/pinyon-script/400.css'
import './styles.css'

import { animate, inView, scroll, stagger } from 'motion'
import { boda } from './config.js'
import { defs, coast, skyBand, fountain, village, tileFrame, tileStrip, lineFrame, icon } from './art.js'
import { createMusic } from './music.js'

const $ = (sel) => document.querySelector(sel)
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = [0.22, 1, 0.36, 1]

// Datos de config → solo como texto (nunca como HTML)
const text = (sel, value) => { const el = $(sel); if (el) el.textContent = value }

const fecha = new Date(boda.fecha)
const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

// ── Pintar ilustraciones ──────────────────────────────────────
document.body.insertAdjacentHTML('afterbegin', defs)
$('#env-body').innerHTML = coast({ seed: 11, landmark: 'dome', horizon: 0.44 })
$('#flap-back').innerHTML = skyBand({ seed: 8, h: 400 })
$('#ribbon-bow').innerHTML = `<img src="${import.meta.env.BASE_URL}texturas/lazo.png" alt="" width="600" height="470" decoding="async">`
$('#hero-art').innerHTML = coast({ seed: 27, landmark: 'castle', horizon: 0.5 })
$('#sky-top').innerHTML = skyBand({ seed: 3 })
$('#tile-frame').insertAdjacentHTML('afterbegin', tileFrame())
$('#sky-story').innerHTML = skyBand({ seed: 15 })
$('#fountain-art').innerHTML = fountain()
$('#frame-holder').innerHTML = lineFrame()
$('#village').innerHTML = village()
$('#tile-strip').innerHTML = tileStrip()

// ── Textos ────────────────────────────────────────────────────
const pareja = `${boda.novia} & ${boda.novio}`
document.title = `${pareja} · Invitación de boda`
text('#env-card-names', pareja)
text('#bride', boda.novia)
text('#groom', boda.novio)
text('#invite-text', boda.invitacion)
text('#hero-month', meses[fecha.getMonth()])
text('#hero-day', String(fecha.getDate()))
text('#hero-year', String(fecha.getFullYear()))
text('#hero-venue', boda.lugar)
text('#hero-city', boda.ciudad)
text('#cd-date', boda.fechaTexto)
text('#signature', pareja)
text('#cel-title', boda.celebracion.titulo)
text('#cel-text', boda.celebracion.texto)
text('#cel-place', `${boda.lugar}, ${boda.direccion}`)
text('#cel-time', boda.celebracion.hora)
text('#cel-dress', boda.celebracion.vestimenta)
text('#day-sub', `Programa · ${boda.fechaTexto}`)
text('#footer-names', pareja)

const mapLink = $('#map-link')
if (/^https:\/\//.test(boda.mapa)) mapLink.href = boda.mapa
else mapLink.remove()

const story = $('#story-text')
boda.historia.forEach((p) => {
  const el = document.createElement('p')
  el.className = 'reveal'
  el.textContent = p
  story.append(el)
})

// Semana alrededor de la fecha, con corazón en el día
const week = $('#week')
for (let i = -2; i <= 2; i++) {
  const d = new Date(fecha)
  d.setDate(d.getDate() + i)
  const span = document.createElement('span')
  if (i === 0) {
    span.className = 'week-heart'
    span.innerHTML = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z"/></svg>'
    const n = document.createElement('b')
    n.textContent = d.getDate()
    span.append(n)
  } else {
    span.textContent = d.getDate()
  }
  week.append(span)
}

// Línea de tiempo
const tl = $('#timeline')
boda.programa.forEach((item, i) => {
  const li = document.createElement('li')
  li.className = `tl-item ${i % 2 ? 'right' : 'left'}`
  const ic = document.createElement('div')
  ic.className = 'tl-icon'
  ic.innerHTML = icon(item.icono, i + 2)
  const body = document.createElement('div')
  body.className = 'tl-body'
  const t = document.createElement('time')
  t.textContent = item.hora
  const h = document.createElement('h3')
  h.textContent = item.titulo
  body.append(t, h)
  li.append(ic, body)
  tl.append(li)
})

// ── Cuenta regresiva ──────────────────────────────────────────
const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') }
function tick() {
  let diff = Math.max(0, fecha - Date.now())
  const d = Math.floor(diff / 864e5); diff -= d * 864e5
  const h = Math.floor(diff / 36e5); diff -= h * 36e5
  const m = Math.floor(diff / 6e4); diff -= m * 6e4
  const s = Math.floor(diff / 1e3)
  cd.d.textContent = d
  cd.h.textContent = h
  cd.m.textContent = m
  cd.s.textContent = s
}
tick()
setInterval(tick, 1000)

// ── Música ────────────────────────────────────────────────────
const music = createMusic(boda.musica)
const musicBtn = $('#music-toggle')
function syncMusic() {
  musicBtn.classList.toggle('on', music.playing)
  musicBtn.setAttribute('aria-pressed', String(music.playing))
  musicBtn.setAttribute('aria-label', music.playing ? 'Pausar música' : 'Activar música')
}
musicBtn.addEventListener('click', async () => { await music.toggle(); syncMusic() })

// ── Abrir el sobre ────────────────────────────────────────────
const screen = $('#envelope-screen')
const envelope = $('#envelope')
const invite = $('#invite')
document.documentElement.classList.add('locked')

if (!reduce) {
  animate('#envelope', { y: [30, 0], opacity: [0, 1], rotate: [-2, 0] }, { duration: 1.1, ease })
  animate('#tap-hint', { opacity: [0, 1] }, { delay: 1, duration: 0.8 })
  animate('#ribbon-bow', { scale: [1, 1.06, 1] }, { delay: 1.6, duration: 1.6, repeat: Infinity, ease: 'easeInOut' })
}

let opened = false
async function openEnvelope() {
  if (opened) return
  opened = true
  music.start().then(syncMusic)
  const q = reduce ? 0.01 : 1
  animate('#tap-hint', { opacity: 0 }, { duration: 0.3 })
  // 1. se desata el lazo
  animate('#ribbon-bow', { scale: [1, 1.15, 0], rotate: [0, -10, 40], opacity: [1, 1, 0] }, { duration: 0.7 * q, ease })
  await animate('.ribbon-band', { scaleX: [1, 0], opacity: [1, 0] }, { duration: 0.6 * q, delay: 0.25 * q, ease })
  // 2. se abre la solapa
  await animate('#env-flap', { rotateX: [0, 180] }, { duration: 0.9 * q, ease: [0.6, 0, 0.3, 1] })
  $('#env-flap').style.zIndex = 0
  // 3. sale la tarjeta
  await animate('#env-card', { y: ['0%', '-62%'] }, { duration: 0.9 * q, ease })
  // 4. la tarjeta llena la pantalla
  invite.removeAttribute('aria-hidden')
  invite.classList.add('visible')
  animate('#envelope', { scale: [1, 1.25], opacity: [1, 0] }, { duration: 0.9 * q, ease })
  await animate(screen, { opacity: [1, 0] }, { duration: 0.9 * q, ease })
  screen.remove()
  document.documentElement.classList.remove('locked')
  revealHero()
}
envelope.addEventListener('click', openEnvelope)

// ── Animaciones al hacer scroll ───────────────────────────────
function revealHero() {
  if (reduce) return
  animate('#hero-art svg', { scale: [1.12, 1] }, { duration: 2.4, ease })
  animate('.hero-card', { y: [40, 0], opacity: [0, 1] }, { duration: 1.1, ease })
  animate('.reveal-hero', { y: [18, 0], opacity: [0, 1] }, { duration: 0.9, delay: stagger(0.15, { startDelay: 0.3 }), ease })
  animate('.scroll-cue', { opacity: [0, 1], y: [0, 6, 0] }, { delay: 1.6, duration: 2, repeat: Infinity })
}

if (!reduce) {
  document.querySelectorAll('.reveal').forEach((el) => (el.style.opacity = 0))
  inView('.reveal', (el) => {
    animate(el, { opacity: [0, 1], y: [26, 0] }, { duration: 0.9, ease })
  }, { margin: '0px 0px -12% 0px' })

  inView('.tile-frame', () => {
    const target = { d: Number(cd.d.textContent) }
    animate(0, target.d, { duration: 1.6, ease, onUpdate: (v) => (cd.d.textContent = Math.round(v)) })
  })

  document.querySelectorAll('.tl-item').forEach((el) => (el.style.opacity = 0))
  inView('.tl-item', (el) => {
    const fromX = el.classList.contains('left') ? -24 : 24
    animate(el, { opacity: [0, 1], x: [fromX, 0] }, { duration: 0.8, ease })
    animate(el.querySelector('.tl-icon'), { scale: [0.6, 1], rotate: [-8, 0] }, { duration: 0.9, ease })
  }, { margin: '0px 0px -10% 0px' })

  inView('.timeline', (el) => {
    animate(el, { '--line': [0, 1] }, { duration: 2.4, ease })
  })

  // Parallax suave en las ilustraciones
  scroll(animate('#fountain-art svg', { y: [-30, 30] }, { ease: 'linear' }), { target: $('#fountain-art'), offset: ['start end', 'end start'] })
  scroll(animate('#village svg', { y: [-20, 20] }, { ease: 'linear' }), { target: $('#village'), offset: ['start end', 'end start'] })
}

// ── Guardar en el calendario (.ics) ───────────────────────────
$('#add-calendar').addEventListener('click', () => {
  const pad = (n) => String(n).padStart(2, '0')
  const fmt = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
  const end = new Date(fecha.getTime() + 8 * 36e5)
  const clean = (s) => String(s).replace(/[\\;,\n]/g, ' ')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//invitacion-boda//ES', 'BEGIN:VEVENT',
    `UID:${fmt(fecha)}-boda@invitacion`, `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(fecha)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:${clean(`Boda de ${pareja}`)}`, `LOCATION:${clean(`${boda.lugar} ${boda.direccion}`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'boda.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})
