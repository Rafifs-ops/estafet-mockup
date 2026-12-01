<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import QuestionScreen from '@/components/journey/QuestionScreen.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import PageHero from '@/components/kit/PageHero.vue'
import Pill from '@/components/kit/Pill.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import Confetti from '@/components/kit/Confetti.vue'
import { STARL } from '@/components/kit/tones'
import { CATEGORIES, DEMO_FIFTH, EXP_PARTS, EXP_QUESTIONS, LEVELS } from '@/data/kenaliDiri'
import { DEMO_MODE } from '@/data/user'
import { completenessOf, isExperienceComplete, useJourneyStore } from '@/stores/journey'

const route = useRoute()
const router = useRouter()
const journey = useJourneyStore()

if (route.params.id === 'baru') {
  const id = journey.createExperience()
  router.replace(`/kenali-diri/pengalaman/${id}/kategori`)
}

const exp = computed(() => journey.getExperience(route.params.id))
const part = computed(() => route.params.part || 'kategori')
const partIndex = computed(() => EXP_PARTS.findIndex((p) => p.key === part.value))
const q = computed(() => EXP_QUESTIONS[part.value] || {})
const draft = ref('')
const info = ref({ nama: '', peran: '', tingkat: '', tahun: '', status: '' })

watch(
  [exp, part],
  () => {
    if (!exp.value) return
    if (EXP_QUESTIONS[part.value]?.mode) {
      const pre = DEMO_MODE ? (exp.value.kategori === 'lomba' && DEMO_FIFTH[part.value]) || EXP_QUESTIONS[part.value].example || '' : ''
      draft.value = exp.value[part.value] || pre
    }
    if (part.value === 'info') {
      const { nama, peran, tingkat, tahun, status } = exp.value
      info.value = { nama, peran, tingkat, tahun, status }
      if (DEMO_MODE && !nama) info.value = { nama: DEMO_FIFTH.nama, peran: DEMO_FIFTH.peran, tingkat: DEMO_FIFTH.tingkat, tahun: DEMO_FIFTH.tahun, status: DEMO_FIFTH.status }
    }
  },
  { immediate: true },
)

const center = computed(() => `Langkah ${partIndex.value + 1} dari ${EXP_PARTS.length}`)
const backTo = computed(() =>
  partIndex.value > 0 ? `/kenali-diri/pengalaman/${route.params.id}/${EXP_PARTS[partIndex.value - 1].key}` : '/kenali-diri',
)
const nextName = computed(() => EXP_PARTS[partIndex.value + 1]?.name)

function go(next) {
  router.push(`/kenali-diri/pengalaman/${route.params.id}/${next}`)
}
function nextPart() {
  const next = EXP_PARTS[partIndex.value + 1]
  go(next ? next.key : 'selesai')
}
function pickCategory(key) {
  journey.updateExperience(route.params.id, { kategori: key })
  journey.addXp(5)
  setTimeout(nextPart, 220)
}
const infoValid = computed(() => info.value.nama.trim() && info.value.peran.trim() && info.value.tingkat && info.value.tahun)
function saveInfo() {
  if (!infoValid.value) return
  journey.updateExperience(route.params.id, { ...info.value })
  journey.addXp(5)
  nextPart()
}
function fillInfoDemo() {
  const { nama, peran, tingkat, tahun, status } = DEMO_FIFTH
  info.value = { nama, peran, tingkat, tahun, status }
}
function saveAnswer() {
  journey.updateExperience(route.params.id, { [part.value]: draft.value.trim() })
  journey.addXp(q.value.optional ? 15 : 10)
  nextPart()
}
const demoExample = computed(() => (DEMO_MODE && exp.value?.kategori === 'lomba' && DEMO_FIFTH[part.value] ? DEMO_FIFTH[part.value] : q.value.example))
const earned = computed(() => (exp.value ? 10 + completenessOf(exp.value) * 12 : 0))
const tone = computed(() => STARL[part.value]?.tone || 'sky')
const catTone = ['bg-coral-soft text-coral', 'bg-sky-soft text-sky', 'bg-leaf-soft text-leaf', 'bg-honey-soft text-honey', 'bg-tangerine-soft text-tangerine', 'bg-navy-soft text-navy', 'bg-coral-soft text-coral', 'bg-sky-soft text-sky']
const progressPct = computed(() => Math.min(100, (journey.completeExperiences.length / journey.limits.MIN_EXPERIENCES) * 100))
</script>

