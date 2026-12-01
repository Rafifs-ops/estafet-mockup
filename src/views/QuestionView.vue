<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import QuestionScreen from '@/components/journey/QuestionScreen.vue'
import { STEPS, findQuestion } from '@/data/kenaliDiri'
import { useJourneyStore } from '@/stores/journey'

const route = useRoute()
const router = useRouter()
const journey = useJourneyStore()

const q = computed(() => findQuestion(route.params.key))
const step = computed(() => STEPS.find((s) => s.key === q.value?.stepKey))
const index = computed(() => step.value?.questions.findIndex((x) => x.key === q.value.key) ?? 0)
const open = computed(() => (step.value ? journey.unlocked[step.value.key] : false))
const draft = ref('')

watch(q, () => (draft.value = q.value ? journey.answerOf(q.value.key) : ''), { immediate: true })

const prereq = computed(() => (q.value ? journey.prereqFor(q.value.key) : { ok: true, missing: [] }))
const backTo = computed(() =>
  index.value > 0 ? `/kenali-diri/tanya/${step.value.questions[index.value - 1].key}` : '/kenali-diri',
)

function afterStep() {
  if (step.value.key === 'l2') return '/kenali-diri/peta-diri'
  if (step.value.key === 'l3a') return journey.needs3B ? '/kenali-diri/tanya/kontribusi.masalah' : '/profil-diri'
  return '/profil-diri'
}

function save(mode) {
  journey.saveAnswer(q.value.key, draft.value.trim(), mode)
  journey.addXp(10)
  const next = step.value.questions[index.value + 1]
  router.push(next ? `/kenali-diri/tanya/${next.key}` : afterStep())
}
</script>

<template>
  <div v-if="!q" class="mx-auto max-w-[680px] py-16 text-center">
    <p class="text-[15px] text-body">Pertanyaan tidak ditemukan.</p>
    <BaseButton class="mt-4" to="/kenali-diri" variant="outline">Kembali</BaseButton>
  </div>

  <div v-else-if="!open" class="mx-auto max-w-[560px] py-16 text-center">
    <span class="mx-auto grid size-12 place-items-center rounded-xl bg-surface-alt text-muted">
      <AppIcon name="lock" :size="20" />
    </span>
    <h1 class="font-display mt-5 text-[28px] font-medium text-ink">Langkah {{ step.number }} belum terbuka</h1>
    <p class="mt-3 text-[15px] text-body">Selesaikan langkah sebelumnya dulu. Jawabanmu di sana jadi bahan langkah ini.</p>
    <BaseButton class="mt-6" to="/kenali-diri" variant="outline">Ke Kenali diri</BaseButton>
  </div>

  <QuestionScreen
    v-else
    v-model="draft"
    :eyebrow="`Langkah ${step.number} · ${step.title} · ${q.group}`"
    :position="`${index + 1} dari ${step.questions.length}`"
    :title="q.title"
    :help="q.help"
    :placeholder="q.placeholder"
    :example="q.example"
    :mode="q.mode"
    :min-chars="q.minChars"
    :ai="q.ai"
    :prereq="prereq"
    :back-to="backTo"
    :rows="q.key === 'benang_merah' || q.key === 'kontribusi.smart' ? 6 : 4"
    @save="save"
  />
</template>
