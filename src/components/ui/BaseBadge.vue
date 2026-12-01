<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  variant: { type: String, default: 'neutral' },
  size: { type: String, default: 'md' },
  icon: { type: String, default: '' },
  dot: Boolean,
})

const variants = {
  neutral: 'bg-surface-alt text-body border-line',
  navy: 'bg-navy-soft text-navy border-navy/15',
  success: 'bg-success-soft text-success border-success/20',
  warning: 'bg-warning-soft text-warning border-warning/20',
  danger: 'bg-danger-soft text-danger border-danger/15',
  gradient: 'bg-gold-light text-gold-deep border-gold/30',
  dark: 'bg-white/10 text-white border-white/15',
  outline: 'bg-white text-ink border-line',
}

const sizes = {
  sm: 'text-[12px] h-5 px-2 gap-1',
  md: 'text-[12px] h-6 px-2.5 gap-1.5',
  lg: 'text-[13px] h-7 px-3 gap-1.5',
}

const classes = computed(() => [
  'inline-flex items-center rounded-md border font-medium leading-none whitespace-nowrap',
  variants[props.variant] || variants.neutral,
  sizes[props.size] || sizes.md,
])
</script>

<template>
  <span :class="classes">
    <span v-if="dot" class="size-1.5 rounded-full bg-current" />
    <AppIcon v-if="icon" :name="icon" :size="13" />
    <slot />
  </span>
</template>