<template>
  <div v-if="!exp" class="py-16 text-center">
    <BaseButton to="/kenali-diri" variant="outline">Kembali ke Kenali diri</BaseButton>
  </div>

  <!-- KATEGORI -->
  <div v-else-if="part === 'kategori'" class="mx-auto max-w-[720px]">
    <PageHero tone="tangerine" back="/kenali-diri" :center="center" :xp="5" title="Pengalaman apa ini?" sub="Pilih satu. Bisa diubah nanti." />
    <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <button
        v-for="(c, i) in CATEGORIES"
        :key="c.key"
        type="button"
        class="rise btn-3d flex aspect-[1/0.9] flex-col items-center justify-center gap-3 rounded-[24px] border-2 bg-white text-center"
        :class="[exp.kategori === c.key ? 'border-gold shadow-[0_4px_0_0_#c98a12]' : 'border-line shadow-[0_4px_0_0_#efe6d8] hover:border-sand', `rise-${(i % 4) + 1}`]"
        @click="pickCategory(c.key)"
      >
        <span class="grid size-14 place-items-center rounded-2xl" :class="catTone[i]"><AppIcon :name="c.icon" :size="26" :stroke-width="2" /></span>
        <span class="text-[14px] font-bold text-ink">{{ c.label }}</span>
      </button>
    </div>
  </div>

  <!-- INFO -->
  <QuestionScreen
    v-else-if="part === 'info'"
    tone="honey"
    :center="center"
    :xp="5"
    title="Ceritakan singkat"
    help="Nama kegiatan, peran, tingkat, tahun."
    :back-to="backTo"
    hide-input
    save-label="Lanjut ke situasi"
    @save="saveInfo"
  >
    <div class="rise rounded-[24px] border border-line bg-white p-5" data-tour="answer">
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="sm:col-span-2">
          <span class="text-[14px] font-bold text-ink">Nama kegiatan</span>
          <input v-model="info.nama" class="mt-1.5 h-12 w-full rounded-2xl border-2 border-line px-4 text-[16px] text-ink outline-none focus:border-gold" placeholder="Lomba Inovasi Pembelajaran Sains" />
        </label>
        <label>
          <span class="text-[14px] font-bold text-ink">Peranmu</span>
          <input v-model="info.peran" class="mt-1.5 h-12 w-full rounded-2xl border-2 border-line px-4 text-[16px] text-ink outline-none focus:border-gold" placeholder="Ketua tim" />
        </label>
        <label>
          <span class="text-[14px] font-bold text-ink">Tahun</span>
          <input v-model="info.tahun" inputmode="numeric" class="num mt-1.5 h-12 w-full rounded-2xl border-2 border-line px-4 text-[16px] text-ink outline-none focus:border-gold" placeholder="2026" />
        </label>
      </div>
      <p class="mt-4 text-[14px] font-bold text-ink">Tingkat</p>
      <div class="mt-2 flex flex-wrap gap-2">
        <button
          v-for="lv in LEVELS"
          :key="lv"
          type="button"
          class="h-10 rounded-full border-2 px-4 text-[14px] font-semibold transition-colors"
          :class="info.tingkat === lv ? 'border-navy bg-navy text-white' : 'border-line bg-white text-body hover:border-sand'"
          @click="info.tingkat = lv"
        >
          {{ lv }}
        </button>
      </div>
      <p class="mt-4 text-[14px] font-bold text-ink">Status</p>
      <div class="mt-2 flex gap-2">
        <button
          v-for="st in ['Selesai', 'Masih berjalan']"
          :key="st"
          type="button"
          class="h-10 rounded-full border-2 px-4 text-[14px] font-semibold transition-colors"
          :class="info.status === st ? 'border-navy bg-navy text-white' : 'border-line bg-white text-body hover:border-sand'"
          @click="info.status = st"
        >
          {{ st }}
        </button>
      </div>
      <button v-if="DEMO_MODE && !info.nama" type="button" class="mt-4 h-8 rounded-lg bg-surface-alt px-3 text-[12px] font-bold text-body" @click="fillInfoDemo">Pakai contoh</button>
    </div>
  </QuestionScreen>

  <!-- SELESAI -->
  <div v-else-if="part === 'selesai'" class="mx-auto max-w-[720px]">
    <section class="relative overflow-hidden rounded-[32px] bg-gold px-6 pt-10 pb-8 text-center">
      <Confetti />
      <span class="pop relative mx-auto grid size-24 place-items-center rounded-full bg-white text-leaf shadow-[0_6px_0_0_#c98a12]">
        <AppIcon name="check" :size="48" :stroke-width="3" />
      </span>
      <h1 class="rise rise-1 relative mt-6 text-[28px] leading-tight font-bold text-ink">
        {{ isExperienceComplete(exp) ? `Pengalaman ke-${journey.completeExperiences.length} tersimpan` : 'Tersimpan' }}
      </h1>
      <p class="rise rise-2 relative mt-1 text-[15px] font-semibold text-honey-ink">
        {{ journey.canPickJagoan ? 'Kamu bisa memilih jagoan' : `${journey.limits.MIN_EXPERIENCES - journey.completeExperiences.length} lagi, kamu bisa memilih jagoan` }}
      </p>
      <div class="rise rise-3 relative mt-4 flex justify-center gap-2">
        <Pill tone="white" icon="trending-up">+{{ earned }} XP</Pill>
        <Pill tone="navy" icon="flame">Streak 4 hari</Pill>
      </div>
    </section>

    <div class="mt-5 grid gap-3 sm:grid-cols-[1fr_1.4fr]">
      <div class="rise rise-2 flex items-center gap-3 rounded-[24px] bg-navy p-5 text-white">
        <span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold text-ink"><AppIcon name="award" :size="24" :stroke-width="2.2" /></span>
        <div>
          <p class="text-[12px] font-semibold text-white/65">Lencana baru</p>
          <p class="text-[18px] font-bold">Penjelajah</p>
        </div>
      </div>
      <div class="rise rise-3 rounded-[24px] border border-line bg-white p-5">
        <div class="flex items-center justify-between gap-2">
          <StarlStrip :exp="exp" size="sm" />
          <Pill tone="coral">{{ CATEGORIES.find((c) => c.key === exp.kategori)?.label }}</Pill>
        </div>
        <p class="mt-3 text-[16px] font-bold text-ink">{{ exp.nama }}</p>
        <p data-keep class="mt-1 line-clamp-2 text-[13px] text-muted">{{ exp.aksi }}</p>
      </div>
    </div>

    <div class="mt-5">
      <div class="flex justify-between text-[13px] font-semibold text-muted">
        <span class="num">{{ journey.completeExperiences.length }} dari {{ journey.limits.MIN_EXPERIENCES }} pengalaman</span><span>Pilih jagoan</span>
      </div>
      <div class="mt-2 h-3 rounded-full bg-surface-alt"><div class="h-full rounded-full bg-tangerine transition-[width] duration-700" :style="{ width: `${progressPct}%` }" /></div>
    </div>

    <CtaBar>
      <BaseButton variant="outline" size="lg" to="/kenali-diri">Peta</BaseButton>
      <BaseButton v-if="journey.canPickJagoan" size="lg" block to="/kenali-diri/jagoan" icon-left="award">Pilih jagoan</BaseButton>
      <BaseButton v-else size="lg" block to="/kenali-diri/pengalaman/baru" icon-left="plus">Tambah pengalaman ke-{{ journey.completeExperiences.length + 1 }}</BaseButton>
    </CtaBar>
  </div>

  <!-- S T A R L -->
  <QuestionScreen
    v-else
    v-model="draft"
    :tone="tone"
    :center="center"
    :xp="q.optional ? 15 : 10"
    :title="q.title"
    :help="q.help"
    :placeholder="q.placeholder"
    :example="demoExample"
    :prompts="q.prompts"
    :mode="q.mode"
    :optional="q.optional"
    :min-chars="q.minChars"
    :back-to="backTo"
    :save-label="nextName ? `Lanjut ke ${nextName.toLowerCase()}` : 'Selesai'"
    @save="saveAnswer"
    @skip="nextPart"
  >
    <template #top>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <StarlStrip :exp="exp" :current="part" />
        <span class="inline-flex h-7 max-w-[60%] items-center truncate rounded-full bg-white/80 px-3 text-[12px] font-bold">{{ exp.nama }}</span>
      </div>
    </template>
  </QuestionScreen>
</template>
