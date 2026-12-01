<script setup>
import { play } from '@/sfx/sfx'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { DEMO_ESSAY, ESSAY } from '@/data/jalur'
import { tidyText } from '@/data/kenaliDiri'
import { DEMO_MODE } from '@/data/user'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'
import PageHero from '@/components/kit/PageHero.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import Pill from '@/components/kit/Pill.vue'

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
watch(activeKey, () => loadDraft())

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
  play('ai')
  tidyState.value = 'loading'
  setTimeout(() => {
    tidyDraft.value = tidyText(draft.value)
    tidyState.value = 'shown'
  }, 800)
}

function save(done) {
  journey.saveEssayBlock(id, activeKey.value, draft.value, done)
  play(done ? 'check' : 'tap')
  if (done) {
    journey.addXp(20)
    const next = ESSAY.blocks.find((b) => !t.value.essayDone.includes(b.key))
    if (next) activeKey.value = next.key
  }
}

const COLORS = ['#F2994A', '#E2725B', '#D9A21B', '#2F8F6B', '#2F7FA8', '#1E3658']
const colorOf = (k) => COLORS[ESSAY.blocks.findIndex((b) => b.key === k)]

function fillDemo() {
  draft.value = DEMO_ESSAY[activeKey.value] || sourceText.value.join('\n\n')
}
/** Demo: blok kosong langsung terisi contoh supaya bisa lanjut tanpa mengetik. */
function loadDraft() {
  draft.value = t.value.essay[activeKey.value] || ''
  if (DEMO_MODE && !draft.value) fillDemo()
}
loadDraft()
</script>

