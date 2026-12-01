<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import QuestionScreen from '@/components/journey/QuestionScreen.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import { CATEGORIES, DEMO_FIFTH, EXP_PARTS, EXP_QUESTIONS, LEVELS } from '@/data/kenaliDiri'
import { DEMO_MODE } from '@/data/user'
import { completenessOf, isExperienceComplete, useJourneyStore } from '@/stores/journey'

const route = useRoute()
const router = useRouter()
const journey = useJourneyStore()

// "baru" membuat pengalaman kosong lalu pindah ke layar kategori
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
    if (EXP_QUESTIONS[part.value]?.mode) draft.value = exp.value[part.value] || ''
    if (part.value === 'info') {
      info.value = {
        nama: exp.value.nama,
        peran: exp.value.peran,
        tingkat: exp.value.tingkat,
        tahun: exp.value.tahun,
        status: exp.value.status,
      }
    }
  },
  { immediate: true },
)

const position = computed(() =>
  partIndex.value >= 0 ? `${partIndex.value + 1} dari ${EXP_PARTS.length}` : '',
)
const backTo = computed(() =>
  partIndex.value > 0 ? `/kenali-diri/pengalaman/${route.params.id}/${EXP_PARTS[partIndex.value - 1].key}` : '/kenali-diri',
)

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
  nextPart()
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

const demoExample = computed(() => {
  // Saat demo, contoh untuk pengalaman ke-5 mengikuti cerita lomba agar konsisten
  if (DEMO_MODE && exp.value?.kategori === 'lomba' && DEMO_FIFTH[part.value]) return DEMO_FIFTH[part.value]
  return q.value.example
})

const earned = computed(() => (exp.value ? 10 + completenessOf(exp.value) * 12 : 0))
</script>

