<script setup>
import WavyLine from '@/components/kit/WavyLine.vue'
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'

/**
 * Jalur berkelok ala Roadmap Belajar: node bernomor dihubungkan garis putus-putus,
 * kartu modul bergantian kiri dan kanan. Di layar kecil menjadi daftar vertikal.
 * items: [{ id, title, meta, note, status: 'done'|'active'|'locked', to, cta }]
 */
const props = defineProps({ items: { type: Array, required: true } })

const ROW = 168
// Posisi node (persen lebar) bergantian, mengikuti pola kelokan Roadmap Belajar
const X = [44, 56, 37, 56, 37, 56, 44]
const nodes = computed(() =>
  props.items.map((item, i) => ({ ...item, x: X[i % X.length], y: i * ROW + 52, left: i % 2 === 0 })),
)
const height = computed(() => props.items.length * ROW + 24)

const pathD = computed(() => {
  const n = nodes.value
  let d = ''
  for (let i = 0; i < n.length - 1; i++) {
    const a = n[i]
    const b = n[i + 1]
    const my = (a.y + b.y) / 2
    d += `${i === 0 ? `M ${a.x} ${a.y}` : ''} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y} `
  }
  return d
})

// Segmen yang sudah dilewati digambar solid
const donePath = computed(() => {
  const n = nodes.value
  const last = n.findIndex((x) => x.status !== 'done')
  const upto = last === -1 ? n.length - 1 : last
  let d = ''
  for (let i = 0; i < upto; i++) {
    const a = n[i]
    const b = n[i + 1]
    const my = (a.y + b.y) / 2
    d += `${i === 0 ? `M ${a.x} ${a.y}` : ''} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y} `
  }
  return d
})
</script>

<template>
  <!-- Desktop dan tablet: berkelok -->
  <div class="relative hidden sm:block" :style="{ height: `${height}px` }">
    <svg class="absolute inset-0 h-full w-full" :viewBox="`0 0 100 ${height}`" preserveAspectRatio="none" aria-hidden="true">
      <path :d="pathD" fill="none" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="7 8" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      <path v-if="donePath" :d="donePath" fill="none" stroke="#1e3658" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    </svg>

    <div v-for="(n, i) in nodes" :key="n.id">
      <!-- Node -->
      <div class="absolute -translate-x-1/2 -translate-y-1/2" :style="{ left: `${n.x}%`, top: `${n.y}px` }">
        <span v-if="n.status === 'active'" class="absolute inset-0 -m-2.5 rounded-full bg-gold/25" aria-hidden="true" />
        <span
          class="relative grid place-items-center rounded-full font-bold"
          :class="[
            n.status === 'active'
              ? 'size-12 bg-gold text-[18px] text-ink shadow-[0_4px_0_0_#9a6a08]'
              : n.status === 'done'
                ? 'size-10 bg-navy text-[15px] text-white shadow-[0_3px_0_0_#172b46]'
                : 'size-10 border border-line bg-surface-alt text-[15px] text-muted',
          ]"
        >
          <AppIcon v-if="n.status === 'done'" name="check" :size="18" :stroke-width="2.6" />
          <template v-else>{{ i + 1 }}</template>
          <span
            v-if="n.status === 'locked'"
            class="absolute -right-1 -bottom-1 grid size-[18px] place-items-center rounded-full border border-line bg-white text-muted"
          >
            <AppIcon name="lock" :size="10" :stroke-width="2.2" />
          </span>
        </span>
      </div>

      <!-- Kartu -->
      <div
        class="absolute max-w-[330px] -translate-y-[38px]"
        :style="
          n.left
            ? { right: `calc(${100 - n.x}% + 40px)`, top: `${n.y}px`, width: `calc(${n.x}% - 48px)` }
            : { left: `calc(${n.x}% + 40px)`, top: `${n.y}px`, width: `calc(${100 - n.x}% - 48px)` }
        "
      >
        <slot name="card" :item="n" :index="i" />
      </div>
    </div>
  </div>

  <!-- Mobile: daftar vertikal -->
  <ol class="relative space-y-4 sm:hidden">
    <div class="absolute top-6 bottom-6 left-[13px]"><WavyLine vertical :progress="0" :waves="6" :amp="4" /></div>
    <li v-for="(n, i) in nodes" :key="n.id" class="relative flex items-start gap-4">
      <span
        class="relative z-10 mt-2 grid size-10 shrink-0 place-items-center rounded-full font-bold"
        :class="
          n.status === 'active'
            ? 'bg-gold text-ink shadow-[0_4px_0_0_#9a6a08] ring-4 ring-gold/25'
            : n.status === 'done'
              ? 'bg-navy text-white'
              : 'border border-line bg-surface-alt text-muted'
        "
      >
        <AppIcon v-if="n.status === 'done'" name="check" :size="17" :stroke-width="2.6" />
        <template v-else>{{ i + 1 }}</template>
      </span>
      <div class="min-w-0 flex-1"><slot name="card" :item="n" :index="i" /></div>
    </li>
  </ol>
</template>
