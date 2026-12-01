<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import { CATEGORIES, STEPS } from '@/data/kenaliDiri'
import { DEMO_MODE } from '@/data/user'
import { isExperienceComplete, useJourneyStore } from '@/stores/journey'

const router = useRouter()
const journey = useJourneyStore()

const catLabel = (k) => CATEGORIES.find((c) => c.key === k)?.label || 'Belum dipilih'
const completeCount = computed(() => journey.completeExperiences.length)
const min = journey.limits.MIN_EXPERIENCES

const stepCards = computed(() =>
  STEPS.map((step) => {
    const prog = journey.stepProgress(step.key)
    const open = journey.unlocked[step.key]
    const firstOpen = step.questions.find((q) => !journey.answerOf(q.key))
    const done = prog.done === prog.total
    let to = firstOpen ? `/kenali-diri/tanya/${firstOpen.key}` : `/kenali-diri/tanya/${step.questions[0].key}`
    if (done && step.key === 'l2') to = '/kenali-diri/peta-diri'
    if (done && step.key !== 'l2') to = '/profil-diri'
    return {
      ...step,
      prog,
      open,
      done,
      to,
      lockNote:
        step.key === 'l2'
          ? 'Terbuka setelah 5 pengalaman dan 3 jagoan'
          : step.key === 'l3a'
            ? 'Terbuka setelah Peta diri selesai'
            : 'Terbuka setelah Arah selesai',
      recommended: step.key === 'l3b' && journey.needs3B,
    }
  }),
)

function openExperience(exp) {
  const part = !exp.kategori ? 'kategori' : !exp.nama ? 'info' : !exp.situasi ? 'situasi' : !exp.tugas ? 'tugas' : !exp.aksi ? 'aksi' : 'situasi'
  router.push(`/kenali-diri/pengalaman/${exp.id}/${part}`)
}

function fillDemo() {
  journey.fillDemo()
}
</script>

<template>
  <div class="space-y-8">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div class="max-w-xl">
        <p class="text-[13px] font-medium text-gold-deep">Etape 1 dari 4</p>
        <h1 class="font-display mt-2 text-[32px] leading-[1.1] font-medium text-ink">Kenali diri</h1>
        <p class="mt-3 text-[15px] leading-relaxed text-body">
          Sekali isi, dipakai untuk semua beasiswa. Ceritamu jadi bahan esai, berkas prestasi, dan
          jawaban wawancara.
        </p>
      </div>
      <div class="text-right">
        <p class="num text-[32px] leading-none font-medium text-ink">{{ journey.kenaliDiriProgress }}%</p>
        <p class="mt-1 text-[13px] text-muted">selesai</p>
      </div>
    </header>

    <!-- LANGKAH 1 -->
    <section class="card-surface overflow-hidden">
      <div class="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div>
          <p class="text-[13px] text-muted">Langkah 1</p>
          <h2 class="mt-1 text-[20px] font-medium text-ink">Jejak pengalaman</h2>
          <p class="mt-1 text-[14px] text-body">
            <span class="num font-medium text-ink">{{ completeCount }}</span> dari minimal
            <span class="num">{{ min }}</span> pengalaman lengkap. Situasi, tugas, dan aksi cukup untuk mulai.
          </p>
        </div>
        <div class="flex gap-2">
          <BaseButton
            variant="outline"
            size="sm"
            icon-left="star"
            :to="journey.canPickJagoan ? '/kenali-diri/jagoan' : undefined"
            :disabled="!journey.canPickJagoan"
          >
            Jagoan {{ journey.jagoan.length }}/{{ journey.limits.JAGOAN_MAX }}
          </BaseButton>
          <BaseButton size="sm" icon-left="plus" to="/kenali-diri/pengalaman/baru">Tambah pengalaman</BaseButton>
        </div>
      </div>

      <ul class="divide-y divide-line border-t border-line">
        <li v-for="exp in journey.experiences" :key="exp.id">
          <button
            type="button"
            class="flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-background sm:px-6"
            @click="openExperience(exp)"
          >
            <div class="min-w-0 flex-1">
              <p class="flex items-center gap-2 truncate text-[15px] font-medium text-ink">
                {{ exp.nama || 'Pengalaman tanpa nama' }}
                <span v-if="journey.state.jagoanIds.includes(exp.id)" class="baton shrink-0" title="Jagoan" />
              </p>
              <p class="mt-0.5 truncate text-[13px] text-muted">
                {{ catLabel(exp.kategori) }}<template v-if="exp.peran"> · {{ exp.peran }}</template
                ><template v-if="exp.tahun"> · {{ exp.tahun }}</template>
              </p>
            </div>
            <StarlStrip :exp="exp" size="sm" />
            <span
              class="hidden w-20 text-right text-[13px] sm:block"
              :class="isExperienceComplete(exp) ? 'text-success' : 'text-warning'"
            >
              {{ isExperienceComplete(exp) ? 'Lengkap' : 'Lanjutkan' }}
            </span>
            <AppIcon name="chevron-right" :size="16" class="text-muted" />
          </button>
        </li>
      </ul>
      <p class="border-t border-line bg-background px-5 py-3 text-[13px] text-muted sm:px-6">
        <span class="baton mr-2 align-middle" /> tanda jagoan, pengalaman yang akan jadi cerita utamamu
      </p>
    </section>

    <!-- LANGKAH 2-3 -->
    <section class="grid gap-4 md:grid-cols-3">
      <article
        v-for="step in stepCards"
        :key="step.key"
        class="card-surface flex flex-col p-5"
        :class="!step.open && 'bg-background'"
      >
        <div class="flex items-center justify-between">
          <p class="text-[13px] text-muted">Langkah {{ step.number }}</p>
          <span
            v-if="step.recommended && !step.done"
            class="inline-flex h-6 items-center rounded-md bg-gold-light px-2 text-[12px] text-gold-deep"
            >Disarankan untuk pilihanmu</span
          >
          <span v-else class="text-[12px] text-muted">{{ step.subtitle }}</span>
        </div>
        <h3 class="mt-1 text-[18px] font-medium text-ink">{{ step.title }}</h3>
        <p class="mt-1 flex-1 text-[14px] leading-relaxed text-body">{{ step.description }}</p>
        <div class="mt-4 h-1.5 rounded-full bg-surface-alt">
          <div class="h-full rounded-full bg-navy" :style="{ width: `${(step.prog.done / step.prog.total) * 100}%` }" />
        </div>
        <div class="mt-3 flex items-center justify-between">
          <p class="num text-[13px] text-muted">{{ step.prog.done }}/{{ step.prog.total }} jawaban</p>
          <BaseButton
            v-if="step.open"
            :to="step.to"
            size="xs"
            :variant="step.done ? 'outline' : 'navy'"
            icon-right="arrow-right"
          >
            {{ step.done ? 'Lihat hasil' : step.prog.done ? 'Lanjutkan' : 'Mulai' }}
          </BaseButton>
          <span v-else class="inline-flex items-center gap-1.5 text-[13px] text-muted">
            <AppIcon name="lock" :size="14" /> Terkunci
          </span>
        </div>
        <p v-if="!step.open" class="mt-2 text-[12px] text-muted">{{ step.lockNote }}</p>
      </article>
    </section>

    <div v-if="DEMO_MODE && !journey.profilLengkap" class="flex justify-center">
      <button
        type="button"
        class="h-9 rounded-lg px-3 text-[13px] text-muted transition-colors hover:bg-surface-alt hover:text-ink"
        @click="fillDemo"
      >
        Mode presentasi: isi semua langkah dengan contoh
      </button>
    </div>
  </div>
</template>
