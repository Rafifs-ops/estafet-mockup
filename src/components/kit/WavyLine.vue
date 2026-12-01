<script setup>
import { computed } from 'vue'
/**
 * Garis bergelombang ala roadmap, pengganti garis lurus.
 * progress 0-100 mengisi garis dengan warna solid dari awal.
 */
const props = defineProps({
  progress: { type: Number, default: 0 },
  color: { type: String, default: '#F8B638' },
  track: { type: String, default: '#E6D9C5' },
  vertical: Boolean,
  waves: { type: Number, default: 2 },
  amp: { type: Number, default: 5 },
  width: { type: Number, default: 3 },
  dashed: { type: Boolean, default: true },
})
// Panjang sumbu 100, gelombang sinus halus dengan kurva kubik
const d = computed(() => {
  const n = props.waves * 2
  const step = 100 / n
  let path = `M 0 ${props.amp + props.width}`
  for (let i = 0; i < n; i++) {
    const x0 = i * step
    const x1 = x0 + step
    const y = props.amp + props.width + (i % 2 === 0 ? -props.amp : props.amp)
    path += ` C ${x0 + step / 2} ${y}, ${x0 + step / 2} ${y}, ${x1} ${props.amp + props.width}`
  }
  return path
})
const h = computed(() => props.amp * 2 + props.width * 2)
</script>

<template>
  <svg
    class="block shrink-0 overflow-visible"
    :class="vertical ? 'h-full' : 'w-full'"
    :style="vertical ? { width: `${h}px` } : { height: `${h}px` }"
    :viewBox="vertical ? `0 0 ${h} 100` : `0 0 100 ${h}`"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <g :transform="vertical ? `rotate(90 ${h / 2} ${h / 2}) translate(0 0)` : undefined">
      <path :d="d" fill="none" :stroke="track" :stroke-width="width" :stroke-dasharray="dashed ? '5 6' : undefined" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      <path
        :d="d"
        fill="none"
        :stroke="color"
        :stroke-width="width"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
        pathLength="100"
        stroke-dasharray="100 100"
        :stroke-dashoffset="100 - Math.max(0, Math.min(100, progress))"
        class="transition-[stroke-dashoffset] duration-1000 ease-out"
      />
    </g>
  </svg>
</template>
