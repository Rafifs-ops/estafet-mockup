<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageHero from '@/components/kit/PageHero.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import { useJourneyStore } from '@/stores/journey'

const journey = useJourneyStore()
const a = (k) => journey.answerOf(k)

const swot = [
  { key: 'swot.s', label: 'Kekuatan', icon: 'trending-up', cls: 'bg-leaf-soft text-leaf-ink', chip: 'bg-leaf' },
  { key: 'swot.w', label: 'Kelemahan', icon: 'alert-triangle', cls: 'bg-coral-soft text-coral-ink', chip: 'bg-coral' },
  { key: 'swot.o', label: 'Peluang', icon: 'compass', cls: 'bg-sky-soft text-sky-ink', chip: 'bg-sky' },
  { key: 'swot.t', label: 'Tantangan', icon: 'shield', cls: 'bg-honey-soft text-honey-ink', chip: 'bg-honey' },
]
const ikigai = [
  ['Suka', 'ikigai.suka', 'bg-tangerine'],
  ['Kuasai', 'ikigai.kuasai', 'bg-sky'],
  ['Dibutuhkan', 'ikigai.butuh', 'bg-gold'],
]

const thread = computed(() => {
  const text = a('benang_merah')
  const pick = (label, next) => {
    const v = text.match(new RegExp(`${label}:\\s*(.*?)(?=${next ? `${next}:` : '$'})`, 'is'))?.[1]?.trim() || ''
    return v.charAt(0).toUpperCase() + v.slice(1)
  }
  return [
    { label: 'Akar', text: pick('Akar', 'Sekarang') },
    { label: 'Sekarang', text: pick('Sekarang', 'Arah') },
    { label: 'Arah', text: pick('Arah', '') },
  ]
})
</script>

<template>
  <div class="mx-auto max-w-[920px] space-y-5">
    <PageHero tone="navy" back="/kenali-diri" center="Hasil langkah 2" badge="Lencana kompas" data-tour="ikigai">
      <div class="grid items-center gap-4 pt-2 sm:grid-cols-[minmax(0,340px)_1fr]">
        <svg viewBox="0 0 320 280" class="w-full" role="img" aria-label="Ikigai">
          <circle cx="118" cy="110" r="88" fill="#F2994A" fill-opacity="0.9" />
          <circle cx="202" cy="110" r="88" fill="#2F7FA8" fill-opacity="0.75" />
          <circle cx="160" cy="180" r="88" fill="#F8B638" fill-opacity="0.8" />
          <circle cx="160" cy="140" r="22" fill="#fff" />
          <path d="M160 127 l6 13 -6 13 -6 -13z" fill="#1E3658" />
          <text x="62" y="80" font-size="13" font-weight="700" fill="#3a1d05">Suka</text>
          <text x="222" y="80" font-size="13" font-weight="700" fill="#fff">Kuasai</text>
          <text x="140" y="246" font-size="13" font-weight="700" fill="#3a2a00">Butuh</text>
        </svg>
        <div class="space-y-2.5">
          <div v-for="(c, i) in ikigai" :key="c[0]" class="rise flex gap-3 rounded-2xl bg-white/8 p-3" :class="`rise-${i + 1}`">
            <span class="mt-1 size-3 shrink-0 rounded-full" :class="c[2]" />
            <div>
              <p class="text-[12px] font-bold text-white/60">{{ c[0] }}</p>
              <p class="text-[14px] leading-snug text-white">{{ a(c[1]) || 'Belum diisi' }}</p>
            </div>
          </div>
        </div>
      </div>
    </PageHero>

    <section class="rise rise-1 rounded-[28px] border-2 border-gold bg-white p-6">
      <p class="text-[13px] font-bold text-gold-deep">Titik temu</p>
      <p class="mt-1 text-[22px] leading-snug font-bold text-ink">{{ a('ikigai.titik_temu') || 'Belum diisi' }}</p>
      <p class="mt-3 inline-block rounded-xl bg-tangerine-soft px-3 py-2 text-[13px] font-semibold text-tangerine-ink">Kompas untuk esai dan wawancara</p>
    </section>

    <div class="grid gap-5 lg:grid-cols-2" data-tour="swot">
      <section class="grid grid-cols-2 gap-3">
        <div v-for="(s, i) in swot" :key="s.key" class="rise rounded-[22px] p-4" :class="[s.cls, `rise-${i + 1}`]">
          <span class="grid size-8 place-items-center rounded-xl text-white" :class="s.chip"><AppIcon :name="s.icon" :size="16" :stroke-width="2.2" /></span>
          <p class="mt-3 text-[14px] font-bold">{{ s.label }}</p>
          <p class="mt-1 line-clamp-3 text-[13px] leading-snug text-ink/80">{{ a(s.key) || 'Belum diisi' }}</p>
        </div>
      </section>

      <section class="rise rise-2 relative overflow-hidden rounded-[28px] bg-navy p-6 text-white">
        <span class="absolute -top-6 -right-6 size-24 rounded-full bg-gold" aria-hidden="true" />
        <span class="absolute top-10 -right-10 size-20 rounded-full bg-sky/70" aria-hidden="true" />
        <p class="relative text-[13px] font-semibold text-white/60">Benang merahmu</p>
        <ol class="relative mt-4 space-y-4">
          <li v-for="(t, i) in thread" :key="t.label" class="flex gap-3">
            <span class="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold" :class="i === 2 ? 'bg-gold text-ink' : 'bg-white text-navy'">{{ i + 1 }}</span>
            <div>
              <p class="text-[12px] font-bold text-white/60">{{ t.label }}</p>
              <p class="text-[15px] leading-snug font-semibold">{{ t.text || 'Belum diisi' }}</p>
            </div>
          </li>
        </ol>
      </section>
    </div>

    <CtaBar>
      <BaseButton size="lg" block icon-right="arrow-right" :to="journey.l3aDone ? '/profil-diri' : '/kenali-diri/tanya/arah.keresahan'">
        {{ journey.l3aDone ? 'Lihat profil diri' : 'Lanjut ke arah' }}
      </BaseButton>
    </CtaBar>
  </div>
</template>
