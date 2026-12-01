<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import WavyLine from '@/components/kit/WavyLine.vue'
import { FIVE_STEPS, MESSAGE } from '@/data/brand'
import { saveTour, tourState } from './tourState'

/** Cerita pembuka: 5 langkah ESTAFET dalam bahasa sederhana, sebelum masuk aplikasi. */
const route = useRoute()
const i = ref(0)
const dir = ref(1)
const total = FIVE_STEPS.length + 1
const step = computed(() => (i.value === 0 ? null : FIVE_STEPS[i.value - 1]))
const full = { situasi: 'x', tugas: 'x', aksi: 'x', hasil: 'x', pelajaran: 'x' }

onMounted(() => {
  if (!tourState.introSeen && route.name === 'dashboard') tourState.introOpen = true
})
watch(
  () => route.name,
  (n) => {
    if (!tourState.introSeen && n === 'dashboard') tourState.introOpen = true
  },
)
watch(
  () => tourState.introOpen,
  (o) => {
    if (o) i.value = 0
  },
)

function go(n) {
  dir.value = n > i.value ? 1 : -1
  i.value = n
}
function close() {
  tourState.introOpen = false
  tourState.introSeen = true
  saveTour()
}
function next() {
  if (i.value < total - 1) go(i.value + 1)
  else close()
}
function onKey(e) {
  if (!tourState.introOpen) return
  if (e.key === 'ArrowRight') next()
  if (e.key === 'ArrowLeft' && i.value > 0) go(i.value - 1)
  if (e.key === 'Escape') close()
}
onMounted(() => window.addEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="intro">
      <div v-if="tourState.introOpen" class="fixed inset-0 z-[90] grid place-items-center bg-[rgba(15,31,54,0.72)] p-4" role="dialog" aria-modal="true" aria-label="Cara kerja ESTAFET">
        <div class="relative w-full max-w-[560px] overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_-30px_rgba(15,31,54,0.6)]">
          <!-- Lintasan di atas: tongkat bergerak ke langkah aktif -->
          <div class="relative bg-navy px-6 pt-5 pb-6">
            <div class="flex items-center justify-between">
              <p class="text-[13px] font-semibold text-white/60">Cara kerja ESTAFET</p>
              <button type="button" class="h-8 rounded-lg px-2 text-[13px] font-semibold text-white/70 hover:text-white" @click="close">Lewati</button>
            </div>
            <div class="relative mt-5">
              <WavyLine :progress="(i / (total - 1)) * 100" track="rgba(255,255,255,0.2)" :waves="3" :amp="6" :width="4" />
              <div class="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
                <button
                  v-for="n in total"
                  :key="n"
                  type="button"
                  class="grid size-7 place-items-center rounded-full text-[11px] font-bold transition-[background-color,transform] duration-300"
                  :class="n - 1 === i ? 'scale-125 bg-gold text-ink' : n - 1 < i ? 'bg-white text-navy' : 'bg-navy-light text-white/70'"
                  :aria-label="`Langkah ${n - 1}`"
                  @click="go(n - 1)"
                >
                  <AppIcon v-if="n === 1" name="play" :size="10" :stroke-width="2.6" />
                  <template v-else>{{ n - 1 }}</template>
                </button>
              </div>
            </div>
          </div>

          <div class="relative h-[400px] overflow-hidden sm:h-[380px]">
            <Transition :name="dir > 0 ? 'slide-next' : 'slide-prev'">
              <!-- Pembuka -->
              <div v-if="i === 0" key="0" class="absolute inset-0 flex flex-col justify-center px-7">
                <span class="baton" style="width: 44px; height: 12px; border-radius: 6px" />
                <p class="mt-5 text-[30px] leading-[1.1] font-bold text-ink">{{ MESSAGE }}</p>
                <p class="mt-4 text-[16px] leading-relaxed text-body">
                  Anak muda dari keluarga terbatas bukan kurang mampu. Mereka <b class="text-ink">kalah waktu dan kalah akses</b>.
                  ESTAFET menyetarakannya dalam 5 langkah.
                </p>
              </div>

              <!-- Lima langkah -->
              <div v-else :key="i" class="absolute inset-0 grid grid-rows-[1fr_auto] px-7 pt-6 pb-2">
                <div class="grid place-items-center rounded-[24px]" :class="step.soft">
                  <!-- Ilustrasi kecil per langkah -->
                  <div v-if="step.key === 'profil'" class="flex flex-col items-center gap-3">
                    <StarlStrip :exp="full" />
                    <div class="flex gap-2">
                      <span v-for="(b, k) in ['BU', 'LPDP', 'Guru Daerah']" :key="b" class="pop inline-flex h-8 items-center rounded-full bg-white px-3 text-[13px] font-bold text-ink" :style="{ animationDelay: `${k * 0.12}s` }">{{ b }}</span>
                    </div>
                  </div>
                  <svg v-else-if="step.key === 'peta'" viewBox="0 0 220 120" class="w-56">
                    <path d="M20 100 C 60 100, 60 20, 110 60 S 170 20, 200 20" fill="none" stroke="#2F7FA8" stroke-width="4" stroke-dasharray="7 8" stroke-linecap="round" />
                    <circle cx="20" cy="100" r="13" fill="#1E3658" /><circle cx="110" cy="60" r="16" fill="#F8B638" /><circle cx="200" cy="20" r="13" fill="#fff" stroke="#2F7FA8" stroke-width="3" />
                    <text x="110" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="#1E3658">2</text>
                  </svg>
                  <div v-else-if="step.key === 'ai'" class="w-64 rounded-2xl bg-white p-4">
                    <p class="text-[11px] font-bold text-sky-ink">Draf dari ceritamu</p>
                    <span class="mt-2 block h-2.5 w-full rounded-full bg-surface-alt" /><span class="mt-1.5 block h-2.5 w-4/5 rounded-full bg-surface-alt" />
                    <div class="mt-3 flex gap-1.5"><span class="h-5 w-16 rounded-full bg-navy-soft" /><span class="h-5 w-12 rounded-full bg-navy-soft" /></div>
                  </div>
                  <div v-else-if="step.key === 'daftar'" class="relative h-28 w-60">
                    <div v-for="(t, k) in ['LPDP', 'Guru Daerah', 'BU']" :key="t" class="absolute inset-x-0 flex h-14 items-center justify-between rounded-2xl bg-white px-4 shadow-[0_4px_0_0_#ddf2e8]" :style="{ top: `${k * 22}px`, transform: `scale(${0.9 + k * 0.05})` }">
                      <span class="text-[14px] font-bold text-ink">{{ t }}</span>
                      <span class="grid size-6 place-items-center rounded-full bg-leaf text-white"><AppIcon name="check" :size="13" :stroke-width="3" /></span>
                    </div>
                  </div>
                  <div v-else class="flex items-center gap-3">
                    <span class="grid size-14 place-items-center rounded-full bg-navy text-[15px] font-bold text-white">Kak</span>
                    <span class="baton handoff" style="width: 40px; height: 12px; border-radius: 6px" />
                    <span class="grid size-14 place-items-center rounded-full bg-white text-[15px] font-bold text-navy">Dik</span>
                  </div>
                </div>
                <div class="py-5">
                  <p class="text-[13px] font-bold" :class="step.ink">Langkah {{ i }}</p>
                  <p class="mt-1 text-[24px] leading-tight font-bold text-ink">{{ step.title }}</p>
                  <p class="mt-2 text-[15px] leading-relaxed text-body">{{ step.line }}</p>
                </div>
              </div>
            </Transition>
          </div>

          <div class="flex items-center gap-2 px-7 pb-6">
            <button v-if="i > 0" type="button" class="grid size-12 place-items-center rounded-2xl border-2 border-line text-ink hover:bg-background" aria-label="Sebelumnya" @click="go(i - 1)">
              <AppIcon name="arrow-left" :size="18" />
            </button>
            <button type="button" class="btn-3d inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gold text-[16px] font-bold text-ink shadow-[0_4px_0_0_#c98a12]" @click="next">
              {{ i === 0 ? 'Lihat 5 langkahnya' : i === total - 1 ? 'Mulai jelajah' : 'Lanjut' }} <AppIcon name="arrow-right" :size="18" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.intro-enter-active,
.intro-leave-active {
  transition:
    opacity 0.45s ease,
    backdrop-filter 0.45s ease;
}
.intro-enter-active > div,
.intro-leave-active > div {
  transition: transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.intro-enter-from,
.intro-leave-to {
  opacity: 0;
}
.intro-enter-from > div {
  transform: translateY(24px) scale(0.97);
  filter: blur(8px);
}
.intro-enter-active > div {
  transition:
    transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1),
    filter 0.55s ease;
}
.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition:
    opacity 0.5s ease,
    transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1),
    filter 0.5s ease;
}
.slide-next-enter-from {
  opacity: 0;
  filter: blur(8px);
  transform: translateX(40px);
}
.slide-next-leave-to {
  opacity: 0;
  filter: blur(8px);
  transform: translateX(-40px);
}
.slide-prev-enter-from {
  opacity: 0;
  filter: blur(8px);
  transform: translateX(-40px);
}
.slide-prev-leave-to {
  opacity: 0;
  filter: blur(8px);
  transform: translateX(40px);
}
.handoff {
  animation: handoff 1.8s cubic-bezier(0.45, 0, 0.2, 1) infinite alternate;
}
@keyframes handoff {
  from {
    transform: translateX(-26px);
  }
  to {
    transform: translateX(26px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .handoff {
    animation: none;
  }
}
</style>
