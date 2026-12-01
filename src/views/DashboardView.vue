<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import RelayLane from '@/components/journey/RelayLane.vue'
import PageHero from '@/components/kit/PageHero.vue'
import Pill from '@/components/kit/Pill.vue'
import Ring from '@/components/kit/Ring.vue'
import { formatDate } from '@/data/scholarships'
import { user } from '@/data/user'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const journey = useJourneyStore()
const scholarship = useScholarshipStore()
const today = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

const tiles = computed(() => [
  { label: 'Pengalaman', value: journey.completeExperiences.length, icon: 'book-open', cls: 'bg-coral-soft text-coral-ink', chip: 'bg-coral' },
  { label: 'Jagoan', value: journey.jagoan.length, icon: 'star', cls: 'bg-honey-soft text-honey-ink', chip: 'bg-honey' },
  { label: 'Jalur', value: scholarship.selectedCount, icon: 'layers', cls: 'bg-sky-soft text-sky-ink', chip: 'bg-sky' },
  { label: 'XP', value: journey.state.xp, icon: 'trending-up', cls: 'bg-leaf-soft text-leaf-ink', chip: 'bg-leaf' },
])

const tracks = computed(() =>
  [...scholarship.selectedMatches]
    .sort((a, b) => a.days - b.days)
    .map((s) => ({
      ...s,
      weeks: Math.max(0, Math.round(s.days / 7)),
      progress: journey.profilLengkap ? journey.trackProgress(s.id) : 0,
      submitted: journey.peek(s.id).submitted,
      primary: s.id === scholarship.primary?.id,
    })),
)
const legIcon = ['compass', 'file-text', 'layers', 'users']
</script>

<template>
  <div class="space-y-5">
    <PageHero tone="navy" :eyebrow="today" :title="`Lintasan ${user.shortName}`">
      <template #decor>
        <span class="absolute -top-16 -right-10 size-56 rounded-full bg-white/5" aria-hidden="true" />
        <span class="absolute -right-4 -bottom-24 size-48 rounded-full bg-gold/15" aria-hidden="true" />
      </template>
      <div class="mt-3 flex flex-wrap gap-2">
        <Pill tone="gold" icon="trending-up">{{ journey.state.xp }} XP</Pill>
        <Pill tone="white" icon="award">{{ user.badge }}</Pill>
      </div>
      <div class="mt-6 rounded-[22px] bg-white/8 px-3 py-4 sm:px-5" data-tour="lane">
        <RelayLane :legs="journey.legs" :current="journey.currentLeg" dark />
      </div>
    </PageHero>

    <div class="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
      <section class="rise rise-1 relative overflow-hidden rounded-[28px] bg-gold p-6 sm:p-7" data-tour="next">
        <span class="absolute -right-10 -bottom-10 size-44 rounded-full bg-white/25" aria-hidden="true" />
        <span class="absolute right-10 bottom-10 size-16 rounded-full bg-white/30" aria-hidden="true" />
        <div class="relative flex items-start gap-4">
          <span class="grid size-14 shrink-0 place-items-center rounded-2xl bg-navy text-gold">
            <AppIcon :name="legIcon[journey.currentLeg]" :size="26" :stroke-width="2" />
          </span>
          <div class="min-w-0">
            <p class="text-[13px] font-bold text-honey-ink">Langkah berikutnya</p>
            <h2 class="mt-1 text-[24px] leading-tight font-bold text-ink">{{ journey.nextAction.title }}</h2>
          </div>
        </div>
        <BaseButton :to="journey.nextAction.to" variant="navy" size="lg" class="relative mt-6" icon-right="arrow-right">Lanjutkan</BaseButton>
      </section>

      <section class="grid grid-cols-2 gap-3">
        <div v-for="(t, i) in tiles" :key="t.label" class="rise flex flex-col justify-between rounded-[22px] p-4" :class="[t.cls, `rise-${i + 1}`]">
          <span class="grid size-9 place-items-center rounded-xl text-white" :class="t.chip"><AppIcon :name="t.icon" :size="18" :stroke-width="2" /></span>
          <div class="mt-4">
            <p class="num text-[30px] leading-none font-bold">{{ t.value }}</p>
            <p class="mt-1 text-[13px] font-semibold opacity-80">{{ t.label }}</p>
          </div>
        </div>
      </section>
    </div>

    <section data-tour="tracks">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-[18px] font-bold text-ink">Jalur beasiswa</h2>
        <RouterLink to="/rekomendasi" class="text-[14px] font-semibold text-navy-light hover:text-navy">Kelola</RouterLink>
      </div>
      <div class="grid gap-3 md:grid-cols-2">
        <RouterLink
          v-for="(tr, i) in tracks"
          :key="tr.id"
          :to="`/jalur/${tr.id}`"
          class="rise group overflow-hidden rounded-[24px] border border-line bg-white transition-transform duration-200 hover:-translate-y-0.5"
          :class="`rise-${i + 1}`"
        >
          <div class="flex items-start justify-between gap-3 px-5 py-4" :class="tr.primary ? 'bg-tangerine' : 'bg-sky-soft'">
            <div class="min-w-0">
              <p class="text-[12px] font-bold" :class="tr.primary ? 'text-tangerine-ink' : 'text-sky-ink'">{{ tr.primary ? 'Jalur utama' : 'Jalur antre' }}</p>
              <p class="mt-0.5 truncate text-[19px] font-bold text-ink">{{ tr.name }}</p>
            </div>
            <Pill :tone="tr.primary ? 'navy' : 'white'">{{ tr.label }}</Pill>
          </div>
          <div class="relative border-t-2 border-dashed border-line px-5 py-4">
            <span class="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-background" aria-hidden="true" />
            <span class="absolute -top-2.5 -right-2.5 size-5 rounded-full bg-background" aria-hidden="true" />
            <div class="flex items-center gap-4">
              <Ring :value="tr.submitted ? 100 : tr.progress" :size="52" :color="tr.submitted ? '#2F8F6B' : '#F8B638'">{{ tr.submitted ? 'OK' : `${tr.progress}%` }}</Ring>
              <div class="min-w-0 flex-1">
                <p class="num text-[15px] font-bold text-ink">{{ tr.weeks }} minggu lagi</p>
                <p class="num text-[13px] text-muted">Tutup {{ formatDate(tr.deadline) }}</p>
              </div>
              <span class="grid size-10 place-items-center rounded-xl bg-background text-ink transition-colors group-hover:bg-gold">
                <AppIcon name="arrow-right" :size="18" />
              </span>
            </div>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
