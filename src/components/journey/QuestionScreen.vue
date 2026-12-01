<script setup>
import { computed, ref, watch } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { DEMO_MODE } from '@/data/user'
import { tidyText } from '@/data/kenaliDiri'

/**
 * Satu pertanyaan per layar. Mengatur mode jawaban:
 *  M1 tanpa AI, M2 tombol "Rapikan dengan AI", M3/M4 toggle "Jawab sendiri / Minta bantuan AI".
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
  position: { type: String, default: '' },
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

const value = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const usesToggle = computed(() => (props.mode === 'M3' || props.mode === 'M4') && props.ai)
const answerMode = ref(props.mode === 'M4' && !props.modelValue ? 'ai' : 'self')
const aiState = ref('idle') // idle | loading | shown
const tidyState = ref('idle')
const tidyDraft = ref('')
const showExample = ref(false)
const usedMode = ref('self')

watch(
  () => props.title,
  () => {
    answerMode.value = props.mode === 'M4' && !props.modelValue ? 'ai' : 'self'
    aiState.value = 'idle'
    tidyState.value = 'idle'
    showExample.value = false
    usedMode.value = 'self'
  },
)

watch(
  answerMode,
  (m) => {
    if (m === 'ai' && props.prereq.ok && aiState.value === 'idle') requestDraft()
  },
  { immediate: true },
)

function requestDraft() {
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
  tidyState.value = 'loading'
  setTimeout(() => {
    tidyDraft.value = tidyText(value.value)
    tidyState.value = 'shown'
  }, 800)
}

function acceptTidy() {
  value.value = tidyDraft.value
  tidyState.value = 'idle'
}

const canSave = computed(() => props.hideInput || props.optional || chars.value > 0)

function save() {
  if (!canSave.value) return
  emit('save', usedMode.value)
}
</script>

<template>
  <div class="mx-auto max-w-[680px]">
    <div class="flex items-center justify-between gap-3">
      <RouterLink
        v-if="backTo"
        :to="backTo"
        class="inline-flex h-8 items-center gap-1.5 rounded-lg pr-2 text-[14px] text-body transition-colors hover:text-ink"
      >
        <AppIcon name="arrow-left" :size="16" /> Kembali
      </RouterLink>
      <span v-else />
      <p class="num text-[13px] text-muted">{{ position }}</p>
    </div>

    <slot name="top" />

    <p v-if="eyebrow" class="mt-6 text-[13px] font-medium text-gold-deep">{{ eyebrow }}</p>
    <h1 class="font-display mt-2 text-[28px] leading-[1.15] font-medium text-ink sm:text-[32px]">
      {{ title }}
    </h1>
    <p v-if="help" class="mt-3 text-[15px] leading-relaxed text-body">{{ help }}</p>
    <p v-if="optional" class="mt-2 text-[13px] text-muted">Opsional, tapi sangat disarankan</p>

    <div v-if="prompts.length" class="mt-5 flex flex-wrap items-center gap-2">
      <span class="text-[13px] text-muted">Pemicu ide</span>
      <span
        v-for="p in prompts"
        :key="p"
        class="inline-flex h-7 items-center rounded-md bg-surface-alt px-2.5 text-[13px] text-body"
        >{{ p }}</span
      >
    </div>

    <slot />

    <template v-if="!hideInput">
      <!-- Toggle mode jawaban -->
      <div
        v-if="usesToggle"
        class="mt-6 inline-grid grid-cols-2 rounded-[10px] border border-line bg-surface-alt p-1"
        role="radiogroup"
        aria-label="Cara menjawab"
      >
        <button
          v-for="opt in [
            { k: 'self', l: 'Jawab sendiri', i: 'pen' },
            { k: 'ai', l: 'Minta bantuan AI', i: 'sparkles' },
          ]"
          :key="opt.k"
          type="button"
          role="radio"
          :aria-checked="answerMode === opt.k"
          class="inline-flex h-9 items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-medium transition-colors"
          :class="answerMode === opt.k ? 'bg-white text-ink shadow-[0_1px_2px_rgba(23,43,70,0.08)]' : 'text-muted hover:text-ink'"
          @click="answerMode = opt.k"
        >
          <AppIcon :name="opt.i" :size="16" /> {{ opt.l }}
        </button>
      </div>

      <!-- Bantuan AI -->
      <div v-if="usesToggle && answerMode === 'ai'" class="mt-4">
        <div v-if="!prereq.ok" class="rounded-xl border border-line bg-white p-4">
          <div class="flex items-start gap-3">
            <span class="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-alt text-muted">
              <AppIcon name="lock" :size="16" />
            </span>
            <div class="min-w-0">
              <p class="text-[15px] font-medium text-ink">Bantuan AI belum terbuka</p>
              <p class="mt-1 text-[14px] leading-relaxed text-body">
                AI hanya menyusun dari ceritamu sendiri, supaya jawabannya tidak generik. Lengkapi dulu:
              </p>
              <ul class="mt-2 space-y-1 text-[14px] text-ink">
                <li v-for="m in prereq.missing" :key="m" class="flex gap-2">
                  <span class="mt-2 size-1 shrink-0 rounded-full bg-muted" />{{ m }}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div v-else class="rounded-xl border border-line bg-white p-4">
          <div v-if="aiState === 'loading'" class="flex items-center gap-3 text-[14px] text-muted">
            <AppIcon name="loader" :size="16" class="animate-spin" /> Menyusun dari ceritamu
          </div>
          <template v-else-if="aiState === 'shown'">
            <p class="text-[13px] text-muted">
              {{ mode === 'M4' ? 'Disiapkan AI. Kamu tetap bisa menulis sendiri' : 'Draf dari ceritamu. Ubah sesukamu sebelum disimpan' }}
            </p>
            <p class="mt-2 text-[15px] leading-relaxed text-ink">{{ ai.draft }}</p>
            <div class="mt-3 flex flex-wrap items-center gap-1.5">
              <span class="text-[12px] text-muted">Dari</span>
              <span
                v-for="f in ai.facts"
                :key="f"
                class="inline-flex h-6 items-center rounded-md bg-navy-soft px-2 text-[12px] text-navy"
                >{{ f }}</span
              >
            </div>
            <p v-if="ai.noNumbers" class="mt-2 text-[13px] text-warning">
              AI tidak menulis angka. Isi bagian [jumlah] atau [angka] dari datamu sendiri
            </p>
            <div class="mt-4 flex flex-wrap gap-2">
              <BaseButton size="sm" variant="navy" icon-left="check" @click="useDraft">Pakai lalu ubah</BaseButton>
              <BaseButton size="sm" variant="outline" icon-left="refresh" @click="requestDraft">Buat ulang</BaseButton>
              <BaseButton size="sm" variant="ghost" @click="answerMode = 'self'">Tulis sendiri</BaseButton>
            </div>
          </template>
        </div>
      </div>

      <!-- Isian -->
      <div v-if="!usesToggle || answerMode === 'self'" class="mt-6">
        <label class="sr-only" :for="`q-${title}`">{{ title }}</label>
        <textarea
          :id="`q-${title}`"
          v-model="value"
          :rows="rows"
          :placeholder="placeholder"
          class="field-base resize-y text-[15px] leading-relaxed"
        />
        <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button
              v-if="example"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[14px] text-navy hover:bg-navy-soft"
              :aria-expanded="showExample"
              @click="showExample = !showExample"
            >
              <AppIcon :name="showExample ? 'chevron-down' : 'chevron-right'" :size="16" /> Lihat contoh
            </button>
            <button
              v-if="DEMO_MODE && example && !value"
              type="button"
              class="inline-flex h-8 items-center rounded-lg px-2 text-[13px] text-muted hover:bg-surface-alt hover:text-ink"
              @click="value = example"
            >
              Pakai contoh
            </button>
          </div>
          <div v-if="mode === 'M2'" class="flex items-center gap-2">
            <span v-if="!canTidy" class="text-[13px] text-muted">Tulis dulu, lalu AI bisa merapikan</span>
            <BaseButton size="xs" variant="outline" icon-left="sparkles" :disabled="!canTidy" @click="tidy">
              Rapikan dengan AI
            </BaseButton>
          </div>
        </div>
        <div v-if="showExample" class="mt-2 rounded-xl bg-surface-alt px-4 py-3 text-[14px] leading-relaxed text-body">
          {{ example }}
        </div>

        <div v-if="tidyState !== 'idle'" class="mt-3 rounded-xl border border-line bg-white p-4">
          <div v-if="tidyState === 'loading'" class="flex items-center gap-3 text-[14px] text-muted">
            <AppIcon name="loader" :size="16" class="animate-spin" /> Merapikan tanpa menambah fakta
          </div>
          <template v-else>
            <p class="text-[13px] text-muted">Versi rapi. Tidak ada fakta yang ditambahkan</p>
            <p class="mt-2 text-[15px] leading-relaxed text-ink">{{ tidyDraft }}</p>
            <div class="mt-3 flex gap-2">
              <BaseButton size="sm" variant="navy" @click="acceptTidy">Pakai versi ini</BaseButton>
              <BaseButton size="sm" variant="ghost" @click="tidyState = 'idle'">Tetap versiku</BaseButton>
            </div>
          </template>
        </div>
      </div>
    </template>

    <slot name="after" />

    <div class="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
      <button
        v-if="optional"
        type="button"
        class="h-10 rounded-[10px] px-3 text-[14px] text-muted transition-colors hover:bg-surface-alt hover:text-ink"
        @click="emit('skip')"
      >
        Isi nanti
      </button>
      <span v-else />
      <BaseButton icon-right="arrow-right" :disabled="!canSave" @click="save">{{ saveLabel }}</BaseButton>
    </div>
  </div>
</template>
