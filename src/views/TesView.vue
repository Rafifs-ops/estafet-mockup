<script setup>
import WavyLine from '@/components/kit/WavyLine.vue'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageHero from '@/components/kit/PageHero.vue'
import { TES_PLAN } from '@/data/jalur'
import { formatDate } from '@/data/scholarships'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const route = useRoute()
const journey = useJourneyStore()
const scholarship = useScholarshipStore()
const id = route.params.id
const s = computed(() => scholarship.matches.find((m) => m.id === id))
const score = ref(journey.peek(id).tes || '')
const saved = ref(Boolean(score.value))
const tone = ['bg-sky', 'bg-tangerine', 'bg-coral', 'bg-leaf']
function save() {
  journey.setTes(id, score.value.trim())
  journey.addXp(10)
  saved.value = true
}
</script>

<template>
  <div class="mx-auto max-w-[760px] space-y-5">
    <PageHero tone="leaf" :back="`/jalur/${id}`" :center="s?.name" :xp="10" :title="s?.tes?.nama" :sub="`Mundur dari ${s ? formatDate(s.deadline) : ''}`" />

    <ol class="relative space-y-3 pl-8">
      <div class="absolute top-4 bottom-4 left-[9px]"><WavyLine vertical :progress="saved ? 100 : 30" color="#2F8F6B" :waves="4" :amp="4" /></div>
      <li v-for="(p, i) in TES_PLAN" :key="p.week" class="rise relative" :class="`rise-${i + 1}`">
        <span class="absolute top-4 -left-8 grid size-8 place-items-center rounded-full text-[13px] font-bold text-white" :class="tone[i]">{{ i + 1 }}</span>
        <div class="rounded-[22px] border border-line bg-white p-4">
          <p class="num text-[12px] font-bold text-muted">{{ p.week }}</p>
          <p class="mt-0.5 text-[16px] font-bold text-ink">{{ p.task }}</p>
        </div>
      </li>
    </ol>

    <section class="rise rounded-[26px] bg-navy p-5 text-white">
      <p class="text-[16px] font-bold">Sudah punya skor?</p>
      <div class="mt-3 flex flex-wrap gap-2">
        <input v-model="score" class="num h-12 w-40 rounded-2xl border-2 border-white/15 bg-white/10 px-4 text-[16px] text-white outline-none placeholder:text-white/40 focus:border-gold" placeholder="523" />
        <BaseButton size="md" :disabled="!score.trim()" @click="save">Simpan</BaseButton>
      </div>
      <p v-if="saved" class="pop mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-gold"><AppIcon name="check-circle" :size="16" /> Masuk ke semua checklist</p>
    </section>
  </div>
</template>
