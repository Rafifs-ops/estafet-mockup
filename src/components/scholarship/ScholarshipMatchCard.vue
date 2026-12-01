<script setup>
import { computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { formatDate } from '@/data/scholarships'

const props = defineProps({
  item: { type: Object, required: true },
  selected: Boolean,
  primary: Boolean,
  disabled: Boolean,
})

const emit = defineEmits(['toggle', 'primary'])
const weeks = computed(() => Math.max(0, Math.round(props.item.days / 7)))
const labelTone = computed(() =>
  props.item.label === 'Sangat cocok' ? 'bg-navy text-white' : props.item.label === 'Cocok' ? 'bg-navy-soft text-navy' : 'bg-surface-alt text-body',
)
</script>

<template>
  <article class="card-surface overflow-hidden transition-colors" :class="selected && 'border-navy'">
    <div class="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
      <button
        type="button"
        role="checkbox"
        :aria-checked="selected"
        :aria-label="`Pilih ${item.name}`"
        class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border transition-colors"
        :class="selected ? 'border-navy bg-navy text-white' : 'border-line bg-white text-transparent hover:border-navy/50'"
        :disabled="disabled && !selected"
        @click="emit('toggle')"
      >
        <AppIcon name="check" :size="14" :stroke-width="2.2" />
      </button>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="inline-flex h-6 items-center rounded-md px-2 text-[12px] font-medium" :class="labelTone">{{ item.label }}</span>
          <span v-if="primary" class="inline-flex items-center gap-1.5 text-[12px] text-gold-deep"><span class="baton" /> Utama</span>
          <span v-if="item.butuhKontribusi" class="text-[12px] text-muted">Butuh rencana kontribusi</span>
        </div>
        <h3 class="mt-2 text-[17px] leading-snug font-medium text-ink">{{ item.name }}</h3>
        <p class="mt-0.5 text-[13px] text-muted">{{ item.organizer }} · {{ item.level }} · {{ item.location }}</p>
        <p class="mt-2 text-[14px] leading-relaxed text-body">{{ item.highlight }}</p>

        <ul class="mt-4 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          <li v-for="reason in item.reasons" :key="reason.label" class="flex items-start gap-2 text-[13px] leading-relaxed">
            <AppIcon
              :name="reason.ok ? 'check' : 'info'"
              :size="15"
              class="mt-0.5"
              :class="reason.ok ? 'text-success' : 'text-warning'"
            />
            <span class="text-body"><span class="text-ink">{{ reason.label }}.</span> {{ reason.text }}</span>
          </li>
        </ul>
      </div>

      <div class="flex shrink-0 flex-wrap items-center gap-2 border-t border-line pt-3 sm:w-44 sm:flex-col sm:items-stretch sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
        <div class="mr-auto sm:mr-0">
          <p class="text-[12px] text-muted">Tutup</p>
          <p class="num text-[14px] text-ink">{{ formatDate(item.deadline) }}</p>
          <p class="num text-[12px]" :class="weeks <= 2 ? 'text-warning' : 'text-muted'">
            {{ item.days < 0 ? 'Sudah tutup' : `${weeks} minggu lagi` }}
          </p>
        </div>
        <BaseButton
          :variant="primary ? 'soft' : 'outline'"
          size="xs"
          :disabled="disabled && !selected"
          @click="emit('primary')"
        >
          {{ primary ? 'Beasiswa utama' : 'Jadikan utama' }}
        </BaseButton>
        <BaseButton :href="item.website" target="_blank" rel="noopener noreferrer" variant="ghost" size="xs" icon-right="external-link">
          Situs resmi
        </BaseButton>
      </div>
    </div>
  </article>
</template>
