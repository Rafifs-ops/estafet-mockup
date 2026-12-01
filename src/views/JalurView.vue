<script setup>
import WavyLine from '@/components/kit/WavyLine.vue'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import Pill from '@/components/kit/Pill.vue'
import Ring from '@/components/kit/Ring.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import Confetti from '@/components/kit/Confetti.vue'
import { BERKAS, ESSAY } from '@/data/jalur'
import { DISCLAIMER, formatDate } from '@/data/scholarships'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const route = useRoute()
const journey = useJourneyStore()
const scholarship = useScholarshipStore()
const id = computed(() => route.params.id)
const s = computed(() => scholarship.matches.find((m) => m.id === id.value))
const t = computed(() => journey.peek(id.value))
const weeks = computed(() => (s.value ? Math.max(0, Math.round(s.value.days / 7)) : 0))

const berkasList = computed(() => BERKAS.filter((b) => b.id !== 'tes' || s.value?.tes))
const berkasReady = computed(() => berkasList.value.filter((b) => journey.berkasStatus(id.value, b) === 'siap').length)
const essayDone = computed(() => journey.essayDoneCount(id.value))
const essayFull = computed(() => essayDone.value === ESSAY.blocks.length)

const steps = computed(() => {
  const list = [
    { key: 'berkas', title: 'Checklist berkas', note: 'Sebagian terisi otomatis', value: (berkasReady.value / berkasList.value.length) * 100, label: `${berkasReady.value}/${berkasList.value.length}`, color: '#F2994A', to: `/jalur/${id.value}/berkas` },
    { key: 'esai', title: 'Esai', note: 'Bahan dari Profil Diri', value: (essayDone.value / ESSAY.blocks.length) * 100, label: `${essayDone.value}/${ESSAY.blocks.length}`, color: '#2F7FA8', to: `/jalur/${id.value}/esai` },
  ]
  if (s.value?.tes) list.push({ key: 'tes', title: s.value.tes.nama, note: 'Jadwal mundur dari tenggat', value: t.value.tes ? 100 : 15, label: t.value.tes ? 'OK' : '', color: '#2F8F6B', to: `/jalur/${id.value}/tes`, icon: 'clock' })
  list.push({ key: 'wawancara', title: 'Latihan wawancara', note: essayFull.value ? 'Pakai cerita jagoanmu' : 'Terbuka setelah esai', value: 0, label: '', color: '#D9A21B', to: null, icon: 'lock' })
  return list
})

const readyToSubmit = computed(() => berkasReady.value === berkasList.value.length)
const confirm = ref(false)
function submit() {
  journey.markSubmitted(id.value)
  journey.addXp(50)
  confirm.value = false
}
const resultOf = (tahap) => t.value.results.find((r) => r.tahap === tahap)?.hasil || ''
function report(tahap, hasil) {
  journey.reportResult(id.value, tahap, hasil)
  journey.addXp(50)
}
const passed = computed(() => resultOf('Pengumuman') === 'lolos')
const failed = computed(() => t.value.results.some((r) => r.hasil === 'tidak'))
const stageIndex = computed(() => {
  if (!t.value.submitted) return 0
  const i = (s.value?.tahap || []).findIndex((x) => resultOf(x) !== 'lolos')
  return i === -1 ? s.value.tahap.length : i
})
</script>