<template>
  <div class="mx-auto max-w-[980px] space-y-5">
    <PageHero tone="sky" :back="`/jalur/${id}`" :center="`Langkah 3 · Belajar bareng AI`" :xp="40" title="Esaimu, per blok">
      <p class="num mt-1 text-[14px] font-semibold text-sky-ink/80">
        <span class="text-[22px] font-bold text-sky-ink">{{ totalWords.toLocaleString('id-ID') }}</span> / target ±{{ ESSAY.target.toLocaleString('id-ID') }} kata · kontribusi porsi terbesar
      </p>
      <!-- Bar proporsi berwarna -->
      <div class="mt-4 flex h-4 gap-1 overflow-hidden rounded-full" data-tour="bar">
        <span
          v-for="b in ESSAY.blocks"
          :key="b.key"
          class="h-full rounded-full transition-opacity"
          :style="{ flexGrow: (b.share[0] + b.share[1]) / 2, flexBasis: 0, background: colorOf(b.key), opacity: t.essayDone.includes(b.key) || b.key === activeKey ? 1 : 0.35 }"
        />
      </div>
    </PageHero>

    <div class="grid gap-5 lg:grid-cols-[300px_1fr]">
      <!-- Daftar blok -->
      <ol class="rise space-y-2">
        <li v-for="(b, i) in ESSAY.blocks" :key="b.key">
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-[18px] border-2 px-3.5 py-3 text-left transition-colors"
            :class="b.key === activeKey ? 'border-gold bg-gold-light' : 'border-line bg-white hover:border-sand'"
            @click="activeKey = b.key"
          >
            <span class="size-3 shrink-0 rounded-full" :style="{ background: colorOf(b.key) }" />
            <span class="min-w-0 flex-1 truncate text-[14px] font-bold text-ink">{{ i + 1 }}. {{ b.title }}</span>
            <span class="num text-[12px] text-muted">{{ Math.round((b.share[0] + b.share[1]) / 2) }}%</span>
            <span v-if="t.essayDone.includes(b.key)" class="grid size-5 place-items-center rounded-full bg-leaf text-white"><AppIcon name="check" :size="11" :stroke-width="3" /></span>
            <span v-else-if="t.essay[b.key]" class="size-5 rounded-full border-[3px] border-honey" />
          </button>
        </li>
      </ol>

      <!-- Editor blok aktif -->
      <section class="rise rise-1 space-y-4">
        <div class="overflow-hidden rounded-[26px] border-2 bg-white" :style="{ borderColor: colorOf(activeKey) }">
          <div class="flex flex-wrap items-center justify-between gap-2 px-5 py-3" :style="{ background: `${colorOf(activeKey)}22` }">
            <p class="text-[13px] font-bold text-ink">Blok {{ ESSAY.blocks.findIndex((b) => b.key === activeKey) + 1 }} · {{ active.title }}</p>
            <Pill :tone="inRange(active) ? 'leaf' : 'white'" class="num">{{ blockWords(active) }} / {{ range(active)[0] }}-{{ range(active)[1] }} kata</Pill>
          </div>
          <div class="p-5">
            <p class="text-[15px] font-semibold text-ink">{{ active.tip }}</p>
            <textarea v-model="draft" rows="10" class="mt-3 w-full resize-y rounded-2xl border-2 border-line px-4 py-3 text-[16px] leading-relaxed text-ink outline-none focus:border-gold" :placeholder="`Tulis blok ${active.title.toLowerCase()}`" />
            <div class="mt-2 flex flex-wrap items-center gap-2">
              <button v-if="DEMO_MODE && !draft" type="button" class="h-8 rounded-lg bg-surface-alt px-3 text-[12px] font-bold text-body" @click="fillDemo">Pakai contoh</button>
              <p v-for="c in checks" :key="c" class="flex items-center gap-1.5 rounded-full bg-honey-soft px-3 py-1 text-[12px] font-semibold text-honey-ink"><AppIcon name="info" :size="13" />{{ c }}</p>
            </div>
            <div v-if="tidyState !== 'idle'" class="mt-3 rounded-2xl bg-sky-soft p-4">
              <p v-if="tidyState === 'loading'" class="text-[13px] font-semibold text-sky-ink">Merapikan tanpa menambah fakta</p>
              <template v-else>
                <p class="text-[15px] leading-relaxed text-ink">{{ tidyDraft }}</p>
                <div class="mt-3 flex gap-2">
                  <BaseButton size="xs" variant="navy" @click="draft = tidyDraft; tidyState = 'idle'">Pakai</BaseButton>
                  <BaseButton size="xs" variant="ghost" @click="tidyState = 'idle'">Tetap versiku</BaseButton>
                </div>
              </template>
            </div>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2" data-tour="source">
          <div class="rounded-[22px] bg-navy p-4 text-white">
            <p class="text-[13px] font-bold text-white/60">Bahan dari Profil Diri</p>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <span v-for="src in active.sources" :key="src" class="inline-flex h-7 items-center rounded-full bg-white/10 px-2.5 text-[12px] font-semibold">{{ src }}</span>
            </div>
            <p v-for="(txt, i) in sourceText.slice(0, 2)" :key="i" class="mt-2 line-clamp-2 text-[13px] text-white/75">{{ txt }}</p>
          </div>
          <div class="flex gap-3 rounded-[22px] bg-gold-light p-4">
            <AppIcon name="lightbulb" :size="20" class="shrink-0 text-gold-deep" />
            <p class="text-[13px] leading-relaxed font-semibold text-honey-ink">{{ ESSAY.insight }}</p>
          </div>
        </div>
      </section>
    </div>

    <CtaBar>
      <BaseButton variant="outline" size="lg" icon-left="sparkles" :disabled="sentences(draft) < 3" @click="tidy"><span class="hidden sm:inline">Rapikan AI</span><span class="sm:hidden">AI</span></BaseButton>
      <BaseButton variant="outline" size="lg" data-sfx="none" @click="save(false)">Simpan</BaseButton>
      <BaseButton size="lg" block icon-right="check" :disabled="!draft.trim()" data-sfx="none" @click="save(true)">Blok {{ active.title }} selesai</BaseButton>
    </CtaBar>
  </div>
</template>
