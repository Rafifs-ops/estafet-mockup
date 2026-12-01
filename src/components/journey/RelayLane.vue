<script setup>
import WavyLine from '@/components/kit/WavyLine.vue'
/**
 * Lintasan estafet 5 langkah. Node bulat seperti stepper mockup, garis antar node,
 * tongkat emas di node aktif.
 */
defineProps({
  legs: { type: Array, required: true },
  current: { type: Number, default: 0 },
  dark: Boolean,
  compact: Boolean,
})
</script>

<template>
  <ol class="flex items-start">
    <li v-for="(leg, i) in legs" :key="leg.key" class="flex min-w-0 flex-1 items-start last:flex-none">
      <RouterLink :to="leg.to" class="group flex w-[58px] shrink-0 flex-col items-center text-center sm:w-[72px] xl:w-[92px]">
        <span class="relative grid size-12 place-items-center">
          <span v-if="i === current" class="absolute inset-0 -m-1.5 rounded-full" :class="dark ? 'bg-gold/30' : 'bg-gold/25'" />
          <svg class="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="21" fill="none" :stroke="dark ? 'rgba(255,255,255,0.16)' : '#F0E6D6'" stroke-width="4" />
            <circle cx="24" cy="24" r="21" fill="none" stroke="#F8B638" stroke-width="4" stroke-linecap="round" :stroke-dasharray="132" :stroke-dashoffset="132 * (1 - leg.progress / 100)" class="transition-[stroke-dashoffset] duration-700 ease-out" />
          </svg>
          <span
            class="relative grid size-9 place-items-center rounded-full text-[14px] font-bold"
            :class="leg.progress >= 100 ? 'bg-gold text-ink' : i === current ? (dark ? 'bg-white text-navy' : 'bg-navy text-white') : dark ? 'bg-white/10 text-white/70' : 'bg-surface-alt text-muted'"
          >
            <svg v-if="leg.progress >= 100" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12.5 5 5L20 6.5" /></svg>
            <template v-else>{{ i + 1 }}</template>
          </span>
        </span>
        <span v-if="!compact" class="mt-2 text-[11px] leading-tight font-semibold sm:text-[13px]" :class="dark ? 'text-white' : 'text-ink'">{{ leg.title }}</span>
        <span v-if="!compact && i === current" class="baton mt-1.5" />
      </RouterLink>
      <div v-if="i < legs.length - 1" class="mt-[17px] min-w-0 flex-1 px-0.5">
        <WavyLine :progress="leg.progress >= 100 ? 100 : 0" :track="dark ? 'rgba(255,255,255,0.22)' : '#E6D9C5'" :waves="1" :amp="5" />
      </div>
    </li>
  </ol>
</template>
