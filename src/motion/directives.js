/**
 * Gerak yang merespons perilaku user, halus dan tidak berlebihan.
 * Semua mati otomatis jika user memilih "kurangi gerak".
 */
const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * v-reveal: muncul saat masuk layar dan pergi lagi saat keluar (dua arah).
 * Varian lewat argumen: v-reveal:left, :right, :scale, :blur, :tilt, :clip, :up (bawaan).
 * Nilai angka memberi jeda bertingkat: v-reveal:scale="2".
 */
const VARIANTS = ['up', 'scale', 'left', 'blur', 'right', 'tilt']
let io = null
function observer() {
  if (io) return io
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const el = e.target
        if (e.isIntersecting) {
          el.classList.add('is-in')
          el.classList.remove('is-above')
        } else if (el.classList.contains('is-in') || el.classList.contains('is-above')) {
          el.classList.remove('is-in')
          el.classList.toggle('is-above', e.boundingClientRect.top < 0)
        }
      })
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
  )
  return io
}
function arm(el, variant, delayIndex = 0) {
  el.classList.add('reveal')
  el.dataset.rv = variant
  el.style.setProperty('--reveal-delay', `${delayIndex * 70}ms`)
  observer().observe(el)
}
export const reveal = {
  mounted(el, binding) {
    if (reduce()) return
    arm(el, binding.arg || 'up', Number(binding.value) || 0)
  },
  unmounted(el) {
    io?.unobserve(el)
  },
}

/**
 * v-auto-reveal: dipasang di pembungkus konten halaman. Memberi animasi masuk/keluar
 * yang bervariasi ke kartu, bagian, dan judul di semua halaman tanpa menandai satu per satu.
 */
const CANDIDATES = [
  'section',
  'article',
  'h2',
  '.card-surface',
  '.glass',
  '[class*="rounded-["][class*="bg-white"]',
  '[class*="rounded-["][class*="border-2"]',
  '[class*="rounded-3xl"]',
  '[data-reveal-auto]',
].join(',')
function scan(root) {
  if (reduce() || !root) return
  const vh = window.innerHeight
  const all = [...root.querySelectorAll(CANDIDATES)].filter((el) => {
    if (el.closest('[data-no-reveal], .fixed, .sticky, [role="dialog"]')) return false
    if (el.classList.contains('reveal') || el.classList.contains('rise') || el.classList.contains('pop')) return false
    if (el.closest('.rise, .pop') && el.closest('.rise, .pop') !== el) return false
    const r = el.getBoundingClientRect()
    return r.height > 24 && r.height < vh * 1.15 && r.width > 60
  })
  // Pakai yang paling dalam (daun) supaya kartu dalam grid bisa muncul bergantian.
  const leaves = all.filter((el) => !all.some((o) => o !== el && el.contains(o)))
  leaves.forEach((el, i) => {
    const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => leaves.includes(c)) : []
    const order = Math.max(0, sibs.indexOf(el))
    const variant = el.tagName === 'H2' ? 'clip' : sibs.length > 2 ? (i % 2 ? 'scale' : 'up') : VARIANTS[i % VARIANTS.length]
    arm(el, variant, order % 5)
  })
}
export const autoReveal = {
  mounted(el) {
    el._scan = () => setTimeout(() => requestAnimationFrame(() => scan(el)), 80)
    el._scan()
    el._mo = new MutationObserver(() => {
      clearTimeout(el._mt)
      el._mt = setTimeout(() => scan(el), 160)
    })
    el._mo.observe(el, { childList: true, subtree: true })
  },
  unmounted(el) {
    el._mo?.disconnect()
  },
}

/**
 * v-scrub: menulis --p (0 sampai 1) sesuai posisi scroll elemen. Animasi yang memakai --p
 * ikut maju saat scroll turun dan mundur saat scroll naik.
 * Pakai pada pembungkus tinggi dengan isi sticky.
 */
const scrubbed = new Set()
let scrubRaf = 0
function updateScrub() {
  scrubRaf = 0
  const vh = window.innerHeight
  scrubbed.forEach((el) => {
    const r = el.getBoundingClientRect()
    const mode = el._scrubMode
    let p
    if (mode === 'pass') p = (vh - r.top) / (vh + r.height) // dari masuk bawah sampai keluar atas
    else if (mode === 'top') p = -r.top / Math.max(1, r.height) // dari posisi awal sampai bagian habis
    else p = -r.top / Math.max(1, r.height - vh) // selama isi sticky menempel
    p = Math.min(1, Math.max(0, p))
    if (Math.abs((el._p ?? -1) - p) > 0.001) {
      el._p = p
      el.style.setProperty('--p', p.toFixed(4))
      el._onScrub?.(p)
    }
  })
}
function onScroll() {
  if (!scrubRaf) scrubRaf = requestAnimationFrame(updateScrub)
}
export const scrub = {
  mounted(el, binding) {
    el._scrubMode = binding.arg || 'pin'
    if (typeof binding.value === 'function') el._onScrub = binding.value
    if (scrubbed.size === 0) {
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })
    }
    scrubbed.add(el)
    if (reduce()) el.style.setProperty('--p', '1')
    else onScroll()
  },
  unmounted(el) {
    scrubbed.delete(el)
    if (scrubbed.size === 0) {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  },
}

