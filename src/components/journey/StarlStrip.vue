<script setup>
import { STARL } from '@/components/kit/tones'
/** Lima huruf S-T-A-R-L berwarna. Terisi = warna penuh, sedang diisi = bercincin, kosong = garis putus. */
const props = defineProps({
  exp: { type: Object, required: true },
  current: { type: String, default: '' },
  size: { type: String, default: 'md' },
})
const keys = ['situasi', 'tugas', 'aksi', 'hasil', 'pelajaran']
const done = (k) => typeof props.exp[k] === 'string' && props.exp[k].trim().length > 0
</script>

<template>
  <div class="flex items-center" :class="size === 'sm' ? 'gap-1' : 'gap-1.5'" role="list" aria-label="Kelengkapan STAR+L">
    <span
      v-for="k in keys"
      :key="k"
      role="listitem"
      class="grid place-items-center font-bold transition-colors"
      :class="[
        size === 'sm' ? 'size-[22px] rounded-full text-[11px]' : 'size-9 rounded-xl text-[14px]',
        done(k)
          ? [STARL[k].fill, 'text-white']
          : current === k
            ? [STARL[k].soft, STARL[k].ink, 'ring-2 ring-offset-2 ring-offset-transparent', STARL[k].ring]
            : 'border-[1.5px] border-dashed border-sand bg-white text-muted',
      ]"
    >
      {{ STARL[k].letter }}
    </span>
  </div>
</template>
