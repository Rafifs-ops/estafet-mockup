<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { BERKAS, BERKAS_GROUPS } from '@/data/jalur'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const route = useRoute()
const journey = useJourneyStore()
const scholarship = useScholarshipStore()
const id = route.params.id
const s = computed(() => scholarship.matches.find((m) => m.id === id))

const items = computed(() =>
  BERKAS.filter((b) => b.id !== 'tes' || s.value?.tes).map((b) => ({ ...b, status: journey.berkasStatus(id, b) })),
)
const groups = computed(() => BERKAS_GROUPS.map((g) => ({ ...g, items: items.value.filter((i) => i.type === g.type) })))
const otherTracks = computed(() => scholarship.selectedMatches.filter((m) => m.id !== id))

const statusText = { siap: 'Siap', belum: 'Belum', proses: 'Dalam proses', menunggu: 'Menunggu Profil Diri' }
const statusTone = { siap: 'text-success', belum: 'text-muted', proses: 'text-warning', menunggu: 'text-muted' }

function upload(b) {
  journey.uploadBerkas(id, b.id)
  journey.addXp(5)
}
</script>

<template>
  <div class="mx-auto max-w-[760px]">
    <RouterLink :to="`/jalur/${id}`" class="inline-flex h-8 items-center gap-1.5 text-[14px] text-body hover:text-ink">
      <AppIcon name="arrow-left" :size="16" /> {{ s?.name }}
    </RouterLink>
    <h1 class="font-display mt-4 text-[32px] leading-[1.1] font-medium text-ink">Checklist berkas</h1>
    <p class="mt-2 text-[15px] text-body">
      Berkas yang sama tidak perlu kamu siapkan dua kali. Sekali unggah, dipakai di semua jalur.
    </p>

    <section v-for="g in groups" :key="g.type" class="mt-8">
      <div class="flex items-baseline justify-between">
        <h2 class="text-[16px] font-medium text-ink">{{ g.title }}</h2>
        <p class="text-[13px] text-muted">{{ g.note }}</p>
      </div>
      <ul class="card-surface mt-3 divide-y divide-line">
        <li v-for="b in g.items" :key="b.id" class="flex items-center gap-4 px-5 py-3.5">
          <span
            class="grid size-6 shrink-0 place-items-center rounded-md"
            :class="b.status === 'siap' ? 'bg-success text-white' : 'border border-line bg-white'"
          >
            <AppIcon v-if="b.status === 'siap'" name="check" :size="14" :stroke-width="2.2" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] text-ink">{{ b.label }}</p>
            <p class="mt-0.5 text-[13px] text-muted">
              {{ b.source }}
              <template v-if="b.type === 'unggah' && b.status === 'siap' && otherTracks.length">
                · dipakai juga di {{ otherTracks.map((o) => o.name).join(', ') }}
              </template>
            </p>
          </div>
          <span class="text-[13px]" :class="statusTone[b.status]">{{ statusText[b.status] }}</span>
          <BaseButton v-if="b.type === 'unggah' && b.status !== 'siap'" size="xs" variant="outline" icon-left="arrow-up" @click="upload(b)">
            Unggah
          </BaseButton>
          <BaseButton v-if="b.type === 'khusus'" size="xs" variant="outline" :to="`/jalur/${id}/${b.step}`">Buka</BaseButton>
        </li>
      </ul>
    </section>

    <p class="mt-6 text-[12px] text-muted">Prototype: tombol unggah mensimulasikan file PDF maksimal 5 MB.</p>
  </div>
</template>
