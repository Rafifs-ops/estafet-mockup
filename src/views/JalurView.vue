<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { BERKAS, ESSAY } from '@/data/jalur'
import { DISCLAIMER, formatDate } from '@/data/scholarships'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const route = useRoute()
const journey = useJourneyStore()
const scholarship = useScholarshipStore()

const s = computed(() => scholarship.matches.find((m) => m.id === route.params.id))
const t = computed(() => journey.peek(route.params.id))
const weeks = computed(() => (s.value ? Math.max(0, Math.round(s.value.days / 7)) : 0))

const berkasList = computed(() => BERKAS.filter((b) => b.id !== 'tes' || s.value?.tes))
const berkasReady = computed(() => berkasList.value.filter((b) => journey.berkasStatus(route.params.id, b) === 'siap').length)
const essayDone = computed(() => journey.essayDoneCount(route.params.id))

const steps = computed(() => {
  const id = route.params.id
  const list = [
    {
      key: 'berkas',
      title: 'Checklist berkas',
      note: `${berkasReady.value} dari ${berkasList.value.length} siap · sebagian terisi otomatis`,
      progress: berkasReady.value / berkasList.value.length,
      to: `/jalur/${id}/berkas`,
      icon: 'layers',
    },
    {
      key: 'esai',
      title: 'Esai',
      note: `${essayDone.value} dari ${ESSAY.blocks.length} blok · bahan dari Profil Diri`,
      progress: essayDone.value / ESSAY.blocks.length,
      to: `/jalur/${id}/esai`,
      icon: 'pen',
    },
  ]
  if (s.value?.tes) {
    list.push({
      key: 'tes',
      title: s.value.tes.nama,
      note: t.value.tes ? `Skor tercatat: ${t.value.tes}` : 'Rencana belajar mundur dari tanggal tutup',
      progress: t.value.tes ? 1 : 0,
      to: `/jalur/${id}/tes`,
      icon: 'clock',
    })
  }
  list.push({
    key: 'wawancara',
    title: 'Latihan wawancara',
    note: essayDone.value === ESSAY.blocks.length ? 'Jawaban memakai cerita jagoanmu' : 'Terbuka setelah esai selesai',
    progress: 0,
    to: null,
    icon: 'chat',
    locked: essayDone.value < ESSAY.blocks.length,
  })
  return list
})

const readyToSubmit = computed(() => berkasReady.value === berkasList.value.length)
const confirmSubmit = ref(false)

function submit() {
  journey.markSubmitted(route.params.id)
  journey.addXp(50)
  confirmSubmit.value = false
}

const reportStages = computed(() => s.value?.tahap || [])
function resultOf(tahap) {
  return t.value.results.find((r) => r.tahap === tahap)?.hasil || ''
}
function report(tahap, hasil) {
  journey.reportResult(route.params.id, tahap, hasil)
  journey.addXp(50)
}
const passedFinal = computed(() => resultOf('Pengumuman') === 'lolos')
const failedAny = computed(() => t.value.results.some((r) => r.hasil === 'tidak'))
</script>

