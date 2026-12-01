<script setup>
import TourGuide from '@/components/tour/TourGuide.vue'
</script>

<template>
  <div class="min-h-screen bg-background">
    <slot />
    <TourGuide />
  </div>
</template>
