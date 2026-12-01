<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
/** Angka menghitung naik saat terlihat di layar. */
const props = defineProps({
  value: { type: Number, required: true },
  decimals: { type: Number, default: 0 },
  prefix: { type: String, default: '' },
  suffix: { type: String, default: '' },
  duration: { type: Number, default: 1400 },
})
const el = ref(null)
const shown = ref(0)
let io
function run() {
  const start = performance.now()
  const tick = (now) => {
    const t = Math.min(1, (now - start) / props.duration)
    shown.value = props.value * (1 - Math.pow(1 - t, 3))
    if (t < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
onMounted(() => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return (shown.value = props.value)
  io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      run()
      io.disconnect()
    }
  })
  io.observe(el.value)
})
onBeforeUnmount(() => io?.disconnect())
const fmt = (n) => n.toLocaleString('id-ID', { minimumFractionDigits: props.decimals, maximumFractionDigits: props.decimals })
</script>

<template>
  <span ref="el" class="num">{{ prefix }}{{ fmt(shown) }}{{ suffix }}</span>
</template>
