<script setup>
import { computed } from 'vue'
const props = defineProps({
  value: { type: Number, default: 0 },
  size: { type: Number, default: 56 },
  stroke: { type: Number, default: 6 },
  color: { type: String, default: '#F8B638' },
  track: { type: String, default: '#F0E6D6' },
  label: { type: String, default: '' },
})
const r = computed(() => (props.size - props.stroke) / 2)
const c = computed(() => 2 * Math.PI * r.value)
const off = computed(() => c.value * (1 - Math.max(0, Math.min(100, props.value)) / 100))
</script>

<template>
  <span class="relative inline-grid shrink-0 place-items-center" :style="{ width: `${size}px`, height: `${size}px` }">
    <svg :width="size" :height="size" class="-rotate-90">
      <circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" :stroke="track" :stroke-width="stroke" />
      <circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" :stroke="color" :stroke-width="stroke" stroke-linecap="round" :stroke-dasharray="c" :stroke-dashoffset="off" class="transition-[stroke-dashoffset] duration-700 ease-out" />
    </svg>
    <span class="num absolute text-[12px] font-bold text-ink"><slot>{{ label }}</slot></span>
  </span>
</template>
