<script setup>
import { play } from '@/sfx/sfx'
import { computed, ref, watch } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageHero from '@/components/kit/PageHero.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import { DEMO_MODE } from '@/data/user'
import { tidyText } from '@/data/kenaliDiri'

/**
 * Satu pertanyaan per layar, gaya mockup: panel berwarna, kartu jawaban, pemicu ide,
 * kekuatan jawaban, dan tombol besar di bawah.
 * M1 tanpa AI · M2 "Rapikan dengan AI" · M3/M4 pilihan "Jawab sendiri / Minta AI".
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  tone: { type: String, default: 'sky' },
  center: { type: String, default: '' },
  xp: { type: Number, default: 10 },
  eyebrow: { type: String, default: '' },
  title: { type: String, required: true },
  help: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  example: { type: String, default: '' },
  prompts: { type: Array, default: () => [] },
  mode: { type: String, default: 'M1' },
  optional: Boolean,
  minChars: { type: Number, default: 0 },
  ai: { type: Object, default: null },
  prereq: { type: Object, default: () => ({ ok: true, missing: [] }) },
  backTo: { type: [String, Object], default: null },
  rows: { type: Number, default: 4 },
  saveLabel: { type: String, default: 'Simpan dan lanjut' },
  hideInput: Boolean,
})
const emit = defineEmits(['update:modelValue', 'save', 'skip'])
const value = computed({ get: () => props.modelValue, set: (v) => emit('update:modelValue', v) })

const usesToggle = computed(() => (props.mode === 'M3' || props.mode === 'M4') && props.ai)
const answerMode = ref('self')
const aiState = ref('idle')
const tidyState = ref('idle')
const tidyDraft = ref('')
const usedMode = ref('self')

function resetState() {
  if (DEMO_MODE && !props.modelValue && !props.hideInput) {
    const pre = props.ai?.draft && !props.ai.noNumbers ? props.ai.draft : props.example
    if (pre) emit('update:modelValue', pre)
  }
  answerMode.value = props.mode === 'M4' && !props.modelValue ? 'ai' : 'self'
  aiState.value = 'idle'
  tidyState.value = 'idle'
  usedMode.value = 'self'
}
watch(() => props.title, resetState, { immediate: true })
watch(answerMode, (m) => m === 'ai' && props.prereq.ok && aiState.value === 'idle' && requestDraft(), { immediate: true })

function requestDraft() {
  play('ai')
  aiState.value = 'loading'
  setTimeout(() => (aiState.value = 'shown'), 900)
}
function useDraft() {
  value.value = props.ai.draft
  usedMode.value = 'ai'
  answerMode.value = 'self'
}

const chars = computed(() => value.value.trim().length)
const canTidy = computed(() => chars.value >= (props.minChars || 1))
function tidy() {
  play('ai')
  tidyState.value = 'loading'
  setTimeout(() => {
    tidyDraft.value = tidyText(value.value)
    tidyState.value = 'shown'
  }, 800)
}

/** Kekuatan jawaban: umpan balik instan tanpa AI. */
const strength = computed(() => {
  const v = value.value.trim()
  return [
    { ok: v.length >= 20, label: 'Pakai kata-katamu sendiri' },
    { ok: v.split(/[.!?]+\s/).filter((x) => x.trim()).length >= 2 || v.length > 90, label: 'Cukup jelas, 2 kalimat atau lebih' },
    { ok: /\d|[A-Z][a-z]+\s[A-Z]/.test(v), label: 'Ada detail nyata: angka atau nama', bonus: true },
  ]
})

const canSave = computed(() => props.hideInput || props.optional || chars.value > 0)
function save() {
  if (canSave.value) emit('save', usedMode.value)
}
</script>

