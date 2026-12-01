<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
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
const saved = ref(false)

function save() {
  journey.setTes(id, score.value.trim())
  journey.addXp(10)
  saved.value = true
}
</script>

<template>
  <div class="mx-auto max-w-[760px]">
    <RouterLink :to="`/jalur/${id}`" class="inline-flex h-8 items-center gap-1.5 text-[14px] text-body hover:text-ink">
      <AppIcon name="arrow-left" :size="16" /> {{ s?.name }}
    </RouterLink>
    <h1 class="font-display mt-4 text-[32px] leading-[1.1] font-medium text-ink">{{ s?.tes?.nama }}</h1>
    <p class="mt-2 text-[15px] text-body">
      Target: {{ s?.tes?.target }}. Rencana dihitung mundur dari tanggal tutup {{ s ? formatDate(s.deadline) : '' }}.
    </p>

    <section class="card-surface mt-6 p-5 sm:p-6">
      <h2 class="text-[16px] font-medium text-ink">Rencana belajar</h2>
      <ol class="mt-4 space-y-3">
        <li v-for="(p, i) in TES_PLAN" :key="p.week" class="grid grid-cols-[96px_1fr] gap-3">
          <span class="num text-[13px] text-muted">{{ p.week }}</span>
          <span class="text-[14px] text-ink" :class="i === TES_PLAN.length - 1 && 'font-medium'">{{ p.task }}</span>
        </li>
      </ol>
    </section>

    <section class="card-surface mt-4 p-5 sm:p-6">
      <h2 class="text-[16px] font-medium text-ink">Sudah punya skor?</h2>
      <p class="mt-1 text-[14px] text-body">Catat di sini. Sertifikatnya otomatis masuk checklist semua jalur.</p>
      <div class="mt-4 flex flex-wrap gap-2">
        <input v-model="score" class="field-base num w-40" placeholder="Contoh: 523" />
        <BaseButton :disabled="!score.trim()" @click="save">Simpan skor</BaseButton>
      </div>
      <p v-if="saved" class="mt-2 text-[13px] text-success">Tersimpan</p>
    </section>
  </div>
</template>
