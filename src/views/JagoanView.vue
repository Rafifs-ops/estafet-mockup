<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import { CATEGORIES } from '@/data/kenaliDiri'
import { useJourneyStore } from '@/stores/journey'

const router = useRouter()
const journey = useJourneyStore()
const { JAGOAN_MIN, JAGOAN_MAX } = journey.limits

const showSuggestion = ref(false)
const loading = ref(false)
const notice = ref('')

const items = computed(() => journey.completeExperiences)
const selected = computed(() => journey.state.jagoanIds)
const catLabel = (k) => CATEGORIES.find((c) => c.key === k)?.label || ''

/** Nilai yang paling sering muncul di pengalaman yang disarankan: dasar "benang merah". */
const commonValues = computed(() => {
  const count = {}
  journey.suggestedJagoan.forEach((id) => {
    const e = journey.getExperience(id)
    ;(e?.labels || []).forEach((l) => (count[l] = (count[l] || 0) + 1))
  })
  return Object.entries(count)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => k)
})

function askAi() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    showSuggestion.value = true
  }, 900)
}

function useSuggestion() {
  journey.state.jagoanIds = journey.suggestedJagoan.slice(0, 4)
}

function toggle(id) {
  const ok = journey.toggleJagoan(id)
  notice.value = ok ? '' : `Maksimal ${JAGOAN_MAX} jagoan. Lepas satu untuk memilih yang lain`
}

function save() {
  if (selected.value.length < JAGOAN_MIN) return
  journey.addXp(30)
  router.push('/kenali-diri')
}
</script>

<template>
  <div class="mx-auto max-w-[760px]">
    <RouterLink to="/kenali-diri" class="inline-flex h-8 items-center gap-1.5 text-[14px] text-body hover:text-ink">
      <AppIcon name="arrow-left" :size="16" /> Kenali diri
    </RouterLink>
    <p class="mt-6 text-[13px] font-medium text-gold-deep">Langkah 1 · Jagoan</p>
    <h1 class="font-display mt-2 text-[32px] leading-[1.1] font-medium text-ink">Pilih 3-6 jagoanmu</h1>
    <p class="mt-3 max-w-xl text-[15px] leading-relaxed text-body">
      Jagoan adalah pengalaman yang paling ingin kamu ceritakan di esai dan wawancara. Boleh dari bidang
      mana saja. Yang tidak terpilih tetap tersimpan.
    </p>

    <div class="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-4">
      <AppIcon name="sparkles" :size="18" class="text-muted" />
      <p class="min-w-0 flex-1 text-[14px] text-body">
        <template v-if="!showSuggestion">Bingung memilih? AI bisa menyarankan pengalaman yang punya benang merah</template>
        <template v-else>
          Saran AI: {{ journey.suggestedJagoan.length }} pengalaman dengan nilai yang sama,
          <span class="font-medium text-ink">{{ commonValues.join(' dan ') }}</span>
        </template>
      </p>
      <BaseButton v-if="!showSuggestion" size="sm" variant="outline" :disabled="loading" @click="askAi">
        {{ loading ? 'Menyusun' : 'Minta saran AI' }}
      </BaseButton>
      <BaseButton v-else size="sm" variant="navy" @click="useSuggestion">Pakai saran</BaseButton>
    </div>

    <ul class="mt-4 space-y-2">
      <li v-for="exp in items" :key="exp.id">
        <button
          type="button"
          class="flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors"
          :class="selected.includes(exp.id) ? 'border-navy bg-navy-soft' : 'border-line bg-white hover:border-navy/40'"
          :aria-pressed="selected.includes(exp.id)"
          @click="toggle(exp.id)"
        >
          <span
            class="grid size-6 shrink-0 place-items-center rounded-md border"
            :class="selected.includes(exp.id) ? 'border-navy bg-navy text-white' : 'border-line bg-white'"
          >
            <AppIcon v-if="selected.includes(exp.id)" name="check" :size="14" :stroke-width="2.2" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-[15px] font-medium text-ink">{{ exp.nama }}</p>
            <p class="mt-0.5 truncate text-[13px] text-muted">
              {{ catLabel(exp.kategori) }} · {{ exp.tingkat }} · {{ exp.tahun }}
            </p>
          </div>
          <span
            v-if="showSuggestion && journey.suggestedJagoan.includes(exp.id)"
            class="hidden h-6 items-center rounded-md bg-gold-light px-2 text-[12px] text-gold-deep sm:inline-flex"
            >Disarankan</span
          >
          <StarlStrip :exp="exp" size="sm" />
        </button>
      </li>
    </ul>

    <p v-if="notice" class="mt-3 text-[13px] text-warning">{{ notice }}</p>

    <div class="mt-8 flex items-center justify-between border-t border-line pt-5">
      <p class="num text-[14px] text-body">
        <span class="font-medium text-ink">{{ selected.length }}</span> dipilih · minimal {{ JAGOAN_MIN }}
      </p>
      <BaseButton icon-right="arrow-right" :disabled="selected.length < JAGOAN_MIN" @click="save">
        Simpan jagoan
      </BaseButton>
    </div>
  </div>
</template>
