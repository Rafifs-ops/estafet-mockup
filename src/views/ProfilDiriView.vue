<script setup>
import { computed, ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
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

const forId = ref(scholarship.primary?.id || '')
const forScholarship = computed(() => scholarship.selectedMatches.find((s) => s.id === forId.value))

const missing = computed(() => {
  const list = []
  if (!journey.l1Done) list.push({ label: 'Langkah 1 · pengalaman dan jagoan', to: '/kenali-diri' })
  if (!journey.l2Done) list.push({ label: 'Langkah 2 · peta diri', to: '/kenali-diri' })
  if (!journey.l3aDone) list.push({ label: 'Langkah 3A · arah', to: '/kenali-diri' })
  if (journey.needs3B && !journey.l3bDone) list.push({ label: 'Langkah 3B · rencana kontribusi', to: '/kenali-diri' })
  return list
})

const smart = computed(() => {
  const text = a('kontribusi.smart')
  return ['S', 'M', 'A', 'R', 'T'].map((k, i, arr) => {
    const next = arr[i + 1]
    const re = new RegExp(`${k}:\\s*(.*?)(?=${next ? `\\s${next}:` : '$'})`, 's')
    return { k, text: text.match(re)?.[1]?.trim() || '' }
  })
})

function print() {
  window.print()
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-4 print:hidden">
      <div>
        <p class="text-[13px] font-medium text-gold-deep">Etape 2 dari 4</p>
        <h1 class="font-display mt-2 text-[32px] leading-[1.1] font-medium text-ink">Profil diri</h1>
        <p class="mt-2 max-w-xl text-[15px] text-body">
          Satu profil, dipakai ulang untuk semua beasiswa. Atur urutan jagoan per beasiswa, lalu ekspor.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <label class="sr-only" for="for-sch">Atur untuk</label>
        <select id="for-sch" v-model="forId" class="field-base h-9 w-auto py-0 pr-8 text-[14px]">
          <option value="">Umum</option>
          <option v-for="s in scholarship.selectedMatches" :key="s.id" :value="s.id">Untuk {{ s.name }}</option>
        </select>
        <BaseButton size="sm" variant="outline" icon-left="file-text" @click="print">Ekspor PDF</BaseButton>
      </div>
    </header>

    <div v-if="missing.length" class="rounded-xl border border-warning/30 bg-warning-soft p-4 print:hidden">
      <p class="text-[14px] font-medium text-ink">Profil diri belum lengkap</p>
      <ul class="mt-2 flex flex-wrap gap-2">
        <li v-for="m in missing" :key="m.label">
          <RouterLink :to="m.to" class="inline-flex h-7 items-center gap-1 rounded-md bg-white px-2.5 text-[13px] text-ink hover:bg-surface-alt">
            {{ m.label }} <AppIcon name="chevron-right" :size="14" />
          </RouterLink>
        </li>
      </ul>
    </div>

    <article class="card-surface overflow-hidden">
      <div class="border-b border-line p-6 sm:p-8">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 class="font-display text-[28px] leading-tight font-medium text-ink">{{ user.name }}</h2>
            <p class="mt-1 text-[15px] text-body">{{ user.campus }} · {{ user.city }}</p>
            <p class="mt-2 inline-flex h-6 items-center rounded-md bg-navy-soft px-2 text-[12px] text-navy">{{ user.badge }}</p>
          </div>
          <dl class="grid grid-cols-3 gap-6 text-right">
            <div><dt class="text-[12px] text-muted">IPK</dt><dd class="num mt-1 text-[20px] font-medium text-ink">{{ profile.form.gpa }}</dd></div>
            <div><dt class="text-[12px] text-muted">Target</dt><dd class="mt-1 text-[20px] font-medium text-ink">{{ profile.form.target }}</dd></div>
            <div><dt class="text-[12px] text-muted">Pengalaman</dt><dd class="num mt-1 text-[20px] font-medium text-ink">{{ journey.experiences.length }}</dd></div>
          </dl>
        </div>
        <blockquote v-if="a('arah.kalimat')" class="mt-6 border-l-2 border-gold pl-4">
          <p class="text-[13px] text-muted">Kalimat arah</p>
          <p class="mt-1 text-[18px] leading-relaxed text-ink">{{ a('arah.kalimat') }}</p>
        </blockquote>
        <p v-if="forScholarship" class="mt-4 text-[13px] text-muted">
          Diatur untuk {{ forScholarship.name }}<template v-if="forScholarship.butuhKontribusi">: rencana kontribusi ditampilkan</template>
        </p>
      </div>

      <section class="border-b border-line p-6 sm:p-8">
        <h3 class="text-[18px] font-medium text-ink">Jagoan</h3>
        <p class="mt-1 text-[14px] text-muted">Cerita utama, ditulis dengan STAR+L</p>
        <ol class="mt-5 space-y-5">
          <li v-for="(exp, i) in journey.jagoan" :key="exp.id" class="grid gap-3 sm:grid-cols-[32px_1fr]">
            <span class="num text-[15px] text-muted">{{ String(i + 1).padStart(2, '0') }}</span>
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-[16px] font-medium text-ink">{{ exp.nama }}</p>
                <StarlStrip :exp="exp" size="sm" />
              </div>
              <p class="mt-0.5 text-[13px] text-muted">{{ exp.peran }} · {{ catLabel(exp.kategori) }} · {{ exp.tingkat }} · {{ exp.tahun }}</p>
              <p class="mt-2 text-[14px] leading-relaxed text-body">{{ exp.aksi }}</p>
              <p v-if="exp.hasil" class="mt-1 text-[14px] leading-relaxed text-ink">{{ exp.hasil }}</p>
            </div>
          </li>
          <li v-if="!journey.jagoan.length" class="text-[14px] text-muted">Belum ada jagoan.</li>
        </ol>
      </section>

      <section class="grid gap-0 border-b border-line md:grid-cols-2">
        <div class="border-b border-line p-6 sm:p-8 md:border-r md:border-b-0">
          <h3 class="text-[18px] font-medium text-ink">Peta diri</h3>
          <p class="mt-3 text-[13px] text-muted">Titik temu</p>
          <p class="mt-1 text-[15px] leading-relaxed text-ink">{{ a('ikigai.titik_temu') || 'Belum diisi' }}</p>
          <p class="mt-4 text-[13px] text-muted">Kekuatan</p>
          <p class="mt-1 text-[15px] leading-relaxed text-ink">{{ a('swot.s') || 'Belum diisi' }}</p>
        </div>
        <div class="p-6 sm:p-8">
          <h3 class="text-[18px] font-medium text-ink">Arah</h3>
          <p class="mt-3 text-[13px] text-muted">Keresahan</p>
          <p class="mt-1 text-[15px] leading-relaxed text-ink">{{ a('arah.keresahan') || 'Belum diisi' }}</p>
          <p class="mt-4 text-[13px] text-muted">10 tahun lagi</p>
          <p class="mt-1 text-[15px] leading-relaxed text-ink">{{ a('arah.masa_depan') || 'Belum diisi' }}</p>
        </div>
      </section>

      <section v-if="a('kontribusi.solusi') && (!forScholarship || forScholarship.butuhKontribusi)" class="p-6 sm:p-8">
        <h3 class="text-[18px] font-medium text-ink">Rencana kontribusi</h3>
        <p class="mt-2 text-[15px] leading-relaxed text-ink">{{ a('kontribusi.solusi') }}</p>
        <dl class="mt-4 grid gap-2 sm:grid-cols-5">
          <div v-for="s in smart" :key="s.k" class="rounded-xl bg-background p-3">
            <dt class="text-[13px] font-medium text-navy">{{ s.k }}</dt>
            <dd class="mt-1 text-[13px] leading-relaxed text-body">{{ s.text || '-' }}</dd>
          </div>
        </dl>
      </section>
    </article>

    <div v-if="journey.profilLengkap && scholarship.primary" class="flex justify-end print:hidden">
      <BaseButton :to="`/jalur/${scholarship.primary.id}`" icon-right="arrow-right">
        Lanjut ke jalur {{ scholarship.primary.name }}
      </BaseButton>
    </div>
  </div>
</template>
