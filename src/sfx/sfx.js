/**
 * SFX ESTAFET: suara kecil yang disintesis langsung di browser (Web Audio),
 * tanpa file audio. Setiap jenis punya beberapa varian dan pitch sedikit acak
 * supaya tidak monoton. Volume rendah, bisa dimatikan dari tombol suara.
 */
const KEY = 'estafet.sfx.v1'
let ctx = null
let master = null
let muted = false
try {
  muted = localStorage.getItem(KEY) === 'off'
} catch {
  /* abaikan */
}

const listeners = new Set()
export const isMuted = () => muted
export function setMuted(v) {
  muted = v
  try {
    localStorage.setItem(KEY, v ? 'off' : 'on')
  } catch {
    /* abaikan */
  }
  listeners.forEach((fn) => fn(muted))
}
export function onMuteChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function audio() {
  if (muted) return null
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.32
    const comp = ctx.createDynamicsCompressor()
    master.connect(comp).connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

const jitter = (f, amt = 0.04) => f * (1 + (Math.random() * 2 - 1) * amt)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

/** Nada pendek dengan amplop halus. */
function tone({ freq, type = 'sine', at = 0, dur = 0.12, vol = 0.5, slide = 0, attack = 0.006 }) {
  const c = audio()
  if (!c) return
  const t = c.currentTime + at
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.02)
}

/** Desis lembut (untuk whoosh). */
function noise({ at = 0, dur = 0.25, vol = 0.18, from = 600, to = 3200, q = 0.9 }) {
  const c = audio()
  if (!c) return
  const t = c.currentTime + at
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = q
  f.frequency.setValueAtTime(from, t)
  f.frequency.exponentialRampToValueAtTime(to, t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(master)
  src.start(t)
  src.stop(t + dur + 0.02)
}

/* Skala pentatonik supaya nada acak tetap enak didengar. */
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]

