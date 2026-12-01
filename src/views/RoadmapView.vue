<script setup>
import { computed, ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import WindingPath from '@/components/roadmap/WindingPath.vue'
import { STEPS } from '@/data/kenaliDiri'
import { ESSAY } from '@/data/jalur'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const journey = useJourneyStore()
const scholarship = useScholarshipStore()
const primary = computed(() => scholarship.primary)
const others = computed(() => Math.max(0, scholarship.selectedCount - 1))

/** Ubah daftar langkah menjadi status done / active / locked berurutan. */
function chain(list) {
  let activeSet = false
  return list.map((m) => {
    if (m.done) return { ...m, status: 'done' }
    if (!activeSet) {
      activeSet = true
      return { ...m, status: 'active' }
    }
    return { ...m, status: 'locked' }
  })
}

const firstOpen = (key) => STEPS.find((s) => s.key === key).questions.find((q) => !journey.answerOf(q.key))
const stepTo = (key, fallback) => {
  const q = firstOpen(key)
  return q ? `/kenali-diri/tanya/${q.key}` : fallback
}

const kenaliModules = computed(() =>
  chain([
    {
      id: 'pengalaman',
      title: 'Jejak pengalaman',
      meta: `${journey.completeExperiences.length}/${journey.limits.MIN_EXPERIENCES} pengalaman`,
      minutes: '5 menit per cerita',
      done: journey.canPickJagoan,
      to: journey.canPickJagoan ? '/kenali-diri' : '/kenali-diri/pengalaman/baru',
    },
    {
      id: 'jagoan',
      title: 'Pilih jagoanmu',
      meta: `${journey.jagoan.length} dari 3-6`,
      minutes: '5 menit',
      done: journey.l1Done,
      to: '/kenali-diri/jagoan',
    },
    {
      id: 'peta',
      title: 'Peta diri: Ikigai dan SWOT',
      meta: `${journey.stepProgress('l2').done}/${journey.stepProgress('l2').total} jawaban`,
      minutes: '20 menit',
      done: journey.l2Done,
      to: journey.l2Done ? '/kenali-diri/peta-diri' : stepTo('l2', '/kenali-diri/peta-diri'),
    },
    {
      id: 'arah',
      title: 'Temukan arahmu',
      meta: `${journey.stepProgress('l3a').done}/${journey.stepProgress('l3a').total} jawaban`,
      minutes: '15 menit',
      done: journey.l3aDone,
      to: stepTo('l3a', '/profil-diri'),
    },
    {
      id: 'kontribusi',
      title: 'Rencana kontribusi (SMART)',
      meta: `${journey.needs3B ? 'disarankan untuk pilihanmu' : 'opsional'}`,
      minutes: '20 menit',
      done: journey.l3bDone || !journey.needs3B,
      to: stepTo('l3b', '/profil-diri'),
    },
  ]),
)

const jalurId = computed(() => primary.value?.id)
const t = computed(() => (jalurId.value ? journey.peek(jalurId.value) : null))
const aiModules = computed(() => {
  const id = jalurId.value
  return chain([
    { id: 'profil', title: 'Profil diri', meta: 'Satu profil untuk semua jalur', minutes: '5 menit', done: journey.profilLengkap, to: '/profil-diri' },
    { id: 'esai', title: 'Esai per blok, dirapikan AI', meta: `${id ? journey.essayDoneCount(id) : 0}/${ESSAY.blocks.length} blok`, minutes: '60 menit', done: id ? journey.essayDoneCount(id) === ESSAY.blocks.length : false, to: `/jalur/${id}/esai` },
  ])
})
const jalurModules = computed(() => {
  const id = jalurId.value
  const list = [
    { id: 'berkas', title: 'Checklist berkas', meta: 'Sekali unggah, dipakai ulang', minutes: '15 menit', done: id ? journey.trackProgress(id) === 100 : false, to: `/jalur/${id}/berkas` },
  ]
  if (primary.value?.tes) list.push({ id: 'tes', title: primary.value.tes.nama, meta: 'Rencana belajar mundur', minutes: '9 minggu', done: Boolean(t.value?.tes), to: `/jalur/${id}/tes` })
  list.push({ id: 'submit', title: 'Daftar di laman resmi', meta: 'Lalu lapor hasilnya', minutes: '10 menit', done: Boolean(t.value?.submitted), to: `/jalur/${id}` })
  return chain(list)
})

const estafetModules = computed(() =>
  chain([
    { id: 'lapor', title: 'Lapor hasil seleksi', meta: 'Lolos atau belum, tetap lapor', minutes: '2 menit', done: journey.anyPassed, to: jalurId.value ? `/jalur/${jalurId.value}` : '/dashboard' },
    { id: 'kakak', title: 'Jadi kakak estafet', meta: 'Bimbing satu adik KIP Kuliah', minutes: '1 siklus', done: journey.state.estafet.optIn, to: '/estafet' },
  ]),
)

const phases = computed(() => {
  const list = [
    { n: 1, title: 'Isi profil sekali', subtitle: 'AI mencarikan beasiswa yang cocok', modules: chain([{ id: 'p', title: 'Profiling', done: true, to: '/profiling/1' }, { id: 'r', title: 'Rekomendasi 3-5 beasiswa', done: scholarship.selectedCount > 0, to: '/rekomendasi' }]) },
    { n: 2, title: 'Ikuti peta persiapan', subtitle: 'Kenali dirimu, langkah demi langkah', modules: kenaliModules.value },
    { n: 3, title: 'Belajar bareng AI', subtitle: 'AI merapikan, kamu yang menulis', modules: aiModules.value },
    { n: 4, title: 'Pakai ulang, daftar lagi', subtitle: primary.value ? `Mulai dari ${primary.value.name}` : 'Berkas sampai submit', modules: jalurModules.value },
    { n: 5, title: 'Lolos, teruskan tongkatnya', subtitle: 'Satu yang lolos membuka jalan', modules: estafetModules.value },
  ]
  return list.map((p) => ({ ...p, doneCount: p.modules.filter((m) => m.status === 'done').length, complete: p.modules.every((m) => m.status === 'done') }))
})

const activeIndex = computed(() => {
  const i = phases.value.findIndex((p) => !p.complete)
  return i === -1 ? phases.value.length - 1 : i
})
const donePhases = computed(() => phases.value.slice(0, activeIndex.value))
const activePhase = computed(() => phases.value[activeIndex.value])
const nextPhase = computed(() => phases.value[activeIndex.value + 1])
const clouded = computed(() => phases.value.slice(activeIndex.value + 2))
const showClouded = ref(false)
const openDone = ref(null)

const progress = computed(() => {
  const all = phases.value.flatMap((p) => p.modules)
  return Math.round((all.filter((m) => m.status === 'done').length / all.length) * 100)
})
</script>

<template>
  <div class="mx-auto max-w-[880px] space-y-5">
    <!-- Header -->
    <header>
      <span class="inline-flex h-7 items-center gap-1.5 rounded-lg bg-gold-light px-2.5 text-[12px] font-semibold text-navy">
        <AppIcon name="map" :size="13" /> Ruang belajar
      </span>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-[26px] leading-tight font-bold text-ink">Roadmap belajar</h1>
          <p class="mt-1.5 text-[15px] text-body">Fokus ke fase yang sedang kamu kerjakan. Fase berikutnya terbuka setelah fase ini selesai.</p>
        </div>
        <RouterLink to="/dashboard" class="inline-flex h-11 items-center gap-2 rounded-2xl border border-line bg-white px-4 text-[14px] font-semibold text-ink shadow-[0_3px_0_0_#e2e8f0] transition-colors hover:bg-background">
          <AppIcon name="home" :size="16" /> Ke dashboard
        </RouterLink>
      </div>
    </header>

    <!-- Jalur aktif -->
    <section class="flex items-center gap-4 rounded-3xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(23,43,70,0.05)]">
      <span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-navy-soft text-navy"><AppIcon name="graduation-cap" :size="22" /></span>
      <div class="min-w-0 flex-1">
        <p class="text-[12px] font-semibold text-navy-light">Jalur aktif</p>
        <p class="truncate text-[17px] font-bold text-ink">{{ primary?.name || 'Belum ada jalur' }}</p>
        <p class="mt-0.5 text-[13px] text-muted">
          <template v-if="others">+{{ others }} beasiswa lain di antreanmu. </template>Jalur berikutnya tidak mengulang Kenali diri.
        </p>
      </div>
      <span class="num hidden h-7 shrink-0 items-center gap-1.5 rounded-lg bg-gold-light px-2.5 text-[13px] font-semibold text-gold-deep sm:inline-flex">
        <AppIcon name="target" :size="14" /> {{ progress }}% selesai
      </span>
    </section>

    <p v-if="primary?.contoh" class="rounded-2xl border border-gold/40 bg-gold-light/60 px-4 py-3 text-[13px] font-medium text-gold-deep">
      Tanggal dan syarat {{ primary.name }} di prototype ini contoh. Selalu cek pedoman di situs resmi.
    </p>

    <!-- Fase selesai -->
    <section v-if="donePhases.length" class="space-y-2.5">
      <p class="pt-2 text-[13px] font-bold text-muted">Fase selesai</p>
      <div v-for="p in donePhases" :key="p.n" class="rounded-2xl border border-success/25 bg-white">
        <button type="button" class="flex w-full items-center gap-3.5 px-4 py-3.5 text-left" :aria-expanded="openDone === p.n" @click="openDone = openDone === p.n ? null : p.n">
          <span class="grid size-8 shrink-0 place-items-center rounded-full bg-gold text-ink shadow-[0_2px_0_0_#9a6a08]"><AppIcon name="check" :size="16" :stroke-width="2.6" /></span>
          <span class="min-w-0 flex-1">
            <span class="block text-[15px] font-bold text-ink">Fase {{ p.n }} · {{ p.title }}</span>
            <span class="block text-[13px] text-muted">{{ p.modules.length }} langkah selesai</span>
          </span>
          <AppIcon name="chevron-down" :size="18" class="text-muted transition-transform" :class="openDone === p.n && 'rotate-180'" />
        </button>
        <ul v-if="openDone === p.n" class="border-t border-line px-4 py-2">
          <li v-for="m in p.modules" :key="m.id">
            <RouterLink :to="m.to" class="flex h-10 items-center justify-between text-[14px] text-ink hover:text-navy-light">
              {{ m.title }} <AppIcon name="chevron-right" :size="15" class="text-muted" />
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- Fase aktif -->
    <section class="overflow-hidden rounded-3xl border border-navy/15 bg-white shadow-[0_24px_60px_-28px_rgba(23,43,70,0.35)]" data-tour="active-phase">
      <div class="flex flex-wrap items-end justify-between gap-3 bg-gradient-to-r from-navy-soft to-gold-light px-5 py-5 sm:px-6">
        <div>
          <span class="inline-flex h-6 items-center gap-1 rounded-md bg-white/80 px-2 text-[12px] font-semibold text-navy"><AppIcon name="play" :size="11" /> Fase aktif</span>
          <h2 class="mt-2 text-[19px] font-bold text-ink">Fase {{ activePhase.n }} · {{ activePhase.title }}</h2>
          <p class="text-[14px] text-body">{{ activePhase.subtitle }}</p>
        </div>
        <p class="num text-[14px] font-bold text-ink">{{ activePhase.doneCount }} dari {{ activePhase.modules.length }} langkah selesai</p>
      </div>

      <div class="px-4 py-8 sm:px-6">
        <WindingPath :items="activePhase.modules">
          <template #card="{ item, index }">
            <div
              class="rounded-3xl p-4 sm:p-5"
              :class="
                item.status === 'active'
                  ? 'border border-gold/60 bg-white shadow-[0_0_0_3px_rgba(248,182,56,0.18),0_8px_24px_rgba(23,43,70,0.06)]'
                  : item.status === 'done'
                    ? 'border border-line bg-white'
                    : 'border border-dashed border-line bg-background'
              "
            >
              <p class="text-[16px] leading-snug font-bold" :class="item.status === 'locked' ? 'text-muted' : 'text-ink'">{{ item.title }}</p>
              <p class="mt-1.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted">
                <span class="font-semibold text-body">Langkah {{ index + 1 }}</span>
                <span class="inline-flex items-center gap-1"><AppIcon name="clock" :size="12" /> {{ item.minutes }}</span>
              </p>
              <p class="mt-1 text-[13px] text-muted">{{ item.status === 'locked' ? 'Selesaikan langkah sebelumnya' : item.meta }}</p>
              <div class="mt-3">
                <RouterLink
                  v-if="item.status === 'active'"
                  :to="item.to"
                  class="inline-flex h-10 items-center gap-2 rounded-2xl bg-gold px-4 text-[14px] font-bold text-ink shadow-[0_4px_0_0_#9a6a08] transition-transform active:translate-y-[2px] active:shadow-[0_2px_0_0_#9a6a08]"
                >
                  Lanjutkan <AppIcon name="arrow-right" :size="16" />
                </RouterLink>
                <RouterLink
                  v-else-if="item.status === 'done'"
                  :to="item.to"
                  class="inline-flex h-10 items-center gap-2 rounded-2xl bg-navy-soft px-4 text-[14px] font-bold text-navy shadow-[0_4px_0_0_#cbd5e1]"
                >
                  <AppIcon name="check" :size="15" :stroke-width="2.4" /> Lihat lagi
                </RouterLink>
                <span v-else class="inline-flex h-10 items-center gap-2 rounded-2xl bg-surface-alt px-4 text-[14px] font-bold text-muted shadow-[0_4px_0_0_#e2e8f0]">
                  <AppIcon name="lock" :size="15" /> Terkunci
                </span>
              </div>
            </div>
          </template>
        </WindingPath>
      </div>
    </section>

    <!-- Fase berikutnya -->
    <section v-if="nextPhase" class="flex items-center gap-4 rounded-3xl border border-dashed border-line bg-white/70 p-5">
      <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-navy-soft text-navy"><AppIcon name="lock" :size="18" /></span>
      <div class="min-w-0">
        <p class="text-[12px] font-semibold text-muted">Fase berikutnya</p>
        <p class="text-[16px] font-bold text-ink">Fase {{ nextPhase.n }} · {{ nextPhase.title }}</p>
        <p class="text-[13px] text-body">{{ nextPhase.modules.map((m) => m.title).join(', ') }}</p>
        <p class="mt-0.5 text-[12px] text-muted">Terbuka setelah Fase {{ activePhase.n }} · {{ activePhase.title }} selesai</p>
      </div>
    </section>

    <!-- Tertutup awan -->
    <section v-if="clouded.length" data-tour="clouds" class="relative overflow-hidden rounded-3xl border border-navy/10 bg-gradient-to-b from-navy-soft to-white px-5 py-10 text-center">
      <span class="absolute top-6 -left-6 h-14 w-32 rounded-full bg-white/90" aria-hidden="true" />
      <span class="absolute top-2 left-10 h-12 w-16 rounded-full bg-white/90" aria-hidden="true" />
      <span class="absolute top-16 -right-8 h-16 w-36 rounded-full bg-white/90" aria-hidden="true" />
      <span class="absolute right-16 bottom-4 h-10 w-24 rounded-full bg-white/80" aria-hidden="true" />
      <div class="relative">
        <span class="mx-auto grid size-11 place-items-center rounded-2xl bg-white text-navy shadow-[0_3px_0_0_#e2e8f0]"><AppIcon name="lock" :size="18" /></span>
        <p class="mt-4 text-[17px] font-bold text-ink">{{ clouded.length }} fase lagi masih tertutup awan</p>
        <p class="mx-auto mt-1.5 max-w-sm text-[14px] text-body">Fokus selesaikan fase aktifmu dulu. Fase-fase ini terbuka satu per satu.</p>
        <button
          type="button"
          class="mt-5 inline-flex h-10 items-center gap-1.5 rounded-2xl border border-line bg-white px-4 text-[14px] font-semibold text-ink shadow-[0_3px_0_0_#e2e8f0]"
          :aria-expanded="showClouded"
          @click="showClouded = !showClouded"
        >
          {{ showClouded ? 'Tutup' : 'Lihat lebih lanjut' }} <AppIcon name="chevron-down" :size="15" :class="showClouded && 'rotate-180'" />
        </button>
        <ul v-if="showClouded" class="mx-auto mt-4 max-w-sm space-y-2 text-left">
          <li v-for="p in clouded" :key="p.n" class="rounded-2xl bg-white/90 px-4 py-3">
            <p class="text-[14px] font-bold text-ink">Fase {{ p.n }} · {{ p.title }}</p>
            <p class="text-[13px] text-muted">{{ p.modules.map((m) => m.title).join(', ') }}</p>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>
