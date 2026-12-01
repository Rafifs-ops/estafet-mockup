<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import { TOURS } from '@/data/tours'
import { saveTour, tourState } from './tourState'

/** Tur produk: sorotan pada elemen + kartu penjelasan. Bisa dilewati kapan saja. */
const route = useRoute()
const open = ref(false)
const index = ref(0)
const rect = ref(null)
const steps = computed(() => TOURS[route.name] || [])
const step = computed(() => steps.value[index.value])
let timer = null

function measure() {
  const s = step.value
  if (!s?.target) return (rect.value = null)
  const el = document.querySelector(`[data-tour="${s.target}"]`)
  if (!el) return (rect.value = null)
  const r = el.getBoundingClientRect()
  rect.value = { x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16 }
}

async function show(i) {
  index.value = i
  await nextTick()
  const s = step.value
  const el = s?.target && document.querySelector(`[data-tour="${s.target}"]`)
  if (el) {
    const r = el.getBoundingClientRect()
    if (r.top < 80 || r.bottom > window.innerHeight - 220) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      await new Promise((res) => setTimeout(res, 380))
    }
  }
  measure()
}

function start() {
  if (!steps.value.length) return
  open.value = true
  show(0)
}

function finish() {
  open.value = false
  tourState.seen[route.name] = true
  saveTour()
}

function skipAll() {
  tourState.off = true
  finish()
}

function next() {
  if (index.value < steps.value.length - 1) show(index.value + 1)
  else finish()
}
function prev() {
  if (index.value > 0) show(index.value - 1)
}

watch(
  () => route.name,
  () => {
    open.value = false
    clearTimeout(timer)
    if (tourState.off || tourState.seen[route.name] || !steps.value.length) return
    timer = setTimeout(() => !tourState.introOpen && start(), 650)
  },
  { immediate: true },
)
watch(() => tourState.replay, () => { tourState.off = false; start() })
// Setelah intro ditutup, tur halaman dimulai
watch(
  () => tourState.introOpen,
  (open) => {
    if (!open && !tourState.off && !tourState.seen[route.name] && steps.value.length) setTimeout(start, 450)
  },
)

const card = computed(() => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const w = Math.min(340, vw - 32)
  if (!rect.value) return { left: `${(vw - w) / 2}px`, top: `${vh / 2 - 130}px`, width: `${w}px` }
  const below = rect.value.y + rect.value.h + 12
  const fitsBelow = below + 290 < vh
  const top = fitsBelow ? below : Math.max(16, rect.value.y - 290)
  const left = Math.min(Math.max(16, rect.value.x), vw - w - 16)
  return { left: `${left}px`, top: `${top}px`, width: `${w}px` }
})

function onKey(e) {
  if (!open.value) return
  if (e.key === 'Escape') finish()
  if (e.key === 'ArrowRight') next()
  if (e.key === 'ArrowLeft') prev()
}
onMounted(() => {
  window.addEventListener('resize', measure)
  window.addEventListener('scroll', measure, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  window.removeEventListener('scroll', measure)
  window.removeEventListener('keydown', onKey)
  clearTimeout(timer)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="tour">
      <div v-if="open && step" class="fixed inset-0 z-[80]" role="dialog" aria-modal="true" :aria-label="step.title">
        <!-- Lapisan gelap dengan lubang sorotan -->
        <div
          v-if="rect"
          class="absolute rounded-[22px] transition-[left,top,width,height] duration-300 ease-out"
          :style="{ left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px`, boxShadow: '0 0 0 9999px rgba(15, 31, 54, 0.62)' }"
        >
          <span class="absolute inset-0 rounded-[22px] ring-[3px] ring-gold" />
        </div>
        <div v-else class="absolute inset-0 bg-[rgba(15,31,54,0.62)]" />
        <div class="absolute inset-0" @click="finish" />

        <!-- Kartu penjelasan -->
        <div class="absolute transition-[left,top] duration-300 ease-out" :style="card">
          <div :key="index" class="tour-card overflow-hidden rounded-[24px] bg-white shadow-[0_24px_60px_-20px_rgba(15,31,54,0.5)]">
            <div class="flex items-center gap-2 bg-navy px-5 py-3">
              <span class="baton" />
              <p class="text-[12px] font-semibold text-white/75">Tur ESTAFET</p>
              <p class="num ml-auto text-[12px] font-semibold text-white/75">{{ index + 1 }}/{{ steps.length }}</p>
            </div>
            <div class="px-5 pt-4 pb-5">
              <p class="text-[18px] leading-snug font-bold text-ink">{{ step.title }}</p>
              <p class="mt-2 text-[15px] leading-relaxed text-body">{{ step.text }}</p>
              <div class="mt-4 flex gap-1.5" aria-hidden="true">
                <span v-for="(s, i) in steps" :key="i" class="h-1.5 rounded-full transition-[width,background-color] duration-300" :class="i === index ? 'w-6 bg-gold' : 'w-1.5 bg-line'" />
              </div>
              <div class="mt-4 flex items-center gap-2">
                <button type="button" class="h-9 rounded-xl px-2 text-[13px] font-semibold text-muted hover:text-ink" @click="skipAll">Lewati tur</button>
                <span class="flex-1" />
                <button v-if="index > 0" type="button" class="grid size-10 place-items-center rounded-xl border border-sand text-ink hover:bg-background" aria-label="Sebelumnya" @click="prev">
                  <AppIcon name="arrow-left" :size="16" />
                </button>
                <button type="button" class="btn-3d inline-flex h-10 items-center gap-1.5 rounded-xl bg-gold px-4 text-[14px] font-bold text-ink shadow-[0_4px_0_0_#c98a12]" @click="next">
                  {{ index === steps.length - 1 ? 'Mengerti' : 'Lanjut' }} <AppIcon v-if="index < steps.length - 1" name="arrow-right" :size="16" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.tour-enter-active,
.tour-leave-active {
  transition:
    opacity 0.4s ease,
    filter 0.4s ease;
}
.tour-enter-from,
.tour-leave-to {
  opacity: 0;
  filter: blur(6px);
}
.tour-card {
  animation: tour-in 0.45s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
}
@keyframes tour-in {
  from {
    opacity: 0;
    transform: translateY(8px);
    filter: blur(6px);
  }
}
</style>
