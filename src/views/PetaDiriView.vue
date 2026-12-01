<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { useJourneyStore } from '@/stores/journey'

const journey = useJourneyStore()
const a = (k) => journey.answerOf(k)

const circles = [
  { key: 'ikigai.suka', label: 'Yang kamu suka', cx: 150, cy: 120, fill: '#F8B638' },
  { key: 'ikigai.kuasai', label: 'Yang kamu kuasai', cx: 250, cy: 120, fill: '#2B4A70' },
  { key: 'ikigai.butuh', label: 'Yang dibutuhkan sekitarmu', cx: 200, cy: 205, fill: '#15803D' },
]

const swot = [
  { key: 'swot.s', label: 'Kekuatan', tone: 'bg-navy-soft' },
  { key: 'swot.w', label: 'Kelemahan', tone: 'bg-surface-alt' },
  { key: 'swot.o', label: 'Peluang', tone: 'bg-gold-light' },
  { key: 'swot.t', label: 'Ancaman', tone: 'bg-surface-alt' },
]

/** Benang merah disimpan sebagai satu teks "Akar: ... Sekarang: ... Arah: ..." */
const thread = computed(() => {
  const text = a('benang_merah')
  const pick = (label, next) => {
    const re = new RegExp(`${label}:\\s*(.*?)(?=${next ? `${next}:` : '$'})`, 'is')
    const v = text.match(re)?.[1]?.trim() || ''
    return v.charAt(0).toUpperCase() + v.slice(1)
  }
  const parts = [
    { label: 'Akar', text: pick('Akar', 'Sekarang') },
    { label: 'Sekarang', text: pick('Sekarang', 'Arah') },
    { label: 'Arah', text: pick('Arah', '') },
  ]
  return parts.every((p) => !p.text) ? [{ label: 'Benang merah', text }] : parts
})
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <RouterLink to="/kenali-diri" class="inline-flex h-8 items-center gap-1.5 text-[14px] text-body hover:text-ink">
          <AppIcon name="arrow-left" :size="16" /> Kenali diri
        </RouterLink>
        <p class="mt-4 text-[13px] font-medium text-gold-deep">Langkah 2 selesai</p>
        <h1 class="font-display mt-2 text-[32px] leading-[1.1] font-medium text-ink">Peta dirimu</h1>
      </div>
      <BaseButton :to="journey.l3aDone ? '/profil-diri' : '/kenali-diri/tanya/arah.keresahan'" icon-right="arrow-right">
        {{ journey.l3aDone ? 'Lihat Profil Diri' : 'Lanjut ke Arah' }}
      </BaseButton>
    </header>

    <section class="card-surface grid gap-6 p-5 sm:p-6 lg:grid-cols-[400px_1fr] lg:items-center">
      <svg viewBox="0 0 400 320" class="w-full" role="img" aria-label="Ikigai tiga lingkaran">
        <circle v-for="c in circles" :key="c.key" :cx="c.cx" :cy="c.cy" r="92" :fill="c.fill" fill-opacity="0.14" :stroke="c.fill" stroke-opacity="0.5" />
        <text x="96" y="70" font-size="12" fill="#64748b">Suka</text>
        <text x="270" y="70" font-size="12" fill="#64748b">Kuasai</text>
        <text x="178" y="300" font-size="12" fill="#64748b">Butuh</text>
        <rect x="178" y="146" width="44" height="12" rx="6" fill="#F8B638" />
        <text x="200" y="176" font-size="12" text-anchor="middle" fill="#1e3658" font-weight="500">titik temu</text>
      </svg>
      <div class="space-y-4">
        <div v-for="c in circles" :key="c.key" class="flex gap-3">
          <span class="mt-1.5 size-2.5 shrink-0 rounded-full" :style="{ background: c.fill }" />
          <div>
            <p class="text-[13px] text-muted">{{ c.label }}</p>
            <p class="mt-0.5 text-[15px] leading-relaxed text-ink">{{ a(c.key) || 'Belum diisi' }}</p>
          </div>
        </div>
        <div class="rounded-xl border border-gold/40 bg-gold-light/60 p-4">
          <p class="text-[13px] text-gold-deep">Titik temu</p>
          <p class="mt-1 text-[16px] leading-relaxed font-medium text-ink">{{ a('ikigai.titik_temu') || 'Belum diisi' }}</p>
        </div>
      </div>
    </section>

    <div class="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <section class="card-surface p-5 sm:p-6">
        <h2 class="text-[18px] font-medium text-ink">SWOT</h2>
        <div class="mt-4 grid grid-cols-2 gap-2">
          <div v-for="s in swot" :key="s.key" class="rounded-xl p-4" :class="s.tone">
            <p class="text-[13px] text-muted">{{ s.label }}</p>
            <p class="mt-1 text-[14px] leading-relaxed text-ink">{{ a(s.key) || 'Belum diisi' }}</p>
          </div>
        </div>
      </section>

      <section class="card-surface p-5 sm:p-6">
        <h2 class="text-[18px] font-medium text-ink">Benang merah</h2>
        <ol class="relative mt-4 space-y-5 pl-6">
          <span class="absolute top-2 bottom-2 left-[7px] w-px bg-line" aria-hidden="true" />
          <li v-for="(t, i) in thread" :key="t.label" class="relative">
            <span
              class="absolute top-1.5 -left-6 size-[15px] rounded-full border-2"
              :class="i === thread.length - 1 ? 'border-gold bg-gold' : 'border-navy bg-white'"
            />
            <p class="text-[13px] text-muted">{{ t.label }}</p>
            <p class="mt-0.5 text-[15px] leading-relaxed text-ink">{{ t.text || 'Belum diisi' }}</p>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>
