<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { TOURS } from '@/data/tours'
import { replayTour } from './tourState'
const route = useRoute()
const has = computed(() => Boolean(TOURS[route.name]))
</script>

<template>
  <button
    v-if="has"
    type="button"
    class="fixed top-3 right-[104px] z-40 grid size-9 place-items-center rounded-full bg-navy text-white lg:hidden"
    aria-label="Putar tur halaman" @click="replayTour"
  >
    <AppIcon name="play" :size="13" :stroke-width="2.4" class="text-gold" />
  </button>
</template>
