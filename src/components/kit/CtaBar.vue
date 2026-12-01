<script setup>
/** Tombol aksi utama menempel di bawah, seperti mockup. */
</script>

<template>
  <div class="sticky bottom-20 z-20 mt-8 lg:bottom-4">
    <div class="flex items-center gap-3 rounded-[24px] border border-line bg-white/95 p-3 shadow-[0_12px_32px_-12px_rgba(90,61,0,0.25)] backdrop-blur-sm">
      <slot />
    </div>
  </div>
</template>
