<script setup>
import { play } from '@/sfx/sfx'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import PageHero from '@/components/kit/PageHero.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import { CATEGORIES } from '@/data/kenaliDiri'
import { useJourneyStore } from '@/stores/journey'

const router = useRouter()
const journey = useJourneyStore()
const { JAGOAN_MIN, JAGOAN_MAX } = journey.limits
const suggest = ref(false)
const loading = ref(false)
const shake = ref('')

const items = computed(() => journey.completeExperiences)
const selected = computed(() => journey.state.jagoanIds)
const catLabel = (k) => CATEGORIES.find((c) => c.key === k)?.label || ''
const thread = computed(() => {
  const count = {}
  journey.jagoan.forEach((e) => (e.labels || []).forEach((l) => (count[l] = (count[l] || 0) + 1)))
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0]
  const map = { pendidikan: 'Membuat belajar terasa dekat', pengabdian: 'Bergerak untuk orang sekitar', kepemimpinan: 'Mengajak orang ikut bergerak', komunikasi: 'Menyampaikan ide dengan jelas', inovasi: 'Mencari cara baru', akademik: 'Tekun di bidang ilmu', kolaborasi: 'Kuat dalam tim' }
  return map[top] || 'Pilih jagoan untuk melihatnya'
})

function askAi() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    suggest.value = true
    journey.state.jagoanIds = journey.suggestedJagoan.slice(0, 4)
  }, 900)
}
function toggle(id) {
  const was = selected.value.includes(id)
  const ok = journey.toggleJagoan(id)
  play(!ok ? 'uncheck' : was ? 'uncheck' : 'star')
  if (!ok) {
    shake.value = id
    setTimeout(() => (shake.value = ''), 400)
  }
}
function save() {
  if (selected.value.length < JAGOAN_MIN) return
  play('success')
  journey.addXp(30)
  router.push('/kenali-diri')
}
</script>

<template>
  <div class="mx-auto max-w-[720px]">
    <PageHero tone="honey" back="/kenali-diri" :center="`${items.length} pengalaman · ${journey.state.xp} XP`" badge="Fondasi kuat" title="Pilih 3-6 jagoanmu" sub="Cerita utama untuk esai dan wawancara. Bebas dari bidang mana saja." data-tour="hero">
      <div class="mt-5 flex items-center gap-1.5">
        <span v-for="n in JAGOAN_MAX" :key="n" class="h-2.5 flex-1 rounded-full transition-colors duration-300" :class="n <= selected.length ? 'bg-tangerine' : n <= JAGOAN_MIN ? 'bg-white' : 'bg-white/60'" />
        <span class="num ml-2 text-[13px] font-bold">{{ selected.length }} dari {{ JAGOAN_MAX }}</span>
      </div>
    </PageHero>

    <ul class="mt-5 space-y-3">
      <li v-for="(exp, i) in items" :key="exp.id" class="rise" :class="`rise-${(i % 4) + 1}`">
        <button
          type="button"
          class="flex w-full items-center gap-4 rounded-[24px] border-2 bg-white p-4 text-left transition-[border-color,transform] duration-200"
          :class="[selected.includes(exp.id) ? 'border-tangerine' : 'border-line hover:border-sand', shake === exp.id && 'translate-x-1']"
          :aria-pressed="selected.includes(exp.id)"
          @click="toggle(exp.id)"
        >
          <div class="min-w-0 flex-1">
            <p class="truncate text-[16px] font-bold text-ink">{{ exp.nama }}</p>
            <p class="mt-0.5 truncate text-[13px] text-muted">{{ catLabel(exp.kategori) }} · {{ exp.peran }}</p>
            <div class="mt-2 flex items-center gap-2">
              <StarlStrip :exp="exp" size="sm" />
              <span v-if="suggest && journey.suggestedJagoan.includes(exp.id)" class="inline-flex h-6 items-center gap-1 rounded-full bg-sky-soft px-2 text-[11px] font-bold text-sky-ink">
                <AppIcon name="sparkles" :size="11" /> Saran AI
              </span>
            </div>
          </div>
          <span
            class="grid size-12 shrink-0 place-items-center rounded-2xl transition-[background-color,transform] duration-200"
            :class="selected.includes(exp.id) ? 'pop bg-tangerine text-white' : 'border-2 border-dashed border-sand text-muted'"
          >
            <AppIcon :name="selected.includes(exp.id) ? 'award' : 'plus'" :size="22" :stroke-width="2.2" />
          </span>
        </button>
      </li>
    </ul>

    <div class="rise mt-4 rounded-[24px] bg-navy p-5 text-white">
      <p class="text-[12px] font-semibold text-white/60">Benang merah sementara</p>
      <p class="mt-1 text-[19px] font-bold">{{ thread }}</p>
    </div>

    <CtaBar>
      <BaseButton variant="outline" size="lg" icon-left="sparkles" :disabled="loading" data-tour="ai" @click="askAi">{{ loading ? 'Menyusun' : 'Bantu AI' }}</BaseButton>
      <BaseButton size="lg" block icon-right="arrow-right" :disabled="selected.length < JAGOAN_MIN" @click="save">Kunci jagoan</BaseButton>
    </CtaBar>
  </div>
</template>
