<script setup>
import { computed, ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BrandLogo from '@/components/ui/BrandLogo.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import RelayLane from '@/components/journey/RelayLane.vue'
import Pill from '@/components/kit/Pill.vue'
import Ring from '@/components/kit/Ring.vue'
import { DISCLAIMER } from '@/data/scholarships'

const mobileNav = ref(false)
const navLinks = [
  { label: 'Cara kerja', href: '#cara-kerja' },
  { label: 'Siklus', href: '#siklus' },
  { label: 'Cek kesiapan', href: '#cek-kesiapan' },
]
const previewLegs = [
  { key: 'a', title: 'Kenali diri', progress: 100, to: '/profiling/1' },
  { key: 'b', title: 'Profil diri', progress: 100, to: '/profiling/1' },
  { key: 'c', title: 'Jalur', progress: 60, to: '/profiling/1' },
  { key: 'd', title: 'Estafet', progress: 0, to: '/profiling/1' },
]
const fullExp = { situasi: 'x', tugas: 'x', aksi: 'x', hasil: 'x', pelajaran: 'x' }
const problems = [
  { title: 'Bingung mulai', icon: 'compass', cls: 'bg-coral-soft text-coral' },
  { title: 'Berkas diulang terus', icon: 'layers', cls: 'bg-sky-soft text-sky' },
  { title: 'Gagal sekali, berhenti', icon: 'alert-triangle', cls: 'bg-honey-soft text-honey' },
]
const legs = [
  { n: 1, title: 'Kenali diri', text: 'Cerita sekali, satu pertanyaan per layar', tone: 'bg-coral-soft', ink: 'text-coral-ink' },
  { n: 2, title: 'Profil diri', text: 'Satu profil untuk semua beasiswa', tone: 'bg-honey-soft', ink: 'text-honey-ink' },
  { n: 3, title: 'Jalur beasiswa', text: 'Sampai 5 beasiswa, sampai submit', tone: 'bg-sky-soft', ink: 'text-sky-ink' },
  { n: 4, title: 'Teruskan estafet', text: 'Yang lolos membimbing adik', tone: 'bg-leaf-soft', ink: 'text-leaf-ink' },
]
const cycle = [
  { title: 'Penerima KIP Kuliah', icon: 'graduation-cap', color: 'bg-sky' },
  { title: 'Dibimbing kakak', icon: 'users', color: 'bg-coral' },
  { title: 'Lolos beasiswa', icon: 'award', color: 'bg-leaf' },
  { title: 'Bimbing adik', icon: 'send', color: 'bg-gold' },
]
const quiz = [
  { q: 'Sudah punya daftar pengalaman?', options: [['Belum', 1], ['Di kepala saja', 2], ['Sudah ditulis', 3], ['Sudah pakai STAR', 4]] },
  { q: 'Tahu masalah yang ingin kamu bantu?', options: [['Belum', 1], ['Samar', 2], ['Tahu', 3], ['Ada rencananya', 4]] },
  { q: 'Tahu beasiswa lanjutan yang cocok?', options: [['Belum', 1], ['Namanya saja', 2], ['Tahu syaratnya', 3], ['Berkas sudah dicatat', 4]] },
]
const qi = ref(0)
const answers = ref([])
const done = computed(() => answers.value.length === quiz.length)
const score = computed(() => Math.round((answers.value.reduce((a, b) => a + b, 0) / (quiz.length * 4)) * 100))
const verdict = computed(() => (score.value >= 75 ? 'Tinggal merapikan' : score.value >= 50 ? 'Sudah di jalur' : 'Mulai dari kenali diri'))
function answer(v) {
  answers.value = [...answers.value, v]
  if (qi.value < quiz.length - 1) qi.value += 1
}
function restart() {
  answers.value = []
  qi.value = 0
}
</script>

<template>
  <div class="overflow-x-hidden bg-background">
    <header class="sticky top-0 z-40 border-b border-line bg-background/95 backdrop-blur-sm">
      <div class="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-6 lg:px-8">
        <RouterLink to="/" aria-label="ESTAFET"><BrandLogo /></RouterLink>
        <nav class="hidden flex-1 items-center gap-1 md:flex">
          <a v-for="l in navLinks" :key="l.href" :href="l.href" class="h-9 rounded-xl px-3 text-[14px] leading-9 font-semibold text-body hover:text-ink">{{ l.label }}</a>
        </nav>
        <div class="ml-auto hidden items-center gap-2 md:flex">
          <RouterLink to="/dashboard" class="h-9 rounded-xl px-3 text-[14px] leading-9 font-semibold text-body hover:text-ink">Masuk</RouterLink>
          <BaseButton to="/profiling/1" size="sm">Mulai gratis</BaseButton>
        </div>
        <button type="button" class="ml-auto grid size-10 place-items-center rounded-xl border border-line bg-white md:hidden" aria-label="Menu" @click="mobileNav = !mobileNav">
          <AppIcon :name="mobileNav ? 'x' : 'menu'" :size="18" />
        </button>
      </div>
      <div v-if="mobileNav" class="border-t border-line bg-white px-4 py-3 md:hidden">
        <a v-for="l in navLinks" :key="l.href" :href="l.href" class="block h-10 text-[15px] leading-10 font-semibold text-ink" @click="mobileNav = false">{{ l.label }}</a>
      </div>
    </header>

    <section class="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:px-8 lg:pt-16 lg:pb-24" data-tour="hero">
      <div class="rise">
        <Pill tone="navysoft" icon="graduation-cap">Untuk penerima KIP Kuliah</Pill>
        <h1 class="mt-5 text-[44px] leading-[1.04] font-bold tracking-[-0.02em] text-ink sm:text-[62px]">
          Kenali diri sekali. <span class="relative z-0 inline-block">Daftar banyak<span class="absolute bottom-1 left-0 -z-10 h-4 w-full rounded-full bg-gold/70" /></span> beasiswa.
        </h1>
        <p class="mt-5 max-w-md text-[18px] leading-relaxed text-body">Dari KIP Kuliah ke BU dan LPDP, lalu tongkatnya diteruskan ke adik tingkat.</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <BaseButton to="/profiling/1" size="lg" icon-right="arrow-right">Mulai gratis</BaseButton>
          <BaseButton href="#cara-kerja" size="lg" variant="outline">Cara kerja</BaseButton>
        </div>
      </div>

      <div class="relative h-[470px] sm:h-[500px]" data-tour="preview">
        <div class="rise rise-1 absolute top-0 right-0 left-6 rounded-[32px] bg-navy p-6 text-white sm:left-12">
          <p class="text-[13px] font-semibold text-white/60">Lintasan Rani</p>
          <div class="mt-4"><RelayLane :legs="previewLegs" :current="2" dark /></div>
        </div>
        <div class="rise rise-2 absolute top-[186px] left-0 w-[60%] rounded-[26px] bg-gold p-5 shadow-[0_8px_0_0_#c98a12]">
          <p class="text-[12px] font-bold text-honey-ink">Langkah berikutnya</p>
          <p class="mt-1 text-[19px] leading-tight font-bold text-ink">Tulis blok kontribusi</p>
          <div class="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full">
            <span v-for="(w, i) in [7, 13, 22, 22, 28, 8]" :key="i" :style="{ flexGrow: w, background: ['#F2994A', '#E2725B', '#D9A21B', '#2F8F6B', '#1E3658', '#fff'][i] }" />
          </div>
        </div>
        <div class="rise rise-3 absolute top-[226px] right-0 w-[42%] rounded-[24px] border border-line bg-white p-4">
          <StarlStrip :exp="fullExp" size="sm" />
          <p class="mt-2 text-[14px] font-bold text-ink">Kelas Kebun</p>
          <p class="text-[12px] text-muted">Jagoan · Volunteer</p>
        </div>
        <div class="rise rise-4 absolute right-4 bottom-0 left-8 overflow-hidden rounded-[26px] bg-white shadow-[0_12px_32px_-12px_rgba(90,61,0,0.25)] sm:left-20">
          <div class="flex items-center justify-between bg-tangerine px-5 py-3">
            <p class="text-[16px] font-bold text-ink">Beasiswa Unggulan</p>
            <Pill tone="navy">Sangat cocok</Pill>
          </div>
          <div class="flex items-center gap-3 border-t-2 border-dashed border-line px-5 py-3">
            <Ring :value="75" :size="44">6/8</Ring>
            <p class="num text-[14px] font-bold text-ink">15 minggu lagi</p>
            <span class="ml-auto grid size-9 place-items-center rounded-xl bg-gold"><AppIcon name="arrow-right" :size="16" /></span>
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
      <div class="grid gap-3 sm:grid-cols-3">
        <div v-for="p in problems" :key="p.title" class="flex items-center gap-4 rounded-[24px] border border-line bg-white p-5">
          <span class="grid size-12 shrink-0 place-items-center rounded-2xl" :class="p.cls"><AppIcon :name="p.icon" :size="22" :stroke-width="2" /></span>
          <p class="text-[17px] font-bold text-ink">{{ p.title }}</p>
        </div>
      </div>
    </section>

    <section id="cara-kerja" class="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8" data-tour="legs">
      <h2 class="text-[34px] leading-tight font-bold text-ink sm:text-[44px]">Empat etape, satu persiapan</h2>
      <div class="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div v-for="l in legs" :key="l.n" class="relative overflow-hidden rounded-[28px] p-6" :class="l.tone">
          <span class="absolute -top-3 right-3 text-[96px] leading-none font-bold opacity-15" :class="l.ink">{{ l.n }}</span>
          <p class="text-[13px] font-bold" :class="l.ink">Etape {{ l.n }}</p>
          <p class="mt-1 text-[22px] font-bold text-ink">{{ l.title }}</p>
          <p class="mt-2 text-[14px] text-ink/70">{{ l.text }}</p>
        </div>
      </div>
    </section>

    <section id="siklus" class="scroll-mt-20 bg-navy" data-tour="cycle">
      <div class="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
        <span class="baton" style="width: 40px; height: 10px; border-radius: 5px" />
        <h2 class="mt-5 max-w-2xl text-[34px] leading-tight font-bold text-white sm:text-[44px]">Satu yang lolos membuka jalan untuk yang berikutnya</h2>
        <ol class="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="(c, i) in cycle" :key="c.title" class="flex items-center gap-4 rounded-[24px] bg-white/6 p-5">
            <span class="grid size-14 shrink-0 place-items-center rounded-2xl text-white" :class="c.color"><AppIcon :name="c.icon" :size="24" :stroke-width="2" /></span>
            <div>
              <p class="num text-[12px] font-bold text-white/50">{{ i + 1 }}</p>
              <p class="text-[17px] font-bold text-white">{{ c.title }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <section id="cek-kesiapan" class="mx-auto grid max-w-[1200px] scroll-mt-20 items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
      <h2 class="text-[34px] leading-tight font-bold text-ink sm:text-[44px]">Cek kesiapanmu dalam 30 detik</h2>
      <div class="rounded-[28px] border border-line bg-white p-6">
        <template v-if="!done">
          <div class="flex gap-1.5"><span v-for="(x, i) in quiz" :key="i" class="h-2 flex-1 rounded-full" :class="i <= qi ? 'bg-gold' : 'bg-line'" /></div>
          <p class="mt-5 text-[22px] font-bold text-ink">{{ quiz[qi].q }}</p>
          <div class="mt-5 grid gap-2 sm:grid-cols-2">
            <button v-for="o in quiz[qi].options" :key="o[0]" type="button" class="btn-3d h-14 rounded-2xl border-2 border-line bg-white px-4 text-left text-[15px] font-bold text-ink shadow-[0_3px_0_0_#efe6d8] hover:border-gold" @click="answer(o[1])">{{ o[0] }}</button>
          </div>
        </template>
        <template v-else>
          <div class="flex items-center gap-4">
            <Ring :value="score" :size="80" :stroke="9">{{ score }}%</Ring>
            <p class="text-[26px] font-bold text-ink">{{ verdict }}</p>
          </div>
          <div class="mt-6 flex gap-2">
            <BaseButton to="/profiling/1" size="lg" icon-right="arrow-right">Mulai</BaseButton>
            <BaseButton variant="outline" size="lg" @click="restart">Ulangi</BaseButton>
          </div>
        </template>
      </div>
    </section>

    <footer class="bg-navy-dark">
      <div class="mx-auto flex max-w-[1200px] flex-wrap items-start justify-between gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div class="max-w-md">
          <BrandLogo dark />
          <p class="mt-3 text-[13px] leading-relaxed text-white/60">{{ DISCLAIMER }}</p>
        </div>
        <p class="text-[13px] text-white/60">Gagasan Kreatif Pilmapres · prototype</p>
      </div>
    </footer>
  </div>
</template>
