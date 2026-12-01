<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ScholarshipMatchCard from '@/components/scholarship/ScholarshipMatchCard.vue'
import { useProfileStore } from '@/stores/profile'
import { useScholarshipStore } from '@/stores/scholarship'
import { DISCLAIMER } from '@/data/scholarships'
import PageHero from '@/components/kit/PageHero.vue'

const router = useRouter()
const profile = useProfileStore()
const scholarship = useScholarshipStore()

const limitNotice = ref('')
let noticeTimer = null

const profileSummary = computed(() => {
  const form = profile.form
  return [
    form.target ? `Target ${form.target}` : form.level ? `Jenjang ${form.level}` : null,
    form.gpa !== '' ? `IPK ${Number(form.gpa).toFixed(2)}` : null,
    form.age !== '' ? `${form.age} tahun` : null,
    form.location || null,
    form.field || null,
    form.sktm === 'ya' ? 'Punya SKTM' : null,
  ].filter(Boolean)
})

function showLimit() {
  limitNotice.value = `Maksimal ${scholarship.maxSelected} beasiswa bisa dipilih. Hapus salah satu untuk menambahkan yang lain.`
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    limitNotice.value = ''
  }, 3500)
}

function toggle(id) {
  const ok = scholarship.toggleSelection(id)
  if (!ok) showLimit()
}

function setPrimary(id) {
  const ok = scholarship.setPrimary(id)
  if (!ok) showLimit()
}

function startLearning() {
  if (!scholarship.selectedCount) return
  if (!scholarship.commitSelection()) return
  router.push('/roadmap')
}

onBeforeUnmount(() => clearTimeout(noticeTimer))
</script>

<template>
  <div class="mx-auto max-w-[920px]">
    <PageHero tone="sky" eyebrow="Langkah 1 · Isi profil sekali" title="Beasiswa yang cocok" :badge="`${scholarship.selectedCount}/${scholarship.maxSelected} jalur`">
      <template #decor>
        <span class="absolute -top-10 right-10 size-28 rounded-full bg-sky/25" aria-hidden="true" />
        <span class="absolute top-6 -right-8 size-24 rounded-full bg-gold/50" aria-hidden="true" />
      </template>
      <p class="mt-1 text-[14px] font-semibold text-sky-ink/80">Pilih sampai 5. Satu persiapan untuk semuanya.</p>
    </PageHero>

    <div class="mt-5 flex flex-wrap items-center gap-1.5">
      <RouterLink to="/profiling/1" class="mr-1 inline-flex h-7 items-center rounded-full bg-navy px-3 text-[12px] font-bold text-white">Ubah</RouterLink>
      <span class="mr-1 text-[13px] text-muted">Profilmu</span>
      <span
        v-for="item in profileSummary"
        :key="item"
        class="inline-flex h-7 items-center rounded-full bg-white px-3 text-[12px] font-semibold text-body"
        >{{ item }}</span
      >
    </div>

    <Transition name="pop">
      <p v-if="limitNotice" class="mt-4 flex items-center gap-2 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-[13px] text-danger">
        <AppIcon name="info" :size="16" /> {{ limitNotice }}
      </p>
    </Transition>

    <div class="mt-6 space-y-3" data-tour="list">
      <ScholarshipMatchCard
        v-for="item in scholarship.matches"
        :key="item.id"
        :item="item"
        :selected="scholarship.isSelected(item.id)"
        :primary="scholarship.primaryId === item.id"
        :disabled="!scholarship.canSelectMore && !scholarship.isSelected(item.id)"
        @toggle="toggle(item.id)"
        @primary="setPrimary(item.id)"
      />
    </div>

    <div class="sticky bottom-4 z-20 mt-6">
      <div class="flex flex-wrap items-center gap-3 rounded-[24px] border border-line bg-white p-3 shadow-[0_12px_32px_-12px_rgba(90,61,0,0.25)]">
        <p class="num min-w-0 flex-1 text-[14px] text-body">
          <span class="font-medium text-ink">{{ scholarship.selectedCount }} jalur dipilih</span>
          <template v-if="scholarship.primary"> · utama {{ scholarship.primary.name }}</template>
        </p>
        <BaseButton size="lg" :disabled="scholarship.selectedCount === 0" icon-right="arrow-right" @click="startLearning">
          Simpan dan lihat roadmap
        </BaseButton>
      </div>
    </div>

    <p class="mt-4 text-center text-[12px] leading-relaxed text-muted">{{ DISCLAIMER }}</p>
  </div>
</template>