<template>
  <div v-if="!s" class="py-16 text-center">
    <p class="text-[15px] text-body">Jalur tidak ditemukan.</p>
    <BaseButton class="mt-4" to="/rekomendasi" variant="outline">Pilih beasiswa</BaseButton>
  </div>

  <div v-else class="space-y-6">
    <!-- TIKET -->
    <section class="card-surface overflow-hidden lg:grid lg:grid-cols-[1fr_1.3fr]">
      <div class="p-6 sm:p-7">
        <p class="text-[13px] font-medium text-gold-deep">Etape 3 · Jalur beasiswa</p>
        <h1 class="font-display mt-2 text-[30px] leading-[1.1] font-medium text-ink">{{ s.name }}</h1>
        <p class="mt-1 text-[14px] text-muted">{{ s.organizer }} · {{ s.level }}</p>
        <div class="mt-5 flex flex-wrap items-center gap-2">
          <span class="inline-flex h-6 items-center rounded-md bg-navy-soft px-2 text-[12px] text-navy">{{ s.label }}</span>
          <span class="num text-[14px] text-ink">Tutup {{ formatDate(s.deadline) }}</span>
          <span class="num text-[14px] text-muted">· {{ weeks }} minggu lagi</span>
        </div>
      </div>
      <div class="relative border-t border-dashed border-line p-6 sm:p-7 lg:border-t-0 lg:border-l">
        <span class="absolute -top-2.5 -left-2.5 hidden size-5 rounded-full bg-background lg:block" aria-hidden="true" />
        <span class="absolute -bottom-2.5 -left-2.5 hidden size-5 rounded-full bg-background lg:block" aria-hidden="true" />
        <p class="text-[13px] text-muted">Tahap seleksi</p>
        <ol class="mt-4 flex items-start">
          <li v-for="(tahap, i) in s.tahap" :key="tahap" class="flex flex-1 items-start last:flex-none">
            <div class="flex w-20 flex-col items-center text-center">
              <span
                class="num grid size-8 place-items-center rounded-full text-[13px] font-medium"
                :class="
                  resultOf(tahap) === 'lolos'
                    ? 'bg-success text-white'
                    : i === 0 && !t.submitted
                      ? 'bg-gold text-ink'
                      : 'border border-line bg-white text-muted'
                "
              >
                <AppIcon v-if="resultOf(tahap) === 'lolos'" name="check" :size="15" :stroke-width="2.2" />
                <template v-else>{{ i + 1 }}</template>
              </span>
              <span class="mt-2 text-[12px] leading-tight text-body">{{ tahap }}</span>
            </div>
            <span v-if="i < s.tahap.length - 1" class="mt-4 h-px flex-1 bg-line" aria-hidden="true" />
          </li>
        </ol>
      </div>
    </section>

    <div v-if="!journey.profilLengkap" class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning-soft p-4">
      <p class="text-[14px] text-ink">Lengkapi Profil Diri dulu. Esai dan berkas prestasi diambil dari sana.</p>
      <BaseButton size="sm" variant="outline" to="/profil-diri">Cek Profil Diri</BaseButton>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
      <!-- LANGKAH -->
      <section class="card-surface divide-y divide-line">
        <component
          :is="step.to && !step.locked ? 'RouterLink' : 'div'"
          v-for="step in steps"
          :key="step.key"
          :to="step.to || undefined"
          class="flex items-center gap-4 p-5 transition-colors"
          :class="step.to && !step.locked ? 'hover:bg-background' : 'opacity-60'"
        >
          <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-alt text-muted">
            <AppIcon :name="step.locked ? 'lock' : step.icon" :size="18" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-medium text-ink">{{ step.title }}</p>
            <p class="mt-0.5 text-[13px] text-muted">{{ step.note }}</p>
          </div>
          <div class="hidden w-28 sm:block">
            <div class="h-1.5 rounded-full bg-surface-alt">
              <div class="h-full rounded-full bg-navy" :style="{ width: `${step.progress * 100}%` }" />
            </div>
          </div>
          <AppIcon v-if="step.to && !step.locked" name="chevron-right" :size="16" class="text-muted" />
        </component>
      </section>

      <!-- SUBMIT DAN LAPOR -->
      <aside class="space-y-4">
        <section class="card-surface p-5">
          <h2 class="text-[16px] font-medium text-ink">Submit</h2>
          <template v-if="!t.submitted">
            <p class="mt-1 text-[14px] leading-relaxed text-body">
              Kirim pendaftaran di situs resmi. ESTAFET tidak mendaftarkan atas namamu.
            </p>
            <div class="mt-4 space-y-2">
              <BaseButton block variant="outline" icon-right="external-link" :href="s.website" target="_blank" rel="noopener">
                Buka situs resmi
              </BaseButton>
              <BaseButton v-if="!confirmSubmit" block :disabled="!readyToSubmit" @click="confirmSubmit = true">Aku sudah submit</BaseButton>
              <div v-else class="rounded-xl bg-background p-3">
                <p class="text-[13px] text-body">Sudah submit di situs resmi? Kami ingatkan jadwal pengumumannya.</p>
                <div class="mt-2 flex gap-2">
                  <BaseButton size="sm" variant="navy" @click="submit">Ya, sudah</BaseButton>
                  <BaseButton size="sm" variant="ghost" @click="confirmSubmit = false">Belum</BaseButton>
                </div>
              </div>
              <p v-if="!readyToSubmit" class="text-[12px] text-muted">Tombol aktif setelah semua berkas siap</p>
            </div>
          </template>
          <template v-else>
            <p class="mt-1 inline-flex items-center gap-1.5 text-[14px] text-success"><AppIcon name="check-circle" :size="16" /> Sudah submit</p>
            <p class="mt-4 text-[13px] text-muted">Lapor hasil tiap tahap</p>
            <ul class="mt-2 space-y-2">
              <li v-for="tahap in reportStages" :key="tahap" class="flex items-center justify-between gap-2">
                <span class="text-[14px] text-ink">{{ tahap }}</span>
                <span v-if="resultOf(tahap)" class="text-[13px]" :class="resultOf(tahap) === 'lolos' ? 'text-success' : 'text-muted'">
                  {{ resultOf(tahap) === 'lolos' ? 'Lolos' : 'Belum lolos' }}
                </span>
                <span v-else class="flex gap-1">
                  <button type="button" class="h-7 rounded-md border border-line px-2 text-[12px] text-ink hover:bg-success-soft" @click="report(tahap, 'lolos')">Lolos</button>
                  <button type="button" class="h-7 rounded-md border border-line px-2 text-[12px] text-muted hover:bg-surface-alt" @click="report(tahap, 'tidak')">Belum</button>
                </span>
              </li>
            </ul>
          </template>
        </section>

        <section v-if="passedFinal" class="rounded-2xl bg-navy p-5 text-white">
          <span class="baton" />
          <h2 class="mt-3 text-[18px] font-medium text-white">Tongkatnya sekarang di tanganmu</h2>
          <p class="mt-1 text-[14px] leading-relaxed text-white/75">Bimbing satu adik penerima KIP Kuliah sampai ia mendaftar.</p>
          <BaseButton class="mt-4" to="/estafet" size="sm" icon-right="arrow-right">Teruskan estafet</BaseButton>
        </section>

        <section v-else-if="failedAny" class="card-surface p-5">
          <h2 class="text-[16px] font-medium text-ink">Belum lolos bukan akhir</h2>
          <p class="mt-1 text-[14px] leading-relaxed text-body">Profil Dirimu tetap tersimpan. Jalur berikutnya tidak mulai dari nol.</p>
          <BaseButton class="mt-3" size="sm" variant="outline" to="/rekomendasi">Pilih jalur berikutnya</BaseButton>
        </section>

        <p class="px-1 text-[12px] leading-relaxed text-muted">{{ DISCLAIMER }}</p>
      </aside>
    </div>
  </div>
</template>
