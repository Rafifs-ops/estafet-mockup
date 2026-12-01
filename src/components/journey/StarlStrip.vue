<script setup>
/** Lima titik S-T-A-R-L. Terisi, sedang diisi, atau kosong (R dan L opsional). */
const props = defineProps({
  exp: { type: Object, required: true },
  current: { type: String, default: '' },
  size: { type: String, default: 'md' },
})
const parts = [
  { key: 'situasi', letter: 'S', name: 'Situasi' },
  { key: 'tugas', letter: 'T', name: 'Tugas' },
  { key: 'aksi', letter: 'A', name: 'Aksi' },
  { key: 'hasil', letter: 'R', name: 'Hasil', optional: true },
  { key: 'pelajaran', letter: 'L', name: 'Pelajaran', optional: true },
]
function done(k) {
  return typeof props.exp[k] === 'string' && props.exp[k].trim().length > 0
}
</script>

<template>
  <div class="flex items-center gap-1" role="list" aria-label="Kelengkapan STAR+L">
    <span
      v-for="p in parts"
      :key="p.key"
      role="listitem"
      :title="`${p.name}${p.optional ? ' (opsional)' : ''}${done(p.key) ? ', terisi' : ''}`"
      class="grid place-items-center rounded-md font-medium"
      :class="[
        size === 'sm' ? 'size-5 text-[12px]' : 'size-7 text-[12px]',
        done(p.key)
          ? 'bg-navy text-white'
          : current === p.key
            ? 'bg-gold text-ink'
            : p.optional
              ? 'border border-dashed border-muted/40 text-muted'
              : 'border border-line bg-white text-muted',
      ]"
    >
      {{ p.letter }}
    </span>
  </div>
</template>