<template>
  <div v-if="!exp" class="mx-auto max-w-[680px] py-16 text-center">
    <p class="text-[15px] text-body">Pengalaman tidak ditemukan.</p>
    <BaseButton class="mt-4" to="/kenali-diri" variant="outline">Kembali ke Kenali diri</BaseButton>
  </div>

  <!-- KATEGORI -->
  <div v-else-if="part === 'kategori'" class="mx-auto max-w-[680px]">
    <div class="flex items-center justify-between">
      <RouterLink to="/kenali-diri" class="inline-flex h-8 items-center gap-1.5 text-[14px] text-body hover:text-ink">
        <AppIcon name="arrow-left" :size="16" /> Kenali diri
      </RouterLink>
      <p class="num text-[13px] text-muted">{{ position }}</p>
    </div>
    <p class="mt-6 text-[13px] font-medium text-gold-deep">Langkah 1 · Jejak pengalaman</p>
    <h1 class="font-display mt-2 text-[28px] leading-[1.15] font-medium text-ink sm:text-[32px]">
      {{ EXP_QUESTIONS.kategori.title }}
    </h1>
    <p class="mt-3 text-[15px] text-body">{{ EXP_QUESTIONS.kategori.help }}</p>
    <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <button
        v-for="c in CATEGORIES"
        :key="c.key"
        type="button"
        class="flex h-24 flex-col items-start justify-between rounded-xl border p-3 text-left transition-colors"
        :class="exp.kategori === c.key ? 'border-navy bg-navy-soft' : 'border-line bg-white hover:border-navy/40'"
        @click="pickCategory(c.key)"
      >
        <AppIcon :name="c.icon" :size="18" class="text-muted" />
        <span class="text-[14px] font-medium text-ink">{{ c.label }}</span>
      </button>
    </div>
  </div>

  <!-- INFO -->
  <QuestionScreen
    v-else-if="part === 'info'"
    eyebrow="Langkah 1 · Jejak pengalaman"
    :position="position"
    :title="EXP_QUESTIONS.info.title"
    :help="EXP_QUESTIONS.info.help"
    :back-to="backTo"
    hide-input
    save-label="Simpan dan lanjut"
    @save="saveInfo"
  >
    <div class="mt-6 grid gap-4 sm:grid-cols-2">
      <label class="sm:col-span-2">
        <span class="text-[14px] font-medium text-ink">Nama kegiatan</span>
        <input v-model="info.nama" class="field-base mt-1.5" placeholder="Contoh: Lomba Inovasi Pembelajaran Sains" />
      </label>
      <label>
        <span class="text-[14px] font-medium text-ink">Peranmu</span>
        <input v-model="info.peran" class="field-base mt-1.5" placeholder="Contoh: Ketua tim" />
      </label>
      <label>
        <span class="text-[14px] font-medium text-ink">Tahun</span>
        <input v-model="info.tahun" inputmode="numeric" class="field-base num mt-1.5" placeholder="2026" />
      </label>
      <div class="sm:col-span-2">
        <span class="text-[14px] font-medium text-ink">Tingkat</span>
        <div class="mt-1.5 flex flex-wrap gap-2">
          <button
            v-for="lv in LEVELS"
            :key="lv"
            type="button"
            class="h-9 rounded-lg border px-3 text-[14px] transition-colors"
            :class="info.tingkat === lv ? 'border-navy bg-navy text-white' : 'border-line bg-white text-body hover:border-navy/40'"
            @click="info.tingkat = lv"
          >
            {{ lv }}
          </button>
        </div>
      </div>
      <div class="sm:col-span-2">
        <span class="text-[14px] font-medium text-ink">Status</span>
        <div class="mt-1.5 flex gap-2">
          <button
            v-for="st in ['Selesai', 'Masih berjalan']"
            :key="st"
            type="button"
            class="h-9 rounded-lg border px-3 text-[14px] transition-colors"
            :class="info.status === st ? 'border-navy bg-navy text-white' : 'border-line bg-white text-body hover:border-navy/40'"
            @click="info.status = st"
          >
            {{ st }}
          </button>
        </div>
      </div>
    </div>
    <button
      v-if="DEMO_MODE && !info.nama"
      type="button"
      class="mt-3 h-8 rounded-lg px-2 text-[13px] text-muted hover:bg-surface-alt hover:text-ink"
      @click="fillInfoDemo"
    >
      Pakai contoh
    </button>
    <template #after>
      <p v-if="!infoValid" class="mt-4 text-[13px] text-muted">Nama, peran, tingkat, dan tahun wajib diisi</p>
    </template>
  </QuestionScreen>

  <!-- SELESAI: small win -->
  <div v-else-if="part === 'selesai'" class="mx-auto max-w-[560px] py-6 text-center">
    <div class="mx-auto flex w-fit items-center gap-3 rounded-full border border-line bg-white py-2 pr-4 pl-2">
      <span class="baton" style="width: 28px; height: 10px; border-radius: 5px" />
      <span class="num text-[14px] font-medium text-ink">+{{ earned }} XP</span>
    </div>
    <h1 class="font-display mt-6 text-[32px] leading-[1.1] font-medium text-ink">
      {{ isExperienceComplete(exp) ? 'Satu cerita lengkap' : 'Tersimpan' }}
    </h1>
    <p class="mt-3 text-[15px] text-body">{{ exp.nama }}</p>
    <div class="mt-5 flex justify-center"><StarlStrip :exp="exp" /></div>
    <p class="mt-4 text-[14px] text-muted">
      <template v-if="journey.completeExperiences.length < journey.limits.MIN_EXPERIENCES">
        {{ journey.limits.MIN_EXPERIENCES - journey.completeExperiences.length }} pengalaman lagi sebelum kamu bisa memilih jagoan
      </template>
      <template v-else>Kamu sudah bisa memilih 3-6 jagoan</template>
    </p>
    <div class="mt-8 flex flex-wrap justify-center gap-2">
      <BaseButton v-if="journey.canPickJagoan" to="/kenali-diri/jagoan" icon-right="arrow-right">Pilih jagoan</BaseButton>
      <BaseButton v-else to="/kenali-diri/pengalaman/baru" icon-left="plus">Tambah pengalaman</BaseButton>
      <BaseButton to="/kenali-diri" variant="outline">Ke Kenali diri</BaseButton>
    </div>
  </div>

  <!-- S T A R L -->
  <QuestionScreen
    v-else
    v-model="draft"
    eyebrow="Langkah 1 · Jejak pengalaman"
    :position="position"
    :title="q.title"
    :help="q.help"
    :placeholder="q.placeholder"
    :example="demoExample"
    :prompts="q.prompts"
    :mode="q.mode"
    :optional="q.optional"
    :min-chars="q.minChars"
    :back-to="backTo"
    @save="saveAnswer"
    @skip="nextPart"
  >
    <template #top>
      <div class="mt-5 flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3">
        <p class="min-w-0 truncate text-[14px] text-body">
          <span class="font-medium text-ink">{{ exp.nama }}</span>
          <span class="text-muted"> · {{ exp.peran }}</span>
        </p>
        <StarlStrip :exp="exp" :current="part" size="sm" />
      </div>
    </template>
  </QuestionScreen>
</template>
