<script setup>
import { computed, ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BrandLogo from '@/components/ui/BrandLogo.vue'
import RelayLane from '@/components/journey/RelayLane.vue'
import StarlStrip from '@/components/journey/StarlStrip.vue'
import { DISCLAIMER } from '@/data/scholarships'

const mobileNav = ref(false)

const navLinks = [
  { label: 'Cara kerja', href: '#cara-kerja' },
  { label: 'Siklus estafet', href: '#siklus' },
  { label: 'Cek kesiapan', href: '#cek-kesiapan' },
]

/** Data contoh untuk pratinjau produk di hero. */
const previewLegs = [
  { key: 'kenali', title: 'Kenali diri', note: 'Langkah 1-3', progress: 100, to: '/profiling/1' },
  { key: 'profil', title: 'Profil diri', note: 'Satu profil', progress: 100, to: '/profiling/1' },
  { key: 'jalur', title: 'Jalur beasiswa', note: 'Sampai submit', progress: 62, to: '/profiling/1' },
  { key: 'estafet', title: 'Teruskan estafet', note: 'Bimbing adik', progress: 0, to: '/profiling/1' },
]
const previewTracks = [
  { name: 'Beasiswa Unggulan', label: 'Sangat cocok', weeks: 15, progress: 75 },
  { name: 'LPDP Reguler', label: 'Cocok', weeks: 19, progress: 62 },
]
const previewExp = { situasi: 'x', tugas: 'x', aksi: 'x', hasil: 'x', pelajaran: '' }

const problems = [
  { title: 'Tidak tahu mulai dari mana', text: 'Tidak ada orang di rumah yang pernah mendaftar beasiswa, jadi tidak tahu beasiswa mana yang cocok.' },
  { title: 'Daftar satu per satu', text: 'Setiap beasiswa minta esai dan berkas yang mirip, tapi semuanya disiapkan ulang dari nol.' },
  { title: 'Gagal sekali, lalu berhenti', text: 'Semua harapan ditaruh di satu beasiswa. Saat belum lolos, tidak ada jalur berikutnya.' },
]

const legs = [
  {
    n: '1',
    title: 'Kenali diri',
    text: 'Ceritakan pengalamanmu satu pertanyaan per layar, pilih 3-6 jagoan, temukan peta diri dan arahmu. AI membantu hanya dari ceritamu sendiri.',
  },
  {
    n: '2',
    title: 'Profil diri',
    text: 'Semua jawaban menjadi satu profil yang bisa diatur per beasiswa dan diekspor. Tidak perlu menulis ulang.',
  },
  {
    n: '3',
    title: 'Jalur beasiswa',
    text: 'Sampai 5 jalur sekaligus. Berkas terisi otomatis, esai ditulis per blok, tes dijadwalkan mundur dari tanggal tutup.',
  },
  {
    n: '4',
    title: 'Teruskan estafet',
    text: 'Setelah lolos, kamu membimbing satu adik penerima KIP Kuliah sampai ia mendaftar.',
  },
]

const cycle = [
  { title: 'Penerima KIP Kuliah', note: 'Generasi pertama yang kuliah' },
  { title: 'Dibimbing kakak estafet', note: 'Alumni yang sudah lolos' },
  { title: 'Lolos beasiswa lanjutan', note: 'BU, LPDP, dan lainnya' },
  { title: 'Membimbing adik', note: 'Tongkat berpindah tangan' },
]

const quizQuestions = [
  {
    q: 'Saat ini kamu berada di posisi',
    options: [
      { label: 'Mahasiswa semester 1-4', score: 2 },
      { label: 'Mahasiswa semester 5 ke atas', score: 3 },
      { label: 'Fresh graduate', score: 3 },
      { label: 'Sudah bekerja', score: 2 },
    ],
  },
  {
    q: 'Sudah punya daftar pengalaman yang bisa diceritakan?',
    options: [
      { label: 'Belum terpikir', score: 1 },
      { label: 'Ada di kepala saja', score: 2 },
      { label: 'Sudah ditulis', score: 3 },
      { label: 'Sudah ditulis dengan STAR', score: 4 },
    ],
  },
  {
    q: 'Kamu tahu masalah apa yang ingin kamu bantu selesaikan?',
    options: [
      { label: 'Belum', score: 1 },
      { label: 'Samar-samar', score: 2 },
      { label: 'Tahu, belum ada rencana', score: 3 },
      { label: 'Tahu dan ada rencananya', score: 4 },
    ],
  },
  {
    q: 'Seberapa tahu kamu tentang beasiswa lanjutan yang cocok?',
    options: [
      { label: 'Belum tahu sama sekali', score: 1 },
      { label: 'Tahu nama beasiswanya saja', score: 2 },
      { label: 'Tahu syarat dan tanggalnya', score: 3 },
      { label: 'Sudah mencatat semua berkasnya', score: 4 },
    ],
  },
]

const quizIndex = ref(0)
const answers = ref([])
const quizDone = computed(() => answers.value.length === quizQuestions.length)
const currentQuestion = computed(() => quizQuestions[quizIndex.value] || null)
const quizScore = computed(() => {
  const total = answers.value.reduce((sum, value) => sum + value, 0)
  return Math.round((total / (quizQuestions.length * 4)) * 100)
})
const quizVerdict = computed(() => {
  if (quizScore.value >= 80) return 'Tinggal merapikan'
  if (quizScore.value >= 55) return 'Sudah di jalur'
  return 'Mulai dari mengenal diri'
})
const quizNote = computed(() => {
  if (quizScore.value >= 80) return 'Bahanmu sudah banyak. ESTAFET membantu menyatukannya jadi satu Profil Diri dan menyiapkan beberapa jalur sekaligus.'
  if (quizScore.value >= 55) return 'Beberapa bagian sudah ada. Lengkapi jejak pengalaman dan arahmu, lalu pilih jalur beasiswa.'
  return 'Tidak apa-apa. Langkah pertamanya hanya menceritakan pengalamanmu, satu pertanyaan per layar.'
})

function answerQuestion(score) {
  answers.value = [...answers.value, score]
  if (quizIndex.value < quizQuestions.length - 1) quizIndex.value += 1
}

function restartQuiz() {
  answers.value = []
  quizIndex.value = 0
}
</script>

<template>
  <div class="overflow-x-hidden bg-background">
    <!-- NAVBAR -->
    <header class="sticky top-0 z-40 border-b border-line bg-background/95">
      <div class="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-6 lg:px-8">
        <RouterLink to="/" aria-label="ESTAFET"><BrandLogo /></RouterLink>
        <nav class="hidden flex-1 items-center gap-1 md:flex">
          <a v-for="l in navLinks" :key="l.href" :href="l.href" class="h-9 rounded-lg px-3 text-[14px] leading-9 text-body transition-colors hover:text-ink">{{ l.label }}</a>
        </nav>
        <div class="ml-auto hidden items-center gap-2 md:flex">
          <RouterLink to="/dashboard" class="h-9 rounded-lg px-3 text-[14px] leading-9 text-body transition-colors hover:text-ink">Masuk</RouterLink>
          <BaseButton to="/profiling/1" size="sm">Mulai profiling</BaseButton>
        </div>
        <button
          type="button"
          class="ml-auto grid size-9 place-items-center rounded-lg border border-line bg-white text-ink md:hidden"
          :aria-expanded="mobileNav"
          aria-label="Menu"
          @click="mobileNav = !mobileNav"
        >
          <AppIcon :name="mobileNav ? 'x' : 'menu'" :size="18" />
        </button>
      </div>
      <div v-if="mobileNav" class="border-t border-line bg-white px-4 py-3 md:hidden">
        <a v-for="l in navLinks" :key="l.href" :href="l.href" class="block h-10 text-[15px] leading-10 text-ink" @click="mobileNav = false">{{ l.label }}</a>
        <BaseButton to="/profiling/1" block class="mt-2">Mulai profiling</BaseButton>
      </div>
    </header>

    <!-- HERO -->
    <section class="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:px-8 lg:pt-20 lg:pb-24">
      <div>
        <p class="inline-flex items-center gap-2 text-[14px] text-gold-deep"><span class="baton" /> Untuk penerima KIP Kuliah</p>
        <h1 class="font-display mt-5 text-[40px] leading-[1.05] font-medium tracking-[-0.02em] text-ink sm:text-[56px]">
          Dari KIP Kuliah ke beasiswa lanjutan, tanpa jalan sendirian
        </h1>
        <p class="mt-5 max-w-[36rem] text-[18px] leading-[1.6] text-body">
          Kenali dirimu sekali. ESTAFET mencocokkan dengan beasiswa yang paling cocok, menyiapkan berkas
          sampai kamu submit, lalu kamu meneruskan jalannya ke adik tingkat.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <BaseButton to="/profiling/1" size="lg" icon-right="arrow-right">Mulai profiling</BaseButton>
          <BaseButton href="#cara-kerja" size="lg" variant="outline">Lihat cara kerja</BaseButton>
        </div>
      </div>

      <!-- Pratinjau produk -->
      <div class="rounded-2xl border border-line bg-white p-2 shadow-[0_8px_24px_rgba(23,43,70,0.06)]">
        <div class="flex items-center gap-1.5 px-3 py-2">
          <span class="size-2.5 rounded-full bg-line" /><span class="size-2.5 rounded-full bg-line" /><span class="size-2.5 rounded-full bg-line" />
          <span class="ml-3 text-[12px] text-muted">ESTAFET · Beranda</span>
        </div>
        <div class="rounded-xl bg-background p-5 sm:p-6">
          <p class="text-[12px] text-muted">Senin, 1 Desember 2026</p>
          <p class="font-display mt-1 text-[22px] font-medium text-ink">Lintasan Rani</p>
          <div class="mt-4 rounded-xl border border-line bg-white p-4">
            <RelayLane :legs="previewLegs" :current="2" compact />
            <div class="mt-3 grid grid-cols-4 gap-3 text-[12px] text-muted">
              <span v-for="l in previewLegs" :key="l.key" class="truncate">{{ l.title }}</span>
            </div>
          </div>
          <div class="mt-3 grid gap-3 sm:grid-cols-[1.1fr_1fr]">
            <div class="rounded-xl bg-navy p-4 text-white">
              <p class="text-[12px] text-white/60">Langkah berikutnya</p>
              <p class="mt-1 text-[16px] font-medium text-white">Tulis blok Kontribusi</p>
              <p class="mt-1 text-[13px] text-white/70">Bahan dari rencana SMART-mu</p>
              <div class="mt-3 flex h-6 gap-0.5 overflow-hidden rounded-md">
                <span v-for="(w, i) in [7, 13, 22, 22, 28, 8]" :key="i" class="h-full" :class="i < 4 ? 'bg-white/80' : i === 4 ? 'bg-gold' : 'bg-white/20'" :style="{ flexGrow: w }" />
              </div>
            </div>
            <ul class="divide-y divide-line rounded-xl border border-line bg-white">
              <li v-for="t in previewTracks" :key="t.name" class="px-4 py-3">
                <p class="flex items-center justify-between gap-2 text-[14px] font-medium text-ink">
                  {{ t.name }} <span class="text-[12px] font-normal text-navy">{{ t.label }}</span>
                </p>
                <div class="mt-2 h-1.5 rounded-full bg-surface-alt"><div class="h-full rounded-full bg-navy" :style="{ width: `${t.progress}%` }" /></div>
                <p class="num mt-1 text-[12px] text-muted">{{ t.weeks }} minggu lagi</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- MASALAH -->
    <section class="border-y border-line bg-white">
      <div class="mx-auto grid max-w-[1200px] gap-8 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div v-for="(p, i) in problems" :key="p.title">
          <p class="num text-[13px] text-muted">0{{ i + 1 }}</p>
          <h2 class="mt-2 text-[18px] font-medium text-ink">{{ p.title }}</h2>
          <p class="mt-2 text-[15px] leading-relaxed text-body">{{ p.text }}</p>
        </div>
      </div>
    </section>

    <!-- CARA KERJA -->
    <section id="cara-kerja" class="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div class="max-w-2xl">
        <h2 class="font-display text-[32px] leading-[1.1] font-medium text-ink sm:text-[40px]">Empat etape, satu persiapan</h2>
        <p class="mt-4 text-[17px] leading-relaxed text-body">
          Kamu tidak perlu paham semua seluk-beluk beasiswa. Cukup kenali dirimu, ESTAFET yang membaca apa yang
          dicari tiap beasiswa dan mencocokkannya.
        </p>
      </div>
      <ol class="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <li v-for="(l, i) in legs" :key="l.n" class="card-surface flex flex-col p-5">
          <div class="flex items-center justify-between">
            <span class="num text-[14px] text-muted">Etape {{ l.n }}</span>
            <span v-if="i === 0" class="baton" />
          </div>
          <h3 class="mt-3 text-[18px] font-medium text-ink">{{ l.title }}</h3>
          <p class="mt-2 flex-1 text-[14px] leading-relaxed text-body">{{ l.text }}</p>
          <div class="mt-5 border-t border-line pt-4">
            <div v-if="i === 0" class="flex items-center justify-between">
              <span class="text-[13px] text-muted">Kelas Kebun Cibeureum</span>
              <StarlStrip :exp="previewExp" size="sm" />
            </div>
            <p v-else-if="i === 1" class="text-[13px] text-muted">
              <span class="text-ink">Kalimat arah.</span> Aku ingin anak desa tidak berhenti di SMA.
            </p>
            <div v-else-if="i === 2" class="flex h-5 gap-0.5 overflow-hidden rounded-md">
              <span v-for="(w, k) in [7, 13, 22, 22, 28, 8]" :key="k" :class="k < 3 ? 'bg-navy' : 'bg-surface-alt'" :style="{ flexGrow: w }" />
            </div>
            <p v-else class="flex items-center gap-2 text-[13px] text-muted"><AppIcon name="users" :size="15" /> 1 kakak, 1 adik per siklus</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- SIKLUS ESTAFET -->
    <section id="siklus" class="scroll-mt-20 bg-navy">
      <div class="mx-auto grid max-w-[1200px] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8 lg:py-24">
        <div>
          <span class="baton" />
          <h2 class="font-display mt-5 text-[32px] leading-[1.1] font-medium text-white sm:text-[40px]">Satu yang lolos membuka jalan untuk yang berikutnya</h2>
          <p class="mt-4 text-[17px] leading-relaxed text-white/75">
            Penerima KIP Kuliah sering jadi yang pertama di keluarganya. ESTAFET menjadikan setiap kelulusan
            beasiswa sebagai bimbingan untuk adik tingkat dari latar yang sama.
          </p>
        </div>
        <ol class="grid gap-3 sm:grid-cols-2">
          <li v-for="(c, i) in cycle" :key="c.title" class="rounded-xl border border-white/10 bg-white/5 p-5">
            <span
              class="num grid size-8 place-items-center rounded-full text-[13px] font-medium"
              :class="i === cycle.length - 1 ? 'bg-gold text-ink' : 'bg-white text-navy'"
              >{{ i + 1 }}</span
            >
            <p class="mt-4 text-[16px] font-medium text-white">{{ c.title }}</p>
            <p class="mt-1 text-[14px] text-white/65">{{ c.note }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- CEK KESIAPAN -->
    <section id="cek-kesiapan" class="mx-auto grid max-w-[1200px] scroll-mt-20 gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8 lg:py-24">
      <div>
        <h2 class="font-display text-[32px] leading-[1.1] font-medium text-ink sm:text-[40px]">Cek kesiapanmu</h2>
        <p class="mt-4 text-[17px] leading-relaxed text-body">Empat pertanyaan, kurang dari satu menit. Hasilnya menunjukkan dari mana kamu sebaiknya mulai.</p>
      </div>
      <div class="card-surface p-6 sm:p-7">
        <template v-if="!quizDone && currentQuestion">
          <p class="num text-[13px] text-muted">{{ quizIndex + 1 }} dari {{ quizQuestions.length }}</p>
          <p class="mt-2 text-[20px] font-medium text-ink">{{ currentQuestion.q }}</p>
          <div class="mt-5 grid gap-2 sm:grid-cols-2">
            <button
              v-for="opt in currentQuestion.options"
              :key="opt.label"
              type="button"
              class="h-12 rounded-[10px] border border-line bg-white px-4 text-left text-[15px] text-ink transition-colors hover:border-navy/40 hover:bg-background"
              @click="answerQuestion(opt.score)"
            >
              {{ opt.label }}
            </button>
          </div>
        </template>
        <template v-else>
          <p class="text-[13px] text-muted">Hasil</p>
          <p class="font-display mt-2 text-[28px] font-medium text-ink">{{ quizVerdict }}</p>
          <p class="mt-3 text-[15px] leading-relaxed text-body">{{ quizNote }}</p>
          <div class="mt-6 flex flex-wrap gap-2">
            <BaseButton to="/profiling/1" icon-right="arrow-right">Mulai profiling</BaseButton>
            <BaseButton variant="ghost" @click="restartQuiz">Ulangi</BaseButton>
          </div>
        </template>
      </div>
    </section>

    <!-- CTA -->
    <section class="border-t border-line bg-white">
      <div class="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6 lg:px-8">
        <div class="max-w-xl">
          <h2 class="font-display text-[28px] leading-tight font-medium text-ink">Tongkatnya sudah menunggu di garis start</h2>
          <p class="mt-2 text-[15px] text-body">Profiling 8 pertanyaan, lalu langsung lihat beasiswa yang cocok.</p>
        </div>
        <BaseButton to="/profiling/1" size="lg" icon-right="arrow-right">Mulai profiling</BaseButton>
      </div>
    </section>

    <!-- FOOTER -->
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
