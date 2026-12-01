/**
 * Gerak yang merespons perilaku user, halus dan tidak berlebihan.
 * Semua mati otomatis jika user memilih "kurangi gerak".
 */
const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** v-reveal: muncul pelan saat masuk layar. v-reveal="2" memberi jeda bertingkat. */
let io = null
function observer() {
  if (io) return io
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  )
  return io
}
export const reveal = {
  mounted(el, binding) {
    if (reduce()) return
    el.classList.add('reveal')
    if (binding.value) el.style.setProperty('--reveal-delay', `${Number(binding.value) * 70}ms`)
    observer().observe(el)
  },
  unmounted(el) {
    io?.unobserve(el)
  },
}

/** v-tilt: kartu sedikit miring mengikuti mouse (maks 4 derajat). */
export const tilt = {
  mounted(el, binding) {
    if (reduce() || window.matchMedia('(hover: none)').matches) return
    const max = Number(binding.value) || 4
    el.style.transition = 'transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1)'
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
