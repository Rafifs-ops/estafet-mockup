<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { DEMO_ESSAY, ESSAY } from '@/data/jalur'
import { tidyText } from '@/data/kenaliDiri'
import { DEMO_MODE } from '@/data/user'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const route = useRoute()
const journey = useJourneyStore()
const scholarship = useScholarshipStore()
const id = route.params.id
const s = computed(() => scholarship.matches.find((m) => m.id === id))
const t = computed(() => journey.peek(id))

const words = (text) => (text || '').trim().split(/\s+/).filter(Boolean).length
const sentences = (text) => (text || '').split(/[.!?]+\s/).filter((x) => x.trim()).length

const activeKey = ref(ESSAY.blocks.find((b) => !t.value.essayDone.includes(b.key))?.key || ESSAY.blocks[0].key)
const active = computed(() => ESSAY.blocks.find((b) => b.key === activeKey.value))
const draft = ref('')
watch(activeKey, () => (draft.value = t.value.essay[activeKey.value] || ''), { immediate: true })

const totalWords = computed(() =>
  ESSAY.blocks.reduce((sum, b) => sum + words(b.key === activeKey.value ? draft.value : t.value.essay[b.key]), 0),
)
const range = (b) => [Math.round((b.share[0] / 100) * ESSAY.target), Math.round((b.share[1] / 100) * ESSAY.target)]
const blockWords = (b) => words(b.key === activeKey.value ? draft.value : t.value.essay[b.key])
const inRange = (b) => {
  const [lo, hi] = range(b)
  const w = blockWords(b)
  return w >= lo && w <= hi
}

/** Bahan dari Profil Diri untuk blok aktif. */
const sourceText = computed(() => {
  const map = {
    perkenalan: [journey.answerOf('arah.keresahan'), journey.answerOf('arah.alasan')],
    masalah: [journey.answerOf('kontribusi.masalah'), journey.answerOf('kontribusi.akar')],
    bukti: journey.jagoan.slice(0, 3).map((j) => `${j.nama}: ${j.aksi}`),
    kontribusi: [journey.answerOf('kontribusi.solusi'), journey.answerOf('kontribusi.smart')],
    penutup: [journey.answerOf('arah.kalimat')],
  }
  return (map[activeKey.value] || []).filter(Boolean)
})

/** Cek otomatis tanpa model: pola yang aman disarankan. */
const checks = computed(() => {
  const list = []
  if (activeKey.value === 'kontribusi' && draft.value && !/\d/.test(draft.value))
    list.push('Belum ada angka. Coba jawab: berapa orang, kapan, apa nama programnya?')
  if (activeKey.value === 'kontribusi' && draft.value && !/(bulan|tahun|semester|minggu)/i.test(draft.value))
    list.push('Belum ada keterangan waktu')
  if (activeKey.value === 'bukti' && sentences(draft.value) > 4 && !/(tema|karena itu|inilah|hal ini)/i.test(draft.value))
    list.push('Sambungkan tiap cerita jagoan ke tema dengan satu kalimat')
  return list
})

const tidyState = ref('idle')
const tidyDraft = ref('')
function tidy() {
  tidyState.value = 'loading'
  setTimeout(() => {
    tidyDraft.value = tidyText(draft.value)
    tidyState.value = 'shown'
  }, 800)
}

function save(done) {
  journey.saveEssayBlock(id, activeKey.value, draft.value, done)
  if (done) {
    journey.addXp(20)
    const next = ESSAY.blocks.find((b) => !t.value.essayDone.includes(b.key))
    if (next) activeKey.value = next.key
  }
}

