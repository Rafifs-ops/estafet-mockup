<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { TONES } from './tones'

/** Panel atas berwarna seperti mockup: tombol kembali, judul, XP, lencana, dan slot visual. */
const props = defineProps({
  tone: { type: String, default: 'navy' },
  back: { type: [String, Object], default: null },
  center: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  sub: { type: String, default: '' },
  xp: { type: [Number, String], default: null },
  badge: { type: String, default: '' },
})
const t = computed(() => TONES[props.tone] || TONES.navy)
</script>

<template>
  <section class="rise relative overflow-hidden rounded-[28px] px-5 pt-4 pb-6 sm:px-7 sm:pt-5 sm:pb-7" :class="[t.bg, t.text]">
    <slot name="decor" />
    <div class="relative flex items-center gap-3">
      <RouterLink
        v-if="back"
        :to="back"
        class="grid size-10 shrink-0 place-items-center rounded-xl transition-colors"
        :class="tone === 'navy' ? 'bg-white/12 hover:bg-white/20' : 'bg-white/80 hover:bg-white'"
        aria-label="Kembali"
      >
        <AppIcon name="chevron-left" :size="20" :stroke-width="2.2" />
      </RouterLink>
      <p v-if="center" class="min-w-0 flex-1 truncate text-center text-[14px] font-semibold">{{ center }}</p>
      <span v-else class="flex-1" />
      <span v-if="xp !== null" class="num pop inline-flex h-7 items-center rounded-full px-3 text-[12px] font-bold" :class="tone === 'navy' ? 'bg-gold text-ink' : 'bg-white text-ink'">+{{ xp }} XP</span>
      <span v-if="badge" class="pop inline-flex h-7 items-center gap-1 rounded-full bg-gold px-3 text-[12px] font-bold text-ink">{{ badge }}</span>
    </div>
    <div class="relative">
      <p v-if="eyebrow" class="mt-4 text-[13px] font-semibold" :class="t.sub">{{ eyebrow }}</p>
      <h1 v-if="title" class="mt-1 text-[26px] leading-[1.15] font-bold text-[inherit] sm:text-[30px]">{{ title }}</h1>
      <p v-if="sub" class="mt-1.5 max-w-xl text-[14px] leading-relaxed" :class="t.sub">{{ sub }}</p>
      <slot />
    </div>
  </section>
</template>