/** v-tilt: kartu sedikit miring mengikuti mouse (maks 4 derajat). */
export const tilt = {
  mounted(el, binding) {
    if (reduce() || window.matchMedia('(hover: none)').matches) return
    const max = Number(binding.value) || 4
    el.style.transition =
      'transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), opacity 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) var(--reveal-delay, 0ms), filter 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) var(--reveal-delay, 0ms)'
    el.style.transformStyle = 'preserve-3d'
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`
    }
    const leave = () => (el.style.transform = '')
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
    el._tilt = { move, leave }
  },
  unmounted(el) {
    if (!el._tilt) return
    el.removeEventListener('mousemove', el._tilt.move)
    el.removeEventListener('mouseleave', el._tilt.leave)
  },
}

/** v-parallax="12": lapisan bergeser sedikit mengikuti mouse di seluruh jendela. */
const layers = new Set()
let raf = 0
let mx = 0
let my = 0
function onMove(e) {
  mx = e.clientX / window.innerWidth - 0.5
  my = e.clientY / window.innerHeight - 0.5
  if (!raf)
    raf = requestAnimationFrame(() => {
      layers.forEach((el) => {
        const d = el._depth
        el.style.translate = `${(mx * d).toFixed(1)}px ${(my * d).toFixed(1)}px`
      })
      raf = 0
    })
}
export const parallax = {
  mounted(el, binding) {
    if (reduce() || window.matchMedia('(hover: none)').matches) return
    el._depth = Number(binding.value) || 10
    el.style.transition = 'translate 0.6s cubic-bezier(0.2, 0.7, 0.2, 1)'
    if (layers.size === 0) window.addEventListener('mousemove', onMove, { passive: true })
    layers.add(el)
  },
  unmounted(el) {
    layers.delete(el)
    if (layers.size === 0) window.removeEventListener('mousemove', onMove)
  },
}

/** v-magnet: tombol tertarik sedikit ke arah kursor. */
export const magnet = {
  mounted(el) {
    if (reduce() || window.matchMedia('(hover: none)').matches) return
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - (r.left + r.width / 2)
      const y = e.clientY - (r.top + r.height / 2)
      el.style.translate = `${(x * 0.12).toFixed(1)}px ${(y * 0.18).toFixed(1)}px`
    }
    const leave = () => (el.style.translate = '0 0')
    el.style.transition = 'translate 0.3s cubic-bezier(0.2, 0.7, 0.2, 1)'
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
  },
}

/**
 * v-fold: teks penjelasan panjang dilipat jadi tombol kecil "Lihat penjelasan".
 * Bawaan: tertutup. Yang penting tetap tampil: beri data-keep pada elemen atau pembungkusnya.
 * Tidak menambah elemen baru (aman untuk Vue), hanya atribut data-fold.
 */
const FOLD_MIN = 48
const FOLD_SKIP = 'button, a, label, textarea, input, [data-keep], [role="dialog"], .fixed, mark, li'
function foldScan(root) {
  root.querySelectorAll('p').forEach((p) => {
    if (p.dataset.fold) return
    if (p.closest(FOLD_SKIP)) return
    const cls = typeof p.className === 'string' ? p.className : ''
    if (!/text-(body|muted)|text-white\/|text-\w+-ink\/|text-navy-light/.test(cls)) return
    if (/danger|warning/.test(cls)) return
    if (/font-(bold|semibold)/.test(cls) && !/text-muted/.test(cls)) return
    const text = (p.textContent || '').trim()
    if (text.length < FOLD_MIN || text.includes('·') || /truncate/.test(cls)) return // data ringkas, bukan penjelasan
    p.dataset.fold = 'closed'
    p.setAttribute('role', 'button')
    p.setAttribute('tabindex', '0')
    p.setAttribute('aria-expanded', 'false')
    p.setAttribute('data-sfx', 'toggle')
  })
}
function foldToggle(p) {
  const open = p.dataset.fold !== 'open'
  p.dataset.fold = open ? 'open' : 'closed'
  p.setAttribute('aria-expanded', String(open))
}
export const fold = {
  mounted(el) {
    el._foldScan = () => foldScan(el)
    setTimeout(el._foldScan, 30)
    el._foldMo = new MutationObserver(() => {
      clearTimeout(el._foldT)
      el._foldT = setTimeout(el._foldScan, 60)
    })
    el._foldMo.observe(el, { childList: true, subtree: true })
    el._foldClick = (e) => {
      const p = e.target.closest('[data-fold]')
      if (!p || !el.contains(p)) return
      if (window.getSelection?.().toString()) return
      foldToggle(p)
    }
    el._foldKey = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      const p = e.target.closest?.('[data-fold]')
      if (!p) return
      e.preventDefault()
      foldToggle(p)
    }
    el.addEventListener('click', el._foldClick)
    el.addEventListener('keydown', el._foldKey)
  },
  unmounted(el) {
    el._foldMo?.disconnect()
    el.removeEventListener('click', el._foldClick)
    el.removeEventListener('keydown', el._foldKey)
  },
}
