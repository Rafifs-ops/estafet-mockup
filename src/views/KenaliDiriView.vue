<script setup>
import WavyLine from '@/components/kit/WavyLine.vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import PageHero from '@/components/kit/PageHero.vue'
import Pill from '@/components/kit/Pill.vue'
import Ring from '@/components/kit/Ring.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import { CATEGORIES, STEPS } from '@/data/kenaliDiri'
import { DEMO_MODE } from '@/data/user'
import { isExperienceComplete, useJourneyStore } from '@/stores/journey'

const router = useRouter()
const journey = useJourneyStore()
const min = journey.limits.MIN_EXPERIENCES
const done = computed(() => journey.completeExperiences.length)
const nodes = computed(() => Array.from({ length: min }, (_, i) => (i < done.value ? 'done' : i === done.value ? 'now' : 'todo')))

const catLabel = (k) => CATEGORIES.find((c) => c.key === k)?.label || 'Baru'
const collected = computed(() => new Set(journey.experiences.filter((e) => e.kategori).map((e) => e.kategori)))
const missing = computed(() => CATEGORIES.find((c) => !collected.value.has(c.key)))

const stepTone = { l2: { bg: 'bg-sky-soft', ink: 'text-sky-ink', ring: '#2F7FA8', icon: 'compass' }, l3a: { bg: 'bg-coral-soft', ink: 'text-coral-ink', ring: '#E2725B', icon: 'target' }, l3b: { bg: 'bg-leaf-soft', ink: 'text-leaf-ink', ring: '#2F8F6B', icon: 'trending-up' } }
const stepCards = computed(() =>
  STEPS.map((step) => {
    const prog = journey.stepProgress(step.key)
    const open = journey.unlocked[step.key]
    const first = step.questions.find((q) => !journey.answerOf(q.key))
    const complete = prog.done === prog.total
    let to = first ? `/kenali-diri/tanya/${first.key}` : '/profil-diri'
    if (complete && step.key === 'l2') to = '/kenali-diri/peta-diri'
    return { ...step, prog, open, complete, to, pct: Math.round((prog.done / prog.total) * 100), tone: stepTone[step.key] }
  }),
)

function openExperience(exp) {
  const part = !exp.kategori ? 'kategori' : !exp.nama ? 'info' : !exp.situasi ? 'situasi' : !exp.tugas ? 'tugas' : !exp.aksi ? 'aksi' : !exp.hasil ? 'hasil' : 'pelajaran'
  router.push(`/kenali-diri/pengalaman/${exp.id}/${part}`)
}
</script>

