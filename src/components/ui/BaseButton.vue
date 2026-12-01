<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  type: { type: String, default: 'button' },
  disabled: Boolean,
  block: Boolean,
  iconLeft: { type: String, default: '' },
  iconRight: { type: String, default: '' },
})

const tag = computed(() => {
  if (props.disabled && (props.to || props.href)) return 'button'
  if (props.to) return RouterLink
  if (props.href) return 'a'
  return 'button'
})

const variants = {
  primary:
    'bg-gold text-ink hover:bg-gold-hover',
  dark: 'bg-navy-dark text-white hover:bg-navy',
  navy: 'bg-navy text-white hover:bg-navy-dark',
  outline: 'border border-line bg-white text-ink hover:bg-background',
  ghost: 'text-ink hover:bg-surface-alt',
  soft: 'bg-surface-alt text-ink hover:bg-line',
  danger: 'bg-danger-soft text-danger hover:bg-danger/10',
}

const sizes = {
  xs: 'h-8 px-3 text-[13px] gap-1.5',
  sm: 'h-9 px-4 text-[14px] gap-2',
  md: 'h-10 px-4 text-[14px] gap-2',
  lg: 'h-12 px-5 text-[15px] gap-2',
}

const classes = computed(() => [
  'inline-flex items-center justify-center rounded-[10px] font-medium whitespace-nowrap select-none',
  'transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40',
  variants[props.variant] || variants.primary,
  sizes[props.size] || sizes.md,
  props.block ? 'w-full' : '',
])
</script>

<template>
  <component
    :is="tag"
    :to="disabled ? undefined : to || undefined"
    :href="disabled ? undefined : href || undefined"
    :type="tag === 'button' ? type : undefined"
    :disabled="tag === 'button' ? disabled : undefined"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : undefined"
    :class="classes"
  >
    <AppIcon v-if="iconLeft" :name="iconLeft" :size="16" />
    <slot />
    <AppIcon v-if="iconRight" :name="iconRight" :size="16" />
  </component>
</template>
