<script setup>
import { play } from '@/sfx/sfx'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageHero from '@/components/kit/PageHero.vue'
import Ring from '@/components/kit/Ring.vue'
import CtaBar from '@/components/kit/CtaBar.vue'
import { BERKAS, BERKAS_GROUPS } from '@/data/jalur'
import { useJourneyStore } from '@/stores/journey'
import { useScholarshipStore } from '@/stores/scholarship'

const route = useRoute()
const journey = useJourneyStore()
const scholarship = useScholarshipStore()
const id = route.params.id
const s = computed(() => scholarship.matches.find((m) => m.id === id))
const items = computed(() => BERKAS.filter((b) => b.id !== 'tes' || s.value?.tes).map((b) => ({ ...b, status: journey.berkasStatus(id, b) })))
const ready = computed(() => items.value.filter((i) => i.status === 'siap').length)
const groupTone = { otomatis: ['text-leaf-ink', 'bg-leaf-soft text-leaf'], unggah: ['text-tangerine-ink', 'bg-tangerine-soft text-tangerine'], khusus: ['text-sky-ink', 'bg-sky-soft text-sky'] }
const groups = computed(() => BERKAS_GROUPS.map((g) => ({ ...g, items: items.value.filter((i) => i.type === g.type) })))
const others = computed(() => scholarship.selectedMatches.filter((m) => m.id !== id).length)

function upload(b) {
  play('upload')
  journey.uploadBerkas(id, b.id)
  journey.addXp(5)
}
</script>

<template>
  <div class="mx-auto max-w-[760px]">
    <PageHero tone="gold" :back="`/jalur/${id}`" :center="s?.name" :xp="10" title="Checklist berkas" data-tour="ring">
      <div class="mt-4 flex items-center gap-4">
        <Ring :value="(ready / items.length) * 100" :size="72" :stroke="8" color="#1E3658" track="#ffffff" class="text-[15px]">{{ ready }}/{{ items.length }}</Ring>
        <p class="text-[15px] font-semibold text-honey-ink">
          <template v-if="others">{{ ready }} berkas ini juga siap untuk {{ others }} jalur lain</template>
          <template v-else>Sekali unggah, dipakai di semua jalur</template>
        </p>
      </div>
    </PageHero>

    <section v-for="g in groups" :key="g.type" class="rise mt-6">
      <p class="mb-2 text-[13px] font-bold" :class="groupTone[g.type][0]">{{ g.title }} · {{ g.items.length }}</p>
      <ul class="space-y-2">
        <li v-for="b in g.items" :key="b.id" class="flex items-center gap-3 rounded-[20px] border border-line bg-white p-3.5">
          <span class="grid size-11 shrink-0 place-items-center rounded-xl" :class="b.type === 'unggah' && b.status !== 'siap' ? 'border-2 border-dashed border-tangerine/50 text-tangerine' : groupTone[g.type][1]">
            <AppIcon name="file-text" :size="20" :stroke-width="2" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-[15px] font-bold text-ink">{{ b.label }}</p>
            <p class="truncate text-[12px] text-muted">{{ b.source }}</p>
          </div>
          <span v-if="b.status === 'siap'" class="pop grid size-9 place-items-center rounded-full bg-leaf text-white"><AppIcon name="check" :size="18" :stroke-width="3" /></span>
          <BaseButton v-else-if="b.type === 'unggah'" size="sm" @click="upload(b)">Unggah</BaseButton>
          <RouterLink v-else :to="`/jalur/${id}/${b.step}`" class="grid size-9 place-items-center rounded-xl bg-background text-ink hover:bg-gold"><AppIcon name="arrow-right" :size="18" /></RouterLink>
        </li>
      </ul>
    </section>

    <CtaBar>
      <BaseButton size="lg" block icon-right="arrow-right" :to="`/jalur/${id}/esai`">Lanjut ke esai</BaseButton>
    </CtaBar>
  </div>
</template>
