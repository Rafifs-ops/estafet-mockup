<script setup>
import { onMounted } from 'vue'
import { play } from '@/sfx/sfx'
/** Hujan konfeti sekali saat menang. Warna dari palet langkah, bukan acak. */
const colors = ['#F8B638', '#E2725B', '#2F7FA8', '#2F8F6B', '#1E3658', '#D9A21B']
const bits = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 7) * 0.07}s`,
  dx: `${((i * 53) % 120) - 60}px`,
  rot: `${(i * 97) % 360}deg`,
  color: colors[i % colors.length],
  w: i % 3 === 0 ? 10 : 6,
  h: i % 3 === 0 ? 4 : 8,
}))
onMounted(() => play('success'))
</script>

<template>
  <div class="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden" aria-hidden="true">
    <span
      v-for="(b, i) in bits"
      :key="i"
      class="absolute top-0 rounded-[2px]"
      :style="{ left: b.left, width: `${b.w}px`, height: `${b.h}px`, background: b.color, '--dx': b.dx, '--rot': b.rot, animation: `confetti-fall 1.6s ${b.delay} cubic-bezier(0.2,0.6,0.3,1) both` }"
    />
  </div>
</template>
