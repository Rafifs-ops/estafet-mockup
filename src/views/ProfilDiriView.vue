<script setup>
import WavyLine from '@/components/kit/WavyLine.vue'
import { computed, ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import Pill from '@/components/kit/Pill.vue'
import { CATEGORIES } from '@/data/kenaliDiri'
import { user } from '@/data/user'
import { useJourneyStore } from '@/stores/journey'
import { useProfileStore } from '@/stores/profile'
import { useScholarshipStore } from '@/stores/scholarship'

const journey = useJourneyStore()
const profile = useProfileStore()
const scholarship = useScholarshipStore()
const a = (k) => journey.answerOf(k)
const catLabel = (k) => CATEGORIES.find((c) => c.key === k)?.label || ''

const forId = ref('')
const views = computed(() => [{ id: '', name: 'Umum' }, ...scholarship.selectedMatches.map((s) => ({ id: s.id, name: s.name }))])
const forScholarship = computed(() => scholarship.selectedMatches.find((s) => s.id === forId.value))
const showKontribusi = computed(() => a('kontribusi.solusi') && (!forScholarship.value || forScholarship.value.butuhKontribusi))

const missing = computed(() => {
  const list = []
  if (!journey.l1Done) list.push('Pengalaman dan jagoan')
  if (!journey.l2Done) list.push('Peta diri')
  if (!journey.l3aDone) list.push('Arah')
  if (journey.needs3B && !journey.l3bDone) list.push('Rencana kontribusi')
  return list
})

const thread = computed(() => {
  const text = a('benang_merah')
  const pick = (label, next) => text.match(new RegExp(`${label}:\\s*(.*?)(?=${next ? `${next}:` : '$'})`, 'is'))?.[1]?.trim() || ''
  return [
    { label: 'Akar', text: pick('Akar', 'Sekarang') },
    { label: 'Sekarang', text: pick('Sekarang', 'Arah') },
    { label: 'Arah', text: pick('Arah', '') },
  ]
})
const smart = computed(() => {
  const text = a('kontribusi.smart')
  return ['S', 'M', 'A', 'R', 'T'].map((k, i, arr) => {
    const next = arr[i + 1]
    return { k, text: text.match(new RegExp(`${k}:\\s*(.*?)(?=${next ? `\\s${next}:` : '$'})`, 's'))?.[1]?.trim() || '' }
  })
})
function printPage() {
  window.print()
}
const smartTone = ['bg-coral', 'bg-tangerine', 'bg-sky', 'bg-leaf', 'bg-honey']
</script>

<template>
  <div class="mx-auto max-w-[920px] space-y-5">
    <!-- Kartu identitas -->
    <section class="rise relative overflow-hidden rounded-[32px] bg-white p-6 sm:p-8" data-tour="hero">
      <p class="relative mb-4 text-[13px] font-bold text-gold-deep">Satu profil, dipakai ulang untuk semua beasiswa</p>
      <span class="absolute -top-20 -right-16 size-64 rounded-full bg-gold-light" aria-hidden="true" />
      <span class="absolute top-16 -right-6 size-24 rounded-full bg-sky-soft" aria-hidden="true" />
      <div class="relative flex flex-wrap items-start gap-5">
        <span class="grid size-20 shrink-0 place-items-center rounded-full bg-gold text-[26px] font-bold text-ink shadow-[0_5px_0_0_#c98a12]">{{ user.initials }}</span>
        <div class="min-w-0 flex-1">
          <h1 class="text-[28px] leading-tight font-bold text-ink">{{ user.name }}</h1>
          <p class="text-[14px] text-muted">{{ user.campus }}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <Pill tone="navysoft" icon="award">{{ user.badge }}</Pill>
            <Pill tone="cream">IPK {{ profile.form.gpa }}</Pill>
            <Pill tone="cream">Target {{ profile.form.target }}</Pill>
          </div>
        </div>
        <BaseButton variant="outline" size="sm" icon-left="arrow-up" class="print:hidden" @click="printPage">Ekspor</BaseButton>
      </div>
      <p v-if="a('arah.kalimat')" class="relative mt-6 text-[20px] leading-snug font-bold text-ink">"{{ a('arah.kalimat') }}"</p>

      <!-- Garis benang merah -->
      <div class="relative mt-6" data-tour="thread">
        <div class="absolute top-[6px] right-[16%] left-[16%]"><WavyLine :progress="100" color="#1E3658" :waves="2" :amp="5" /></div>
        <div class="relative grid grid-cols-3 gap-3">
          <div v-for="(t, i) in thread" :key="t.label" class="text-center">
            <span class="mx-auto block size-7 rounded-full border-[5px]" :class="i === 2 ? 'border-gold bg-white' : 'border-navy bg-white'" />
            <p class="mt-2 text-[13px] font-bold text-navy">{{ t.label }}</p>
            <p data-keep class="mt-1 line-clamp-3 text-[12px] leading-snug text-muted">{{ t.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <div v-if="missing.length" class="flex flex-wrap items-center gap-2 rounded-[22px] bg-tangerine-soft p-4 print:hidden">
      <AppIcon name="alert-triangle" :size="18" class="text-tangerine" />
      <span class="text-[14px] font-bold text-tangerine-ink">Belum lengkap:</span>
      <Pill v-for="m in missing" :key="m" tone="white">{{ m }}</Pill>
      <BaseButton to="/kenali-diri" size="xs" variant="outline" class="ml-auto">Lengkapi</BaseButton>
    </div>

    <!-- Tampilkan untuk -->
    <section class="print:hidden">
      <p class="mb-2 text-[13px] font-bold text-muted">Tampilkan untuk</p>
      <div class="flex gap-1 overflow-x-auto rounded-[20px] bg-surface-alt p-1.5">
        <button
          v-for="v in views"
          :key="v.id"
          type="button"
          class="h-11 shrink-0 rounded-2xl px-4 text-[14px] font-bold transition-colors"
          :class="forId === v.id ? 'bg-navy text-white' : 'text-body hover:text-ink'"
          @click="forId = v.id"
        >
          {{ v.name }}
        </button>
      </div>
    </section>

    <!-- Jagoan -->
    <section>
      <div class="mb-2 flex items-baseline justify-between">
        <h2 class="text-[18px] font-bold text-ink">Jagoan</h2>
        <p class="text-[13px] text-muted">Urutan bisa diatur per beasiswa</p>
      </div>
      <ol class="space-y-2.5">
        <li v-for="(exp, i) in journey.jagoan" :key="exp.id" class="rise flex items-center gap-3 rounded-[22px] border border-line bg-white p-4" :class="`rise-${(i % 4) + 1}`">
          <AppIcon name="menu" :size="18" class="shrink-0 cursor-grab text-sand" />
          <span class="num grid size-9 shrink-0 place-items-center rounded-xl bg-gold-light text-[14px] font-bold text-gold-deep">{{ i + 1 }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-[15px] font-bold text-ink">{{ exp.nama }}</p>
            <p class="truncate text-[12px] text-muted">{{ catLabel(exp.kategori) }} · {{ exp.tingkat }} · {{ exp.tahun }}</p>
          </div>
          <StarlStrip :exp="exp" size="sm" />
        </li>
      </ol>
    </section>

    <!-- Kontribusi -->
    <section v-if="showKontribusi" class="rise rounded-[28px] bg-leaf-soft p-6">
      <p class="text-[13px] font-bold text-leaf-ink">Rencana kontribusi</p>
      <p class="mt-1 text-[18px] leading-snug font-bold text-ink">{{ a('kontribusi.solusi') }}</p>
      <div class="mt-4 grid gap-2 sm:grid-cols-5">
        <div v-for="(s, i) in smart" :key="s.k" class="rounded-2xl bg-white p-3">
          <span class="grid size-8 place-items-center rounded-lg text-[15px] font-bold text-white" :class="smartTone[i]">{{ s.k }}</span>
          <p class="mt-2 text-[12px] leading-snug text-body">{{ s.text || '-' }}</p>
        </div>
      </div>
    </section>

    <CtaBar class="print:hidden">
      <BaseButton size="lg" block icon-right="arrow-right" :to="scholarship.primary ? `/jalur/${scholarship.primary.id}` : '/rekomendasi'" :disabled="!journey.profilLengkap">
        Lanjut ke jalur beasiswa
      </BaseButton>
    </CtaBar>
  </div>
</template>