function fillDemo() {
  draft.value = DEMO_ESSAY[activeKey.value] || sourceText.value.join('\n\n')
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <RouterLink :to="`/jalur/${id}`" class="inline-flex h-8 items-center gap-1.5 text-[14px] text-body hover:text-ink">
          <AppIcon name="arrow-left" :size="16" /> {{ s?.name }}
        </RouterLink>
        <h1 class="font-display mt-3 text-[32px] leading-[1.1] font-medium text-ink">Esaimu, per blok</h1>
      </div>
      <p class="num text-right text-[14px] text-body">
        <span class="text-[24px] font-medium text-ink">{{ totalWords.toLocaleString('id-ID') }}</span>
        / {{ ESSAY.min.toLocaleString('id-ID') }}-{{ ESSAY.max.toLocaleString('id-ID') }} kata
      </p>
    </header>

    <!-- Bar proporsi: momen utama layar ini -->
    <section class="card-surface p-5">
      <div class="flex h-12 gap-1 overflow-hidden rounded-xl">
        <button
          v-for="b in ESSAY.blocks"
          :key="b.key"
          type="button"
          class="relative flex flex-col justify-end overflow-hidden rounded-lg px-2 pb-1.5 text-left transition-colors"
          :class="b.key === activeKey ? 'bg-navy text-white' : 'bg-surface-alt text-body hover:bg-line'"
          :style="{ flexGrow: (b.share[0] + b.share[1]) / 2, flexBasis: 0 }"
          @click="activeKey = b.key"
        >
          <span
            class="absolute inset-x-0 bottom-0 h-1"
            :class="t.essayDone.includes(b.key) ? 'bg-success' : inRange(b) ? 'bg-gold' : ''"
          />
          <span class="truncate text-[12px] font-medium">{{ b.title }}</span>
        </button>
      </div>
      <p class="mt-3 text-[13px] leading-relaxed text-muted">{{ ESSAY.insight }}</p>
    </section>

    <div class="grid gap-6 lg:grid-cols-[1fr_300px]">
      <section class="card-surface p-5 sm:p-6">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-[20px] font-medium text-ink">{{ active.title }}</h2>
          <p class="num text-[13px]" :class="inRange(active) ? 'text-success' : 'text-muted'">
            {{ blockWords(active) }} kata · target {{ range(active)[0] }}-{{ range(active)[1] }}
          </p>
        </div>
        <p class="mt-1 text-[14px] text-body">{{ active.tip }}</p>
        <textarea v-model="draft" rows="11" class="field-base mt-4 resize-y text-[15px] leading-relaxed" :placeholder="`Tulis blok ${active.title.toLowerCase()} dengan suaramu sendiri`" />
        <ul v-if="checks.length" class="mt-3 space-y-1">
          <li v-for="c in checks" :key="c" class="flex gap-2 text-[13px] text-warning"><AppIcon name="info" :size="15" class="mt-0.5" />{{ c }}</li>
        </ul>

        <div v-if="tidyState !== 'idle'" class="mt-3 rounded-xl border border-line bg-background p-4">
          <p v-if="tidyState === 'loading'" class="flex items-center gap-2 text-[14px] text-muted"><AppIcon name="loader" :size="16" class="animate-spin" /> Merapikan tanpa menambah fakta</p>
          <template v-else>
            <p class="text-[15px] leading-relaxed text-ink">{{ tidyDraft }}</p>
            <div class="mt-3 flex gap-2">
              <BaseButton size="sm" variant="navy" @click="draft = tidyDraft; tidyState = 'idle'">Pakai versi ini</BaseButton>
              <BaseButton size="sm" variant="ghost" @click="tidyState = 'idle'">Tetap versiku</BaseButton>
            </div>
          </template>
        </div>

        <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <div class="flex items-center gap-2">
            <BaseButton size="sm" variant="outline" icon-left="sparkles" :disabled="sentences(draft) < 3" @click="tidy">Rapikan dengan AI</BaseButton>
            <span v-if="sentences(draft) < 3" class="hidden text-[12px] text-muted sm:inline">Terbuka setelah 3 kalimat</span>
            <button v-if="DEMO_MODE && !draft" type="button" class="h-8 rounded-lg px-2 text-[13px] text-muted hover:bg-surface-alt" @click="fillDemo">Pakai contoh</button>
          </div>
          <div class="flex gap-2">
            <BaseButton size="sm" variant="ghost" @click="save(false)">Simpan</BaseButton>
            <BaseButton size="sm" :disabled="!draft.trim()" icon-right="check" @click="save(true)">Tandai selesai</BaseButton>
          </div>
        </div>
      </section>

      <aside class="space-y-4">
        <section class="card-surface p-5">
          <h3 class="text-[15px] font-medium text-ink">Bahan dari Profil Diri</h3>
          <div class="mt-2 flex flex-wrap gap-1.5">
            <span v-for="src in active.sources" :key="src" class="inline-flex h-6 items-center rounded-md bg-navy-soft px-2 text-[12px] text-navy">{{ src }}</span>
          </div>
          <ul v-if="sourceText.length" class="mt-3 space-y-2">
            <li v-for="(txt, i) in sourceText" :key="i" class="rounded-lg bg-background p-3 text-[13px] leading-relaxed text-body">{{ txt }}</li>
          </ul>
          <p v-else class="mt-3 text-[13px] text-muted">Blok ini kamu tulis bebas.</p>
        </section>
        <p class="px-1 text-[12px] leading-relaxed text-muted">
          AI tidak menulis esai sekali klik. Kamu menulis per blok, AI hanya merapikan.
        </p>
      </aside>
    </div>
  </div>
</template>
