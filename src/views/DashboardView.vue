<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import RelayLane from '@/components/journey/RelayLane.vue'
import { formatDate } from '@/data/scholarships'
import { user } from '@/data/user'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const journey = useJourneyStore()
const scholarship = useScholarshipStore()

const today = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())

const stats = computed(() => [
  { label: 'Pengalaman lengkap', value: journey.completeExperiences.length, note: `minimal ${journey.limits.MIN_EXPERIENCES}` },
  { label: 'Jagoan', value: journey.jagoan.length, note: '3-6 cerita utama' },
  { label: 'Jalur beasiswa', value: `${scholarship.selectedCount}/${scholarship.maxSelected}`, note: 'dari satu Profil Diri' },
  { label: 'XP', value: journey.state.xp.toLocaleString('id-ID'), note: 'dari langkah yang kamu simpan' },
])

const tracks = computed(() =>
  [...scholarship.selectedMatches]
    .sort((a, b) => a.days - b.days)
    .map((s) => ({
      ...s,
      weeks: Math.max(0, Math.round(s.days / 7)),
      progress: journey.profilLengkap ? journey.trackProgress(s.id) : 0,
      submitted: journey.peek(s.id).submitted,
    })),
)
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-[13px] text-muted">{{ today }}</p>
        <h1 class="font-display mt-1 text-[32px] leading-[1.1] font-medium text-ink">Lintasan {{ user.shortName }}</h1>
      </div>
      <div class="flex gap-2"><BaseButton to="/rekomendasi" variant="outline" size="sm" icon-left="compass">Kelola jalur</BaseButton><BaseButton to="/roadmap" size="sm" icon-left="map">Roadmap belajar</BaseButton></div>
    </header>

    <!-- Lintasan estafet -->
    <section class="card-surface p-5 sm:p-6">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="text-[16px] font-medium text-ink">Empat etape, satu persiapan</h2>
        <p class="text-[13px] text-muted">Tongkat emas menandai posisimu</p>
      </div>
      <div class="mt-5">
        <RelayLane :legs="journey.legs" :current="journey.currentLeg" />
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <!-- Langkah berikutnya -->
      <section class="flex flex-col justify-between rounded-2xl bg-navy p-6 text-white sm:p-7">
        <div>
          <p class="text-[13px] text-white/60">Langkah berikutnya</p>
          <h2 class="font-display mt-2 text-[26px] leading-tight font-medium text-white">{{ journey.nextAction.title }}</h2>
          <p class="mt-2 max-w-md text-[15px] leading-relaxed text-white/75">{{ journey.nextAction.note }}</p>
        </div>
        <div class="mt-6">
          <BaseButton :to="journey.nextAction.to" icon-right="arrow-right">Lanjutkan</BaseButton>
        </div>
      </section>

      <!-- Angka -->
      <section class="grid grid-cols-2 gap-3">
        <div v-for="st in stats" :key="st.label" class="card-surface p-4">
          <p class="text-[13px] text-muted">{{ st.label }}</p>
          <p class="num mt-2 text-[28px] leading-none font-medium text-ink">{{ st.value }}</p>
          <p class="mt-2 text-[12px] text-muted">{{ st.note }}</p>
        </div>
      </section>
    </div>

    <!-- Jalur beasiswa -->
    <section class="card-surface">
      <div class="flex items-center justify-between p-5 pb-3 sm:px-6">
        <h2 class="text-[16px] font-medium text-ink">Jalur beasiswa</h2>
        <p class="text-[13px] text-muted">Urut dari yang paling dekat tutup</p>
      </div>
      <ul class="divide-y divide-line border-t border-line">
        <li v-for="tr in tracks" :key="tr.id">
          <RouterLink :to="`/jalur/${tr.id}`" class="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-background sm:px-6">
            <div class="min-w-0 flex-1">
              <p class="flex items-center gap-2 text-[15px] font-medium text-ink">
                {{ tr.name }}
                <span v-if="tr.id === scholarship.primary?.id" class="text-[12px] font-normal text-gold-deep">Utama</span>
              </p>
              <p class="num mt-0.5 text-[13px] text-muted">{{ tr.level }} · tutup {{ formatDate(tr.deadline) }} · {{ tr.weeks }} minggu lagi</p>
            </div>
            <span class="hidden h-6 items-center rounded-md bg-navy-soft px-2 text-[12px] text-navy sm:inline-flex">{{ tr.label }}</span>
            <div class="w-28">
              <p class="num text-right text-[12px] text-muted">{{ tr.submitted ? 'Sudah submit' : `${tr.progress}% berkas` }}</p>
              <div class="mt-1 h-1.5 rounded-full bg-surface-alt">
                <div class="h-full rounded-full" :class="tr.submitted ? 'bg-success' : 'bg-navy'" :style="{ width: `${tr.submitted ? 100 : tr.progress}%` }" />
              </div>
            </div>
            <AppIcon name="chevron-right" :size="16" class="text-muted" />
          </RouterLink>
        </li>
        <li v-if="!tracks.length" class="px-6 py-6 text-[14px] text-muted">
          Belum ada jalur. <RouterLink to="/rekomendasi" class="text-navy underline">Pilih beasiswa yang cocok</RouterLink>
        </li>
      </ul>
      <p class="border-t border-line px-5 py-3 text-[13px] text-muted sm:px-6">
        Jalur terbuka setelah Profil Diri lengkap. Kenali diri sekali, dipakai untuk semua jalur.
      </p>
    </section>
  </div>
</template>
