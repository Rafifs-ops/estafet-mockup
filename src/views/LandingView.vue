<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/ui/BaseButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BrandLogo from '@/components/ui/BrandLogo.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import RelayLane from '@/components/journey/RelayLane.vue'
import Pill from '@/components/kit/Pill.vue'
import Ring from '@/components/kit/Ring.vue'
import CountUp from '@/components/kit/CountUp.vue'
import WavyLine from '@/components/kit/WavyLine.vue'
import { FACTS, FIVE_STEPS, MESSAGE, MESSAGE_SUB, VISION } from '@/data/brand'
import { DISCLAIMER } from '@/data/scholarships'
import { useProfileStore } from '@/stores/profile'

const router = useRouter()
const profile = useProfileStore()
const mobileNav = ref(false)
const navLinks = [
  { label: 'Masalah', href: '#masalah' },
  { label: '5 langkah', href: '#langkah' },
  { label: 'Bedanya', href: '#beda' },
]

/** Masuk langsung dengan akun demo Farhan, tanpa profiling. */
function tryDemo() {
  profile.finishProfiling()
  router.push('/dashboard')
}

const previewLegs = FIVE_STEPS.map((s, i) => ({ key: s.key, title: s.short, progress: [100, 100, 60, 0, 0][i], to: '/profiling/1' }))
const fullExp = { situasi: 'x', tugas: 'x', aksi: 'x', hasil: 'x', pelajaran: 'x' }

const problems = [
  { title: 'Info tercecer', text: 'Waktu habis untuk mencari yang cocok', icon: 'search', cls: 'bg-coral-soft text-coral' },
  { title: 'Mulai dari nol lagi', text: 'Berkas dan esai diulang tiap beasiswa', icon: 'refresh', cls: 'bg-sky-soft text-sky' },
  { title: 'Bimbingan mahal', text: 'Hanya yang mampu yang didampingi', icon: 'wallet', cls: 'bg-honey-soft text-honey' },
  { title: 'Gugur karena hal kecil', text: '20,4% gagal administrasi, terutama berkas dan esai', icon: 'alert-triangle', cls: 'bg-tangerine-soft text-tangerine' },
]

const compare = [
  ['Belajar per beasiswa, mulai dari nol', 'Satu kali persiapan, dipakai ulang untuk banyak beasiswa'],
  ['Pendampingan berbayar per sesi', 'Gratis bagi KIP Kuliah, dibayar dengan waktu'],
  ['Jumlah mentor terbatas', 'Mentor bertambah dari setiap yang lolos'],
  ['Tidak tahu gagal di mana', 'Dasbor terukur untuk pengguna'],
]

/* Jalur berkelok 5 langkah: tongkat bergerak mengikuti scroll */
const roadEl = ref(null)
const pathEl = ref(null)
const baton = ref({ x: 50, y: 0, p: 0 })
const ROAD_H = 1100
const nodesY = FIVE_STEPS.map((_, i) => 90 + i * 220)
const nodesX = [30, 70, 30, 70, 30]
const roadD = computed(() => {
  let d = `M 50 0 C 50 40, ${nodesX[0]} 40, ${nodesX[0]} ${nodesY[0]}`
  for (let i = 0; i < nodesY.length - 1; i++) {
    const my = (nodesY[i] + nodesY[i + 1]) / 2
    d += ` C ${nodesX[i]} ${my}, ${nodesX[i + 1]} ${my}, ${nodesX[i + 1]} ${nodesY[i + 1]}`
  }
  return d
})
let ticking = false
function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    const el = roadEl.value
    const path = pathEl.value
    if (!el || !path) return
    const r = el.getBoundingClientRect()
    const vh = window.innerHeight
    const p = Math.min(1, Math.max(0, (vh * 0.55 - r.top) / r.height))
    const len = path.getTotalLength()
    const pt = path.getPointAtLength(len * p)
    const prev = baton.value
    if (Math.abs(prev.y - pt.y) < 0.5 && Math.abs(prev.p - p) < 0.001) return
    baton.value = { x: pt.x, y: pt.y, p }
  })
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
const reached = (i) => baton.value.y >= nodesY[i] - 20
</script>