<template>
  <div class="mx-auto max-w-[720px]">
    <PageHero :tone="tone" :back="backTo" :center="center" :xp="xp" :eyebrow="eyebrow" :title="title" :sub="help">
      <template #decor><slot name="decor" /></template>
      <div v-if="$slots.top" class="mt-4" data-tour="starl"><slot name="top" /></div>
      <p v-if="optional" class="mt-3 inline-flex h-7 items-center rounded-full bg-white/80 px-3 text-[12px] font-bold">Opsional, tapi sangat disarankan</p>
    </PageHero>

    <div class="mt-5 space-y-4">
      <slot />

      <template v-if="!hideInput">
        <!-- Pilihan cara menjawab -->
        <div v-if="usesToggle" class="rise grid grid-cols-2 gap-2 rounded-[20px] bg-surface-alt p-1.5" role="radiogroup" aria-label="Cara menjawab" data-tour="mode">
          <button
            v-for="opt in [
              { k: 'self', l: 'Jawab sendiri', i: 'pen' },
              { k: 'ai', l: 'Minta bantuan AI', i: 'sparkles' },
            ]"
            :key="opt.k"
            type="button"
            role="radio"
            :aria-checked="answerMode === opt.k"
            class="inline-flex h-12 items-center justify-center gap-2 rounded-2xl text-[15px] font-bold transition-[background-color,color,box-shadow] duration-200"
            :class="answerMode === opt.k ? 'bg-white text-ink shadow-[0_3px_0_0_#e6d9c5]' : 'text-muted hover:text-ink'"
            data-sfx="toggle"
            @click="answerMode = opt.k"
          >
            <AppIcon :name="opt.i" :size="18" :stroke-width="2" /> {{ opt.l }}
          </button>
        </div>

        <!-- Panel AI -->
        <div v-if="usesToggle && answerMode === 'ai'" class="rise" data-tour="answer">
          <div v-if="!prereq.ok" class="rounded-[24px] border-2 border-dashed border-sand bg-white p-5">
            <div class="flex items-start gap-4">
              <span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-alt text-muted"><AppIcon name="lock" :size="22" /></span>
              <div class="min-w-0">
                <p class="text-[17px] font-bold text-ink">AI belum bisa bantu</p>
                <p class="mt-1 text-[14px] text-body">Lengkapi dulu supaya jawabannya tetap ceritamu:</p>
                <ul class="mt-3 space-y-2">
                  <li v-for="m in prereq.missing" :key="m" class="flex items-start gap-2 text-[14px] font-semibold text-ink">
                    <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-sand" />{{ m }}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div v-else class="overflow-hidden rounded-[24px] border-2 border-sky/30 bg-white">
            <div class="flex items-center gap-2 bg-sky-soft px-5 py-3 text-sky-ink">
              <AppIcon name="sparkles" :size="16" :stroke-width="2.2" />
              <p class="text-[13px] font-bold">{{ mode === 'M4' ? 'Disiapkan AI' : 'Draf dari ceritamu' }}</p>
            </div>
            <div class="p-5">
              <div v-if="aiState === 'loading'" class="space-y-2" aria-label="Menyusun">
                <span class="block h-3.5 w-full animate-pulse rounded-full bg-surface-alt" />
                <span class="block h-3.5 w-4/5 animate-pulse rounded-full bg-surface-alt" />
                <span class="block h-3.5 w-3/5 animate-pulse rounded-full bg-surface-alt" />
              </div>
              <template v-else-if="aiState === 'shown'">
                <p class="text-[17px] leading-relaxed font-semibold text-ink">{{ ai.draft }}</p>
                <div class="mt-3 flex flex-wrap gap-1.5">
                  <span v-for="f in ai.facts" :key="f" class="inline-flex h-7 items-center gap-1 rounded-full bg-navy-soft px-2.5 text-[12px] font-semibold text-navy">
                    <AppIcon name="link" :size="12" /> {{ f }}
                  </span>
                </div>
                <p v-if="ai.noNumbers" class="mt-3 rounded-xl bg-honey-soft px-3 py-2 text-[13px] font-semibold text-honey-ink">Angka diisi sendiri dari datamu</p>
                <div class="mt-4 flex flex-wrap gap-2">
                  <BaseButton size="sm" variant="navy" icon-left="check" @click="useDraft">Pakai lalu ubah</BaseButton>
                  <BaseButton size="sm" variant="outline" icon-left="refresh" @click="requestDraft">Buat ulang</BaseButton>
                </div>
              </template>
            </div>
          </div>
        </div>

        <!-- Kartu jawaban -->
        <div v-if="!usesToggle || answerMode === 'self'" class="rise rise-1 rounded-[24px] border border-line bg-white p-5" data-tour="answer">
          <label :for="`q-${title}`" class="text-[14px] font-bold text-ink">Jawabanmu</label>
          <textarea
            :id="`q-${title}`"
            v-model="value"
            :rows="rows"
            :placeholder="placeholder"
            class="mt-2 w-full resize-y rounded-2xl border-2 border-line bg-white px-4 py-3 text-[16px] leading-relaxed text-ink transition-colors outline-none placeholder:text-muted focus:border-gold"
          />
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <p v-if="example" class="min-w-0 flex-1 text-[13px] text-muted">Contoh: {{ example }}</p>
            <button v-if="DEMO_MODE && example && !value" type="button" class="h-8 shrink-0 rounded-lg bg-surface-alt px-3 text-[12px] font-bold text-body hover:text-ink" @click="value = example">Pakai contoh</button>
          </div>

          <div v-if="tidyState !== 'idle'" class="mt-4 rounded-2xl bg-sky-soft p-4">
            <div v-if="tidyState === 'loading'" class="space-y-2">
              <span class="block h-3 w-full animate-pulse rounded-full bg-white/70" />
              <span class="block h-3 w-2/3 animate-pulse rounded-full bg-white/70" />
            </div>
            <template v-else>
              <p class="text-[12px] font-bold text-sky-ink">Versi rapi, tanpa fakta baru</p>
              <p class="mt-1 text-[15px] leading-relaxed text-ink">{{ tidyDraft }}</p>
              <div class="mt-3 flex gap-2">
                <BaseButton size="xs" variant="navy" @click="value = tidyDraft; tidyState = 'idle'">Pakai</BaseButton>
                <BaseButton size="xs" variant="ghost" @click="tidyState = 'idle'">Tetap versiku</BaseButton>
              </div>
            </template>
          </div>
        </div>

        <div v-if="!usesToggle || answerMode === 'self'" class="grid gap-3 sm:grid-cols-2">
          <!-- Kekuatan jawaban -->
          <div class="rise rise-2 rounded-[22px] border border-line bg-white p-4">
            <p class="text-[14px] font-bold text-ink">Kekuatan jawaban</p>
            <ul class="mt-2 space-y-1.5">
              <li v-for="c in strength" :key="c.label" class="flex items-center gap-2 text-[13px]" :class="c.ok ? 'text-ink' : 'text-muted'">
                <span class="grid size-5 shrink-0 place-items-center rounded-full transition-colors" :class="c.ok ? 'bg-leaf text-white' : 'border-2 border-line'">
                  <AppIcon v-if="c.ok" name="check" :size="12" :stroke-width="3" />
                </span>
                {{ c.label }}<span v-if="c.bonus" class="text-[11px] font-bold text-leaf">+5 XP</span>
              </li>
            </ul>
          </div>
          <!-- Pemicu ide -->
          <div v-if="prompts.length" class="rise rise-3 rounded-[22px] bg-sky-soft p-4 text-sky-ink">
            <p class="flex items-center gap-1.5 text-[14px] font-bold"><AppIcon name="lightbulb" :size="16" :stroke-width="2.2" /> Pemicu ide</p>
            <ul class="mt-2 space-y-1 text-[13px]">
              <li v-for="p in prompts" :key="p">{{ p }}</li>
            </ul>
          </div>
        </div>
      </template>

      <slot name="after" />
    </div>

    <CtaBar data-tour="cta">
      <BaseButton v-if="optional" variant="outline" size="lg" @click="emit('skip')">Nanti</BaseButton>
      <BaseButton v-if="mode === 'M2' && !hideInput" variant="outline" size="lg" icon-left="sparkles" :disabled="!canTidy" @click="tidy">
        <span class="hidden sm:inline">Rapikan AI</span><span class="sm:hidden">AI</span>
      </BaseButton>
      <BaseButton size="lg" block icon-right="arrow-right" :disabled="!canSave" data-sfx="next" @click="save">{{ saveLabel }}</BaseButton>
    </CtaBar>
  </div>
</template>
