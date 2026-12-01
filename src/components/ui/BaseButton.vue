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
  primary: 'btn-3d bg-gold text-ink shadow-[0_4px_0_0_#c98a12] hover:bg-[#fbc04f] [--btn-edge:#c98a12]',
  dark: 'bg-navy-dark text-white hover:bg-navy',
  navy: 'btn-3d bg-navy text-white shadow-[0_4px_0_0_#0f1f36] hover:bg-navy-light [--btn-edge:#0f1f36]',
  outline: 'btn-3d border border-sand bg-white text-ink shadow-[0_3px_0_0_#e6d9c5] hover:bg-background [--btn-edge:#e6d9c5]',
  ghost: 'text-ink hover:bg-surface-alt',
  soft: 'bg-surface-alt text-ink hover:bg-line',
  danger: 'bg-danger-soft text-danger hover:bg-danger/10',
}

const sizes = {
  xs: 'h-8 px-3 text-[13px] gap-1.5 rounded-xl',
  sm: 'h-10 px-4 text-[14px] gap-2 rounded-xl',
  md: 'h-11 px-5 text-[15px] gap-2 rounded-2xl',
  lg: 'h-14 px-6 text-[16px] gap-2 rounded-2xl',
}

const classes = computed(() => [
  'inline-flex items-center justify-center font-semibold whitespace-nowrap select-none',
  'transition-colors disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none',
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