<template>
  <div class="overflow-x-hidden bg-background">
    <header class="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
      <div class="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-6 lg:px-8">
        <RouterLink to="/" aria-label="ESTAFET"><BrandLogo /></RouterLink>
        <nav class="hidden flex-1 items-center gap-1 md:flex">
          <a v-for="l in navLinks" :key="l.href" :href="l.href" class="h-9 rounded-xl px-3 text-[14px] leading-9 font-semibold text-body transition-colors hover:text-ink">{{ l.label }}</a>
        </nav>
        <BaseButton class="ml-auto hidden md:inline-flex" size="sm" icon-right="arrow-right" @click="tryDemo">Coba prototype</BaseButton>
        <button type="button" class="ml-auto grid size-10 place-items-center rounded-xl border border-line bg-white md:hidden" aria-label="Menu" @click="mobileNav = !mobileNav">
          <AppIcon :name="mobileNav ? 'x' : 'menu'" :size="18" />
        </button>
      </div>
      <div v-if="mobileNav" class="border-t border-line bg-white px-4 py-3 md:hidden">
        <a v-for="l in navLinks" :key="l.href" :href="l.href" class="block h-10 text-[15px] leading-10 font-semibold text-ink" @click="mobileNav = false">{{ l.label }}</a>
        <BaseButton block class="mt-2" @click="tryDemo">Coba prototype</BaseButton>
      </div>
    </header>

    <!-- HERO: satu pesan -->
    <section class="relative mx-auto grid max-w-[1200px] items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[1fr_1fr] lg:px-8 lg:pt-20">
      <div>
        <div class="rise"><Pill tone="navysoft" icon="graduation-cap">Untuk mahasiswa KIP Kuliah</Pill></div>
        <h1 class="rise rise-1 mt-6 text-[44px] leading-[1.04] font-bold tracking-[-0.025em] text-ink sm:text-[64px]">
          Sekali siap untuk
          <span class="relative z-0 inline-block">banyak beasiswa.<svg class="absolute -bottom-2 left-0 -z-10 h-5 w-full" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 12 C 40 2, 70 20, 100 10 S 160 2, 198 12" fill="none" stroke="#F8B638" stroke-width="9" stroke-linecap="round" class="draw" /></svg></span>
          <span class="mt-2 block text-[0.62em] text-navy-light">Gratis bagi KIP Kuliah.</span>
        </h1>
        <p class="rise rise-2 mt-6 max-w-md text-[18px] leading-relaxed text-body">{{ MESSAGE_SUB }}</p>
        <div class="rise rise-3 mt-8 flex flex-wrap gap-3">
          <span v-magnet class="inline-block"><BaseButton size="lg" icon-right="arrow-right" @click="tryDemo">Coba prototype</BaseButton></span>
          <BaseButton href="#langkah" size="lg" variant="outline">Lihat 5 langkah</BaseButton>
        </div>
        <p class="rise rise-4 mt-4 text-[13px] text-muted">Masuk sebagai akun demo Farhan. Tidak perlu daftar.</p>
      </div>

      <!-- Komposisi produk, bergerak halus mengikuti mouse -->
      <div class="relative h-[470px] sm:h-[500px]" aria-hidden="true">
        <div v-parallax="10" class="rise rise-1 absolute top-0 right-0 left-6 rounded-[32px] bg-navy p-6 text-white sm:left-10">
          <p class="text-[13px] font-semibold text-white/60">Lintasan Farhan</p>
          <div class="mt-4"><RelayLane :legs="previewLegs" :current="2" dark /></div>
        </div>
        <div v-parallax="22" class="rise rise-2 absolute top-[190px] left-0 w-[58%] rounded-[26px] bg-gold p-5 shadow-[0_8px_0_0_#c98a12]">
          <p class="text-[12px] font-bold text-honey-ink">Langkah berikutnya</p>
          <p class="mt-1 text-[19px] leading-tight font-bold text-ink">Tulis blok kontribusi</p>
          <div class="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full">
            <span v-for="(w, i) in [7, 13, 22, 22, 28, 8]" :key="i" :style="{ flexGrow: w, background: ['#F2994A', '#E2725B', '#D9A21B', '#2F8F6B', '#1E3658', '#fff'][i] }" />
          </div>
        </div>
        <div v-parallax="16" class="rise rise-3 absolute top-[232px] right-0 w-[44%] rounded-[24px] border border-line bg-white p-4">
          <StarlStrip :exp="fullExp" size="sm" />
          <p class="mt-2 text-[14px] font-bold text-ink">Kelas Kebun</p>
          <p class="text-[12px] text-muted">Jagoan · dipakai ulang</p>
        </div>
        <div v-parallax="6" class="rise rise-4 absolute right-4 bottom-0 left-8 overflow-hidden rounded-[26px] bg-white shadow-[0_12px_32px_-12px_rgba(90,61,0,0.25)] sm:left-16">
          <div class="flex items-center justify-between bg-tangerine px-5 py-3">
            <p class="text-[16px] font-bold text-ink">Beasiswa Unggulan</p>
            <Pill tone="navy">Sangat cocok</Pill>
          </div>
          <div class="flex items-center gap-3 border-t-2 border-dashed border-line px-5 py-3">
            <Ring :value="75" :size="44">6/8</Ring>
            <p class="num text-[14px] font-bold text-ink">+2 beasiswa lain, berkas sama</p>
          </div>
        </div>
      </div>
    </section>

    <!-- MASALAH -->
    <section id="masalah" class="scroll-mt-16 bg-navy">
      <div class="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="(f, i) in FACTS" :key="f.label" v-reveal="i" class="rounded-[26px] bg-white/6 p-6">
            <p class="text-[40px] leading-none font-bold text-gold"><CountUp :value="f.value" :decimals="f.decimals || 0" :prefix="f.prefix || ''" :suffix="f.suffix || ''" /></p>
            <p class="mt-3 text-[15px] font-semibold text-white">{{ f.label }}</p>
            <p class="mt-2 text-[11px] text-white/45">{{ f.source }}</p>
          </div>
        </div>
        <p v-reveal class="mt-14 max-w-3xl text-[30px] leading-tight font-bold text-white sm:text-[40px]">
          Mereka bukan kurang mampu. Mereka <span class="text-gold">kalah waktu dan kalah akses.</span>
        </p>
        <div class="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="(p, i) in problems" :key="p.title" v-reveal="i" v-tilt class="rounded-[24px] bg-white p-5">
            <span class="grid size-11 place-items-center rounded-2xl" :class="p.cls"><AppIcon :name="p.icon" :size="20" :stroke-width="2" /></span>
            <p class="mt-4 text-[17px] font-bold text-ink">{{ p.title }}</p>
            <p class="mt-1 text-[13px] text-muted">{{ p.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 5 LANGKAH: jalur berkelok, tongkat mengikuti scroll -->
    <section id="langkah" class="mx-auto max-w-[1100px] scroll-mt-16 px-4 py-24 sm:px-6 lg:px-8">
      <div v-reveal class="text-center">
        <p class="text-[14px] font-bold text-gold-deep">Cara kerja</p>
        <h2 class="mt-2 text-[36px] leading-tight font-bold text-ink sm:text-[48px]">Lima langkah, satu lintasan</h2>
      </div>

      <div ref="roadEl" class="relative mt-14 hidden md:block" :style="{ height: `${ROAD_H}px` }">
        <svg class="absolute inset-0 h-full w-full" :viewBox="`0 0 100 ${ROAD_H}`" preserveAspectRatio="none" aria-hidden="true">
          <path ref="pathEl" :d="roadD" fill="none" stroke="#E6D9C5" stroke-width="4" stroke-dasharray="9 11" stroke-linecap="round" vector-effect="non-scaling-stroke" />
          <path :d="roadD" fill="none" stroke="#1E3658" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke" pathLength="100" stroke-dasharray="100 100" :stroke-dashoffset="100 - baton.p * 100" />
        </svg>
        <!-- Tongkat -->
        <span class="absolute top-0 left-0 z-10 h-0 w-full will-change-transform" :style="{ transform: `translate3d(0, ${baton.y}px, 0)` }">
          <span class="absolute -translate-x-1/2 -translate-y-1/2" :style="{ left: `${baton.x}%` }">
          <span class="block h-4 w-11 rounded-full bg-gold shadow-[0_3px_0_0_#c98a12] ring-4 ring-white" />
          </span>
        </span>
        <div v-for="(s, i) in FIVE_STEPS" :key="s.key">
          <span
            class="absolute grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white transition-[scale,box-shadow,opacity] duration-700 ease-out"
            :class="reached(i) ? 'scale-110 shadow-[0_0_0_8px_rgba(248,182,56,0.25)]' : 'scale-90 opacity-70'"
            :style="{ left: `${nodesX[i]}%`, top: `${nodesY[i]}px`, background: s.color }"
          >
            <AppIcon :name="s.icon" :size="24" :stroke-width="2" />
          </span>
          <div
            class="absolute w-[38%] -translate-y-1/2 rounded-[26px] border border-line bg-white p-6 transition-[opacity,filter,scale] duration-[900ms] ease-out"
            :class="reached(i) ? 'scale-100 opacity-100 blur-0' : 'scale-[0.97] opacity-30 blur-[3px]'"
            :style="nodesX[i] < 50 ? { left: `calc(${nodesX[i]}% + 48px)`, top: `${nodesY[i]}px` } : { right: `calc(${100 - nodesX[i]}% + 48px)`, top: `${nodesY[i]}px` }"
          >
            <p class="text-[13px] font-bold" :class="s.ink">Langkah {{ i + 1 }}</p>
            <p class="mt-1 text-[24px] leading-tight font-bold text-ink">{{ s.title }}</p>
            <p class="mt-2 text-[15px] leading-relaxed text-body">{{ s.line }}</p>
          </div>
        </div>
      </div>

      <!-- Versi HP -->
      <ol class="relative mt-10 space-y-4 md:hidden">
        <div class="absolute top-6 bottom-6 left-[19px]"><WavyLine vertical :progress="100" color="#1E3658" :waves="6" :amp="4" /></div>
        <li v-for="(s, i) in FIVE_STEPS" :key="s.key" v-reveal="i" class="relative flex gap-4">
          <span class="relative z-10 grid size-12 shrink-0 place-items-center rounded-full text-white" :style="{ background: s.color }"><AppIcon :name="s.icon" :size="20" :stroke-width="2" /></span>
          <div class="rounded-[22px] border border-line bg-white p-4">
            <p class="text-[12px] font-bold" :class="s.ink">Langkah {{ i + 1 }}</p>
            <p class="text-[19px] font-bold text-ink">{{ s.title }}</p>
            <p class="mt-1 text-[14px] text-body">{{ s.line }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- BEDANYA -->
    <section id="beda" class="scroll-mt-16 bg-white">
      <div class="mx-auto max-w-[1100px] px-4 py-24 sm:px-6 lg:px-8">
        <h2 v-reveal class="text-[36px] leading-tight font-bold text-ink sm:text-[48px]">Kenapa ESTAFET berbeda</h2>
        <div class="mt-10 space-y-3">
          <div v-for="(c, i) in compare" :key="i" v-reveal="i" class="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div class="rounded-[20px] bg-surface-alt px-5 py-4 text-[15px] text-muted line-through decoration-sand">{{ c[0] }}</div>
            <span class="mx-auto grid size-10 place-items-center rounded-full bg-gold text-ink"><AppIcon name="arrow-right" :size="18" :stroke-width="2.4" /></span>
            <div class="rounded-[20px] bg-leaf-soft px-5 py-4 text-[16px] font-bold text-leaf-ink">{{ c[1] }}</div>
          </div>
        </div>
        <div v-reveal class="mt-8 flex items-center gap-4 rounded-[26px] bg-navy p-6 text-white">
          <span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold text-ink"><AppIcon name="refresh" :size="22" :stroke-width="2.2" /></span>
          <p class="text-[20px] font-bold">Makin banyak yang lolos, makin banyak yang membimbing.</p>
        </div>
      </div>
    </section>

    <!-- VISI -->
    <section class="relative overflow-hidden">
      <div class="mx-auto max-w-[1100px] px-4 py-28 text-center sm:px-6 lg:px-8">
        <span v-reveal class="baton" style="width: 56px; height: 14px; border-radius: 7px" />
        <p v-reveal="1" class="mx-auto mt-8 max-w-3xl text-[34px] leading-tight font-bold text-ink sm:text-[46px]">{{ VISION }}</p>
        <div v-reveal="2" class="mt-10 flex justify-center">
          <span v-magnet class="inline-block"><BaseButton size="lg" icon-right="arrow-right" @click="tryDemo">Coba prototype</BaseButton></span>
        </div>
      </div>
    </section>

    <footer class="bg-navy-dark">
      <div class="mx-auto flex max-w-[1200px] flex-wrap items-start justify-between gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div class="max-w-md">
          <BrandLogo dark />
          <p class="mt-2 text-[14px] font-bold text-gold">{{ MESSAGE }}</p>
          <p class="mt-3 text-[12px] leading-relaxed text-white/55">{{ DISCLAIMER }}</p>
        </div>
        <p class="text-[13px] text-white/60">Gagasan Kreatif Pilmapres · Farhan Ar-Raziq · FEB UNJ</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.draw {
  stroke-dasharray: 260;
  stroke-dashoffset: 260;
  animation: draw 1.2s 0.5s cubic-bezier(0.6, 0, 0.2, 1) forwards;
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .draw {
    animation: none;
    stroke-dashoffset: 0;
  }
}
</style>
