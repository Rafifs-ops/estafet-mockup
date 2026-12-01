<script setup>
/**
 * Lintasan estafet: 4 etape perjalanan. Tongkat emas menandai posisi user.
 * Ini satu-satunya "momen" visual di Beranda.
 */
defineProps({
  legs: { type: Array, required: true },
  current: { type: Number, default: 0 },
  compact: Boolean,
})
</script>

<template>
  <ol class="grid gap-3" :class="compact ? 'grid-cols-4' : 'grid-cols-2 lg:grid-cols-4'">
    <li v-for="(leg, i) in legs" :key="leg.key" class="min-w-0">
      <RouterLink :to="leg.to" class="group block rounded-xl focus-visible:outline-offset-4">
        <div class="relative h-3 rounded-full bg-surface-alt">
          <div
            class="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ease-out"
            :class="leg.progress >= 100 ? 'bg-navy' : 'bg-navy-light/70'"
            :style="{ width: `${leg.progress}%` }"
          />
          <span
            v-if="i === current"
            class="baton absolute top-1/2 -translate-y-1/2"
            :style="{ left: `calc(${Math.min(leg.progress, 92)}% - 4px)`, width: '22px', height: '8px', borderRadius: '4px' }"
            aria-hidden="true"
          />
          <span
            v-if="i > 0"
            class="absolute top-1/2 -left-2 size-1.5 -translate-y-1/2 rounded-full bg-line"
            aria-hidden="true"
          />
        </div>
        <div v-if="!compact" class="mt-3 flex items-baseline justify-between gap-2">
          <p class="truncate text-[14px] font-medium text-ink group-hover:text-navy-light">
            <span class="num mr-1.5 text-muted">{{ i + 1 }}</span>{{ leg.title }}
          </p>
          <p class="num shrink-0 text-[12px] text-muted">{{ leg.progress }}%</p>
        </div>
        <p v-if="!compact" class="mt-0.5 truncate text-[13px] text-muted">
          {{ i === current ? 'Tongkat ada di sini' : leg.note }}
        </p>
      </RouterLink>
    </li>
  </ol>
</template>