<template>
  <div v-if="!s" class="py-16 text-center"><BaseButton to="/rekomendasi" variant="outline">Pilih beasiswa</BaseButton></div>

  <div v-else class="mx-auto max-w-[920px] space-y-5">
    <section v-tilt="2" class="rise overflow-hidden rounded-[32px] bg-white" data-tour="ticket">
      <div class="relative overflow-hidden bg-tangerine px-6 pt-5 pb-6 sm:px-7">
        <span class="absolute -right-10 -bottom-16 size-48 rounded-full bg-white/15" aria-hidden="true" />
        <div class="relative flex items-center justify-between gap-3">
          <RouterLink to="/dashboard" class="grid size-10 place-items-center rounded-xl bg-white/80 text-ink hover:bg-white" aria-label="Kembali"><AppIcon name="chevron-left" :size="20" :stroke-width="2.2" /></RouterLink>
          <Pill tone="navy">{{ s.label }}</Pill>
        </div>
        <p class="relative mt-4 text-[13px] font-bold text-tangerine-ink">Langkah 4 · Pakai ulang, daftar lagi</p>
        <h1 class="relative mt-1 text-[30px] leading-tight font-bold text-ink">{{ s.name }}</h1>
        <p class="num relative mt-1 text-[14px] font-semibold text-tangerine-ink">{{ s.level }} · tutup {{ formatDate(s.deadline) }} · {{ weeks }} minggu lagi</p>
      </div>
      <div class="relative border-t-2 border-dashed border-line px-6 py-5 sm:px-7">
        <span class="absolute -top-3 -left-3 size-6 rounded-full bg-background" aria-hidden="true" />
        <span class="absolute -top-3 -right-3 size-6 rounded-full bg-background" aria-hidden="true" />
        <ol class="flex items-start">
          <li v-for="(tahap, i) in s.tahap" :key="tahap" class="flex flex-1 items-start last:flex-none">
            <div class="flex w-20 flex-col items-center text-center">
              <span
                class="grid size-9 place-items-center rounded-full text-[13px] font-bold transition-colors"
                :class="resultOf(tahap) === 'lolos' ? 'bg-leaf text-white' : i === stageIndex ? 'bg-tangerine text-white ring-4 ring-tangerine/25' : 'border-2 border-line bg-white text-muted'"
              >
                <AppIcon v-if="resultOf(tahap) === 'lolos'" name="check" :size="16" :stroke-width="3" />
                <template v-else>{{ i + 1 }}</template>
              </span>
              <span class="mt-2 text-[12px] leading-tight font-semibold text-body">{{ tahap }}</span>
            </div>
            <div v-if="i < s.tahap.length - 1" class="mt-[12px] min-w-0 flex-1"><WavyLine :progress="resultOf(tahap) === 'lolos' ? 100 : 0" color="#2F8F6B" :waves="2" :amp="5" /></div>
          </li>
        </ol>
      </div>
    </section>

    <div v-if="!journey.profilLengkap" class="flex items-center gap-3 rounded-[22px] bg-honey-soft p-4">
      <AppIcon name="info" :size="18" class="text-honey" />
      <p class="flex-1 text-[14px] font-semibold text-honey-ink">Esai dan berkas prestasi diambil dari Profil Diri</p>
      <BaseButton size="xs" variant="outline" to="/profil-diri">Cek</BaseButton>
    </div>

    <div class="grid gap-5 lg:grid-cols-[1fr_330px]">
      <section class="space-y-2.5" data-tour="steps">
        <p class="text-[13px] font-bold text-muted">Langkahmu untuk beasiswa ini</p>
        <component
          :is="st.to ? 'RouterLink' : 'div'"
          v-for="(st, i) in steps"
          :key="st.key"
          :to="st.to || undefined"
          class="rise group flex items-center gap-4 rounded-[24px] border border-line bg-white p-4 transition-transform duration-200"
          :class="[st.to ? 'hover:-translate-y-0.5' : 'opacity-60', `rise-${i + 1}`]"
        >
          <Ring :value="st.value" :size="54" :color="st.color">
            <AppIcon v-if="st.icon && !st.label" :name="st.icon" :size="18" class="text-muted" />
            <template v-else>{{ st.label }}</template>
          </Ring>
          <div class="min-w-0 flex-1">
            <p class="text-[16px] font-bold text-ink">{{ st.title }}</p>
            <p class="text-[13px] text-muted">{{ st.note }}</p>
          </div>
          <span v-if="st.to" class="grid size-10 place-items-center rounded-xl bg-background text-ink transition-colors group-hover:bg-gold"><AppIcon name="arrow-right" :size="18" /></span>
        </component>
      </section>

      <aside class="space-y-4" data-tour="submit">
        <section class="relative overflow-hidden rounded-[28px] bg-navy p-5 text-white">
          <Confetti v-if="passed" />
          <template v-if="!t.submitted">
            <span class="grid size-11 place-items-center rounded-2xl bg-gold text-ink"><AppIcon name="send" :size="20" :stroke-width="2.2" /></span>
            <p class="mt-3 text-[18px] font-bold">Submit di situs resmi</p>
            <p class="mt-1 text-[13px] text-white/65">Kamu yang mendaftar. Kami ingatkan jadwalnya.</p>
            <div class="mt-4 space-y-2">
              <BaseButton block variant="outline" icon-right="external-link" :href="s.website" target="_blank" rel="noopener">Situs resmi</BaseButton>
              <BaseButton v-if="!confirm" block :disabled="!readyToSubmit" @click="confirm = true">Aku sudah submit</BaseButton>
              <div v-else class="flex gap-2">
                <BaseButton block @click="submit">Ya, sudah</BaseButton>
                <BaseButton variant="outline" @click="confirm = false">Belum</BaseButton>
              </div>
              <p v-if="!readyToSubmit" class="text-center text-[12px] text-white/55">Aktif setelah semua berkas siap</p>
            </div>
          </template>
          <template v-else>
            <p class="relative text-[18px] font-bold">{{ passed ? 'Selamat, kamu lolos' : 'Lapor hasil tiap tahap' }}</p>
            <ul class="relative mt-3 space-y-2">
              <li v-for="tahap in s.tahap" :key="tahap" class="flex items-center justify-between gap-2 rounded-2xl bg-white/8 px-3 py-2.5">
                <span class="text-[14px] font-semibold">{{ tahap }}</span>
                <Pill v-if="resultOf(tahap)" :tone="resultOf(tahap) === 'lolos' ? 'leaf' : 'white'">{{ resultOf(tahap) === 'lolos' ? 'Lolos' : 'Belum' }}</Pill>
                <span v-else class="flex gap-1">
                  <button type="button" class="h-8 rounded-lg bg-leaf px-2.5 text-[12px] font-bold text-white" @click="report(tahap, 'lolos')">Lolos</button>
                  <button type="button" class="h-8 rounded-lg bg-white/15 px-2.5 text-[12px] font-bold" @click="report(tahap, 'tidak')">Belum</button>
                </span>
              </li>
            </ul>
            <BaseButton v-if="passed" class="relative mt-4" block to="/estafet" icon-right="arrow-right">Teruskan estafet</BaseButton>
            <BaseButton v-else-if="failed" class="mt-4" block variant="outline" to="/rekomendasi">Jalur berikutnya</BaseButton>
          </template>
        </section>
        <p class="px-1 text-[12px] leading-relaxed text-muted">{{ DISCLAIMER }}</p>
      </aside>
    </div>

    <CtaBar v-if="!t.submitted">
      <BaseButton size="lg" block icon-right="arrow-right" :to="berkasReady < berkasList.length ? `/jalur/${id}/berkas` : `/jalur/${id}/esai`">
        {{ berkasReady < berkasList.length ? 'Lanjutkan checklist' : 'Tulis esai' }}
      </BaseButton>
    </CtaBar>
  </div>
</template>
