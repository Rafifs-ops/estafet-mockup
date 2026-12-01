<script setup>
defineProps({ tone: { type: String, default: 'cream' }, icon: { type: String, default: '' } })
import AppIcon from '@/components/ui/AppIcon.vue'
const map = {
  cream: 'bg-surface-alt text-body',
  gold: 'bg-gold text-ink',
  goldsoft: 'bg-gold-light text-gold-deep',
  navy: 'bg-navy text-white',
  navysoft: 'bg-navy-soft text-navy',
  coral: 'bg-coral-soft text-coral-ink',
  sky: 'bg-sky-soft text-sky-ink',
  leaf: 'bg-leaf-soft text-leaf-ink',
  honey: 'bg-honey-soft text-honey-ink',
  white: 'bg-white text-ink',
}
</script>

<template>
  <span class="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold whitespace-nowrap" :class="map[tone] || map.cream">
    <AppIcon v-if="icon" :name="icon" :size="13" :stroke-width="2.2" />
    <slot />
  </span>
</template>