<template>
  <div class="space-y-5">
    <PageHero tone="navy" eyebrow="Langkah 1-2 · Profil sekali, peta persiapan" title="Peta pengalamanku" :badge="`${journey.state.xp} XP`" data-tour="hero">
      <template #decor><span class="absolute -top-20 -right-16 size-60 rounded-full bg-white/5" aria-hidden="true" /></template>
      <!-- Stepper pengalaman, seperti mockup -->
      <div class="mt-6 flex items-center">
        <template v-for="(n, i) in nodes" :key="i">
          <span
            class="grid size-9 shrink-0 place-items-center rounded-full text-[14px] font-bold"
            :class="n === 'done' ? 'bg-gold text-ink' : n === 'now' ? 'border-2 border-dashed border-gold text-gold' : 'bg-white/10 text-white/60'"
          >
            <AppIcon v-if="n === 'done'" name="check" :size="16" :stroke-width="3" />
            <template v-else>{{ i + 1 }}</template>
          </span>
          <div class="min-w-0 flex-1 px-0.5"><WavyLine :progress="n === 'done' ? 100 : 0" track="rgba(255,255,255,0.22)" :waves="1" :amp="5" /></div>
        </template>
        <span class="grid size-11 shrink-0 place-items-center rounded-2xl" :class="journey.canPickJagoan ? 'bg-gold text-ink' : 'bg-tangerine text-white'">
          <AppIcon name="award" :size="20" :stroke-width="2.2" />
        </span>
      </div>
      <div class="mt-2 flex justify-between text-[12px] font-semibold text-white/65">
        <span class="num">{{ done }} dari {{ min }} pengalaman</span>
        <span>{{ journey.canPickJagoan ? 'Jagoan terbuka' : `${min - done} lagi pilih jagoan` }}</span>
      </div>
    </PageHero>

    <div class="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
      <!-- Koleksi kategori -->
      <section class="rise rise-1 space-y-3" data-tour="collection">
        <div class="flex items-baseline justify-between">
          <h2 class="text-[17px] font-bold text-ink">Koleksi kategori</h2>
          <p class="num text-[13px] font-semibold text-muted">{{ collected.size }} dari {{ CATEGORIES.length }}</p>
        </div>
        <div class="grid grid-cols-4 gap-2">
          <div
            v-for="c in CATEGORIES"
            :key="c.key"
            class="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border text-center transition-colors"
            :class="collected.has(c.key) ? 'border-sky/30 bg-white' : 'border-dashed border-sand bg-transparent'"
          >
            <span class="grid size-9 place-items-center rounded-xl" :class="collected.has(c.key) ? 'bg-sky-soft text-sky' : 'text-muted/60'">
              <AppIcon :name="c.icon" :size="18" :stroke-width="2" />
            </span>
            <span class="px-1 text-[11px] leading-tight font-semibold" :class="collected.has(c.key) ? 'text-ink' : 'text-muted'">{{ c.label.split(' ')[0] }}</span>
          </div>
        </div>
        <div v-if="missing" class="flex items-center gap-3 rounded-[20px] bg-tangerine-soft p-4">
          <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-tangerine"><AppIcon name="target" :size="18" :stroke-width="2.2" /></span>
          <div class="min-w-0">
            <p class="text-[14px] font-bold text-tangerine-ink">Misi kecil: isi 1 {{ missing.label }}</p>
            <p class="text-[12px] text-tangerine-ink/80">Dapat lencana baru dan 30 XP</p>
          </div>
        </div>
      </section>

      <!-- Pengalaman -->
      <section class="rise rise-2 space-y-2.5" data-tour="experiences">
        <h2 class="text-[17px] font-bold text-ink">Pengalamanmu</h2>
        <button
          v-for="exp in journey.experiences"
          :key="exp.id"
          type="button"
          class="group flex w-full items-center gap-3 rounded-[20px] border bg-white p-4 text-left transition-[transform,border-color] duration-200 hover:-translate-y-0.5"
          :class="journey.state.jagoanIds.includes(exp.id) ? 'border-gold' : 'border-line hover:border-sand'"
          @click="openExperience(exp)"
        >
          <div class="min-w-0 flex-1">
            <p class="flex items-center gap-2 truncate text-[15px] font-bold text-ink">
              {{ exp.nama || 'Pengalaman baru' }}
              <span v-if="journey.state.jagoanIds.includes(exp.id)" class="grid size-5 shrink-0 place-items-center rounded-md bg-gold text-ink"><AppIcon name="award" :size="12" :stroke-width="2.4" /></span>
            </p>
            <p class="mt-0.5 truncate text-[12px] text-muted">{{ catLabel(exp.kategori) }}<template v-if="exp.tahun"> · {{ exp.tahun }}</template></p>
            <div class="mt-2"><StarlStrip :exp="exp" size="sm" /></div>
          </div>
          <Pill :tone="isExperienceComplete(exp) ? 'leaf' : 'gold'">{{ isExperienceComplete(exp) ? 'Lengkap' : 'Lanjut' }}</Pill>
        </button>
      </section>
    </div>

    <!-- Langkah 2 dan 3 -->
    <section class="grid gap-3 md:grid-cols-3" data-tour="steps">
      <component
        :is="step.open ? 'RouterLink' : 'div'"
        v-for="(step, i) in stepCards"
        :key="step.key"
        :to="step.open ? step.to : undefined"
        class="rise relative flex items-center gap-4 overflow-hidden rounded-[24px] p-5 transition-transform duration-200"
        :class="[step.open ? [step.tone.bg, 'hover:-translate-y-0.5'] : 'border border-dashed border-sand bg-white/60', `rise-${i + 2}`]"
      >
        <Ring :value="step.pct" :size="58" :color="step.tone.ring" :track="step.open ? '#ffffff' : '#F0E6D6'">
          <AppIcon v-if="!step.open" name="lock" :size="16" class="text-muted" />
          <AppIcon v-else :name="step.tone.icon" :size="18" :stroke-width="2.2" :class="step.tone.ink" />
        </Ring>
        <div class="min-w-0">
          <p class="text-[12px] font-bold" :class="step.open ? step.tone.ink : 'text-muted'">Langkah {{ step.number }} · {{ step.subtitle }}</p>
          <p class="text-[17px] font-bold" :class="step.open ? 'text-ink' : 'text-muted'">{{ step.title }}</p>
          <p class="num text-[12px] font-semibold text-muted">{{ step.open ? `${step.prog.done}/${step.prog.total} jawaban` : 'Terkunci' }}</p>
        </div>
      </component>
    </section>

    <button
      v-if="DEMO_MODE && !journey.profilLengkap"
      type="button"
      class="mx-auto block h-9 rounded-xl px-3 text-[13px] font-semibold text-muted hover:bg-surface-alt hover:text-ink"
      @click="journey.fillDemo()"
    >
      Mode presentasi: isi semua contoh
    </button>

    <CtaBar data-tour="cta">
      <BaseButton variant="outline" size="lg" icon-left="award" :to="journey.canPickJagoan ? '/kenali-diri/jagoan' : undefined" :disabled="!journey.canPickJagoan">
        Jagoan {{ journey.jagoan.length }}
      </BaseButton>
      <BaseButton size="lg" block icon-left="plus" to="/kenali-diri/pengalaman/baru">Tambah pengalaman</BaseButton>
    </CtaBar>
  </div>
</template>
