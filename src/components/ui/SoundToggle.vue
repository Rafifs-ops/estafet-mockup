<script setup>
import { onBeforeUnmount, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { isMuted, onMuteChange, play, setMuted } from '@/sfx/sfx'

defineProps({ compact: Boolean })
const muted = ref(isMuted())
const off = onMuteChange((v) => (muted.value = v))
onBeforeUnmount(off)
function toggle() {
  setMuted(!muted.value)
  if (!muted.value) play('unlock')
}
</script>

<template>
  <button
    type="button"
    data-sfx="none"
    class="inline-flex items-center gap-1.5 rounded-xl text-[12px] font-semibold transition-colors"
    :class="compact ? 'size-9 justify-center border border-line bg-white text-ink' : 'h-7 px-2 text-muted hover:bg-surface-alt hover:text-ink'"
    :aria-label="muted ? 'Nyalakan suara' : 'Matikan suara'"
    :aria-pressed="!muted"
    @click="toggle"
  >
    <AppIcon :name="muted ? 'volume-off' : 'volume'" :size="compact ? 17 : 14" />
    <span v-if="!compact">{{ muted ? 'Suara mati' : 'Suara' }}</span>
  </button>
</template>