const SOUNDS = {
  /** Klik umum: 3 varian. */
  tap: () =>
    pick([
      () => tone({ freq: jitter(880), type: 'triangle', dur: 0.06, vol: 0.28 }),
      () => tone({ freq: jitter(1200), type: 'sine', dur: 0.05, vol: 0.25, slide: 0.7 }),
      () => {
        tone({ freq: jitter(660), type: 'triangle', dur: 0.05, vol: 0.22 })
        tone({ freq: jitter(990), type: 'sine', at: 0.025, dur: 0.05, vol: 0.14 })
      },
    ])(),
  /** Memilih opsi: dua nada naik, nada acak dari pentatonik. */
  select: () => {
    const i = Math.floor(Math.random() * (PENTA.length - 2))
    tone({ freq: PENTA[i], type: 'triangle', dur: 0.09, vol: 0.32 })
    tone({ freq: PENTA[i + 2], type: 'sine', at: 0.06, dur: 0.14, vol: 0.28 })
  },
  /** Centang: petik naik, 3 varian. */
  check: () =>
    pick([
      () => {
        tone({ freq: jitter(740), type: 'sine', dur: 0.08, vol: 0.32 })
        tone({ freq: jitter(1110), type: 'sine', at: 0.05, dur: 0.16, vol: 0.28 })
      },
      () => tone({ freq: jitter(620), type: 'triangle', dur: 0.18, vol: 0.34, slide: 1.9 }),
      () => {
        tone({ freq: jitter(988), type: 'sine', dur: 0.06, vol: 0.26 })
        tone({ freq: jitter(1318), type: 'sine', at: 0.04, dur: 0.06, vol: 0.22 })
        tone({ freq: jitter(1760), type: 'sine', at: 0.08, dur: 0.12, vol: 0.18 })
      },
    ])(),
  /** Batal centang: nada turun pelan. */
  uncheck: () => tone({ freq: jitter(700), type: 'triangle', dur: 0.14, vol: 0.24, slide: 0.55 }),
  /** Lanjut: whoosh naik + nada, 3 varian. */
  next: () =>
    pick([
      () => {
        noise({ dur: 0.22, from: 500, to: 3600, vol: 0.12 })
        tone({ freq: jitter(784), type: 'sine', at: 0.08, dur: 0.14, vol: 0.24 })
      },
      () => {
        noise({ dur: 0.18, from: 900, to: 4200, vol: 0.1 })
        tone({ freq: jitter(587), type: 'triangle', at: 0.05, dur: 0.1, vol: 0.22 })
        tone({ freq: jitter(880), type: 'triangle', at: 0.11, dur: 0.14, vol: 0.2 })
      },
      () => tone({ freq: jitter(520), type: 'sine', dur: 0.2, vol: 0.3, slide: 1.6 }),
    ])(),
  /** Kembali: whoosh turun. */
  back: () => {
    noise({ dur: 0.2, from: 3000, to: 500, vol: 0.1 })
    tone({ freq: jitter(660), type: 'sine', at: 0.04, dur: 0.12, vol: 0.18, slide: 0.7 })
  },
  /** Pindah halaman: desis sangat halus. */
  page: () => noise({ dur: pick([0.28, 0.34]), from: pick([400, 700]), to: pick([2400, 3000]), vol: 0.06, q: 0.6 }),
  /** Bintang / jagoan: kilau 3 nada acak. */
  star: () => {
    const base = pick([0, 1, 2])
    ;[0, 1, 2].forEach((k) => tone({ freq: PENTA[base + k] * 2, type: 'sine', at: k * 0.05, dur: 0.18, vol: 0.18 }))
  },
  /** Unggah berkas: blub naik. */
  upload: () => {
    tone({ freq: jitter(300), type: 'sine', dur: 0.16, vol: 0.32, slide: 2.6 })
    tone({ freq: jitter(1320), type: 'sine', at: 0.15, dur: 0.12, vol: 0.18 })
  },
  /** Mode / toggle. */
  toggle: () => tone({ freq: pick([440, 523, 587]), type: 'square', dur: 0.04, vol: 0.08 }),
  /** AI berpikir: dua gelembung. */
  ai: () => {
    tone({ freq: jitter(880), type: 'sine', dur: 0.1, vol: 0.18, slide: 1.3 })
    tone({ freq: jitter(1175), type: 'sine', at: 0.12, dur: 0.12, vol: 0.16, slide: 1.3 })
  },
  /** Berhasil: arpeggio, 2 varian. */
  success: () =>
    pick([
      () => [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => tone({ freq: f, type: 'triangle', at: k * 0.07, dur: 0.26, vol: 0.24 })),
      () => [587.33, 739.99, 880, 1174.66].forEach((f, k) => tone({ freq: f, type: 'sine', at: k * 0.06, dur: 0.3, vol: 0.24 })),
    ])(),
  /** Fitur terbuka. */
  unlock: () => {
    noise({ dur: 0.3, from: 1200, to: 6000, vol: 0.08 })
    ;[783.99, 1046.5, 1567.98].forEach((f, k) => tone({ freq: f, type: 'sine', at: 0.05 + k * 0.07, dur: 0.22, vol: 0.18 }))
  },
  /** Lewati. */
  skip: () => {
    noise({ dur: 0.16, from: 800, to: 5000, vol: 0.09 })
    tone({ freq: jitter(988), type: 'triangle', at: 0.06, dur: 0.08, vol: 0.18 })
  },
}

let last = 0
let pending = 0
function raw(name) {
  last = performance.now()
  try {
    ;(SOUNDS[name] || SOUNDS.tap)()
  } catch {
    /* audio diblokir, abaikan */
  }
}
/** Bunyi pilihan kode. Menggantikan bunyi klik umum dari klik yang sama. */
export function play(name = 'tap') {
  clearTimeout(pending)
  if (performance.now() - last < 30) return
  raw(name)
}

/**
 * Bunyi otomatis untuk semua klik. Elemen bisa memilih bunyinya sendiri
 * dengan data-sfx="check" (atau "none" untuk diam).
 */
export function installGlobalSfx(router) {
  document.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest('[data-sfx], button, a, [role="button"], input[type="checkbox"], label')
      if (!el) return
      const explicit = el.getAttribute('data-sfx')
      if (explicit === 'none') return
      let name = explicit || 'tap'
      if (!explicit && !el.matches('a')) {
        const cls = el.className?.baseVal ?? el.className ?? ''
        if (/bg-gold|grad-primary/.test(cls)) name = 'next'
        else if (/bg-navy/.test(cls)) name = 'select'
      }
      if (!explicit && el.matches('input[type="checkbox"]')) name = el.checked ? 'check' : 'uncheck'
      if (!explicit && (el.disabled || el.getAttribute('aria-disabled') === 'true')) return
      // Ditunda sebentar: kalau handler klik memanggil play() sendiri, bunyi itu yang dipakai.
      clearTimeout(pending)
      pending = setTimeout(() => raw(name), 0)
    },
    { capture: true },
  )
  let first = true
  router?.afterEach((to, from) => {
    if (first) return (first = false)
    if (to.path !== from.path && performance.now() - last > 250) setTimeout(() => play('page'), 60)
  })
}
