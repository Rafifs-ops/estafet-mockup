<script setup>
defineProps({
  dark: Boolean,
  compact: Boolean,
})
</script>

<template>
  <img :src="dark ? '/estafet_horizontal_putih.png' : '/estafet_horizontal.png'" alt="ESTAFET" :class="compact ? 'h-8' : 'h-10'" class="w-auto">
</template>
