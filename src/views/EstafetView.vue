<script setup>
import { ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageHero from '@/components/kit/PageHero.vue'
import Pill from '@/components/kit/Pill.vue'
import Confetti from '@/components/kit/Confetti.vue'
import { KAKAK_ESTAFET } from '@/data/jalur'
import { useJourneyStore } from '@/stores/journey'

const journey = useJourneyStore()
const loop = [
  { title: 'Pejuang jalur afirmasi', icon: 'graduation-cap', color: '#2F7FA8', x: 160, y: 34 },
  { title: 'Dibimbing kakak', icon: 'users', color: '#E2725B', x: 286, y: 160 },
  { title: 'Lolos beasiswa', icon: 'award', color: '#2F8F6B', x: 160, y: 286 },
  { title: 'Bimbing adik', icon: 'send', color: '#F8B638', x: 34, y: 160 },
]
const topics = ['Kenali diri', 'Esai', 'Wawancara', 'Tes bahasa', 'Kontribusi']
const picked = ref([...(journey.state.estafet.topics || [])])
const count = ref(journey.state.estafet.count || 1)
const celebrate = ref(false)
const toggle = (t) => (picked.value = picked.value.includes(t) ? picked.value.filter((x) => x !== t) : [...picked.value, t])
function optIn() {
  journey.setEstafet({ optIn: true, topics: picked.value, count: count.value })
  journey.addXp(100)
  celebrate.value = true
}
</script>

<template>
  <div class="mx-auto max-w-[980px] space-y-5">
    <PageHero tone="navy" eyebrow="Langkah 5" title="Lolos, teruskan tongkatnya" badge="Awardee loop">
      <template #decor><span class="absolute -bottom-20 -left-10 size-56 rounded-full bg-white/5" aria-hidden="true" /></template>
      <div class="mt-2 grid items-center gap-6 md:grid-cols-[340px_1fr]" data-tour="loop">
        <!-- Siklus estafet -->
        <div class="relative mx-auto aspect-square w-full max-w-[320px]">
          <svg viewBox="0 0 320 320" class="absolute inset-0 h-full w-full" aria-hidden="true">
            <circle cx="160" cy="160" r="126" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="3" stroke-dasharray="6 9" />
            <circle cx="160" cy="160" r="126" fill="none" stroke="#F8B638" stroke-width="4" stroke-linecap="round" stroke-dasharray="120 672" class="origin-center animate-[spin_9s_linear_infinite] motion-reduce:animate-none" style="transform-origin: 160px 160px" />
          </svg>
          <div v-for="n in loop" :key="n.title" class="absolute flex w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center" :style="{ left: `${(n.x / 320) * 100}%`, top: `${(n.y / 320) * 100}%` }">
            <span class="grid size-14 place-items-center rounded-2xl text-white shadow-[0_4px_0_0_rgba(0,0,0,0.25)]" :style="{ background: n.color }"><AppIcon :name="n.icon" :size="24" :stroke-width="2" /></span>
            <span class="mt-1.5 text-[12px] leading-tight font-bold text-white">{{ n.title }}</span>
          </div>
          <span class="baton absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style="width: 56px; height: 16px; border-radius: 8px" />
        </div>
        <div>
          <p class="text-[24px] leading-snug font-bold text-white">Satu yang lolos membuka jalan untuk yang berikutnya</p>
          <div class="mt-4 flex flex-wrap gap-2">
            <Pill tone="gold">1 kakak · 1 adik</Pill>
            <Pill tone="white">Latar yang sama</Pill>
          </div>
        </div>
      </div>
    </PageHero>

    <div class="grid gap-5 lg:grid-cols-2">
      <section class="rise rise-1 space-y-2.5">
        <p class="text-[15px] font-bold text-ink">Kakak estafetmu</p>
        <div v-for="(k, i) in KAKAK_ESTAFET" :key="k.name" class="flex items-center gap-3 rounded-[22px] border border-line bg-white p-4">
          <span class="grid size-12 shrink-0 place-items-center rounded-full text-[14px] font-bold text-white" :class="['bg-sky', 'bg-coral', 'bg-leaf'][i]">{{ k.initials }}</span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-bold text-ink">{{ k.name }}</p>
            <p class="truncate text-[12px] text-muted">{{ k.story }}</p>
          </div>
          <Pill tone="cream">{{ k.focus }}</Pill>
        </div>
        <p class="px-1 text-[12px] text-muted">Nama dan cerita contoh</p>
      </section>

      <section class="rise rise-2 relative overflow-hidden rounded-[28px] bg-gold p-6" data-tour="join">
        <Confetti v-if="celebrate" />
        <template v-if="!journey.state.estafet.optIn">
          <p class="text-[20px] font-bold text-ink">Giliranmu memegang tongkat</p>
          <p class="mt-1 text-[13px] font-semibold text-honey-ink">{{ journey.anyPassed ? 'Kamu sudah lolos. Pilih yang ingin kamu bimbing.' : 'Terbuka penuh setelah lapor lolos.' }}</p>
          <div class="mt-4 flex flex-wrap gap-2">
            <button v-for="t in topics" :key="t" type="button" class="h-10 rounded-full border-2 px-4 text-[14px] font-bold transition-colors" :class="picked.includes(t) ? 'border-navy bg-navy text-white' : 'border-white/70 bg-white/60 text-ink hover:bg-white'" @click="toggle(t)">{{ t }}</button>
          </div>
          <div class="mt-4 flex items-center gap-2">
            <span class="text-[13px] font-bold text-honey-ink">Adik per siklus</span>
            <button v-for="n in [1, 2, 3]" :key="n" type="button" class="num size-10 rounded-xl text-[15px] font-bold transition-colors" :class="count === n ? 'bg-navy text-white' : 'bg-white/60 text-ink hover:bg-white'" @click="count = n">{{ n }}</button>
          </div>
          <BaseButton class="mt-5" size="lg" variant="navy" :disabled="!picked.length" icon-right="arrow-right" @click="optIn">Aku siap meneruskan</BaseButton>
        </template>
        <template v-else>
          <span class="pop grid size-16 place-items-center rounded-full bg-white text-leaf shadow-[0_5px_0_0_#c98a12]"><AppIcon name="check" :size="32" :stroke-width="3" /></span>
          <p class="mt-4 text-[22px] font-bold text-ink">Kamu kakak estafet</p>
          <p class="mt-1 text-[14px] font-semibold text-honey-ink">{{ journey.state.estafet.count }} adik · {{ journey.state.estafet.topics.join(', ') }}</p>
          <BaseButton class="mt-4" size="sm" variant="outline" @click="journey.setEstafet({ optIn: false })">Ubah</BaseButton>
        </template>
      </section>
    </div>
  </div>
</template>
