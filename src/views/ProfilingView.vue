<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import { PROFILE_STEPS, useProfileStore } from '@/stores/profile'
import { user } from '@/data/user'
import { MESSAGE } from '@/data/brand'
import { play } from '@/sfx/sfx'

const route = useRoute()
const router = useRouter()
const profile = useProfileStore()
const form = computed(() => profile.form)

/* Pertanyaan ditulis seperti obrolan, satu hal per layar. Jawaban demo sudah terisi. */
const ASK = {
  1: 'Sekarang kamu sedang di jenjang apa?',
  2: 'Berapa usiamu sekarang?',
  3: 'IPK atau rata-rata nilaimu kira-kira berapa?',
  4: 'Kamu dari jalur afirmasi atau punya SKTM?',
  5: 'Mau lanjut ke jenjang apa?',
  6: 'Mau belajar di mana?',
  7: 'Bidang apa yang paling kamu minati?',
  8: 'Terakhir, nomor WhatsApp untuk pengingat deadline.',
}
const WHY = {
  2: 'Beberapa beasiswa punya batas usia.',
  3: 'Geser saja. Boleh perkiraan.',
  4: 'Membuka beasiswa khusus afirmasi.',
  8: 'Hanya untuk pengingat. Tidak dibagikan.',
}

const OPTIONS = {
  1: [
    { v: 'SMA', icon: 'book' },
    { v: 'SMK', icon: 'briefcase' },
    { v: 'D3', icon: 'book-open' },
    { v: 'D4', icon: 'layers' },
    { v: 'S1', icon: 'graduation-cap' },
    { v: 'S2', icon: 'award' },
  ],
  4: [
    { v: 'ya', label: 'Ya, saya punya', sub: 'Penerima bantuan afirmasi atau SKTM', icon: 'shield' },
    { v: 'tidak', label: 'Belum atau tidak ada', sub: 'Tetap bisa lanjut', icon: 'circle' },
  ],
  5: [
    { v: 'S1', label: 'S1', sub: 'Sarjana', icon: 'book-open' },
    { v: 'S2', label: 'S2', sub: 'Magister', icon: 'graduation-cap' },
    { v: 'S3', label: 'S3', sub: 'Doktoral', icon: 'award' },
  ],
  6: [
    { v: 'Dalam Negeri', label: 'Dalam negeri', sub: 'Kampus di Indonesia', icon: 'map-pin' },
    { v: 'Luar Negeri', label: 'Luar negeri', sub: 'Kampus di luar Indonesia', icon: 'globe' },
  ],
  7: [
    { v: 'Pendidikan', icon: 'book-open' },
    { v: 'Teknologi', icon: 'layers' },
    { v: 'Bisnis', icon: 'briefcase' },
    { v: 'Kesehatan', icon: 'shield' },
    { v: 'Sosial & Humaniora', icon: 'users' },
    { v: 'Engineering', icon: 'target' },
    { v: 'Seni & Desain', icon: 'pen' },
    { v: 'Pertanian', icon: 'map-pin' },
  ],
}
const SQUIGGLES = [
  { d: 'M5 60 C 50 10, 90 110, 140 60 S 230 10, 295 60', cls: 'text-sky/45', style: 'top:10%;left:-30px;width:280px' },
  { d: 'M5 70 C 40 20, 70 20, 90 60 C 110 100, 150 100, 170 50 C 190 0, 240 40, 295 30', cls: 'text-leaf/40', style: 'top:44%;left:-40px;width:260px' },
  { d: 'M5 50 C 60 100, 110 0, 160 50 S 250 100, 295 40', cls: 'text-gold/60', style: 'top:20%;right:-30px;width:280px' },
  { d: 'M5 40 C 30 100, 90 100, 110 60 C 130 20, 170 10, 200 50 S 270 90, 295 70', cls: 'text-coral/40', style: 'bottom:12%;right:-20px;width:260px' },
  { d: 'M5 60 C 70 0, 120 120, 200 50 S 270 30, 295 70', cls: 'text-sky/35', style: 'bottom:8%;left:2%;width:220px' },
]
const KEY = { 1: 'level', 4: 'sktm', 5: 'target', 6: 'location', 7: 'field' }

const intro = computed(() => route.params.step === 'mulai')
const current = computed(() => {
  const n = Number(route.params.step)
  return Number.isFinite(n) ? Math.min(PROFILE_STEPS.length, Math.max(1, Math.trunc(n))) : 1
})
const total = PROFILE_STEPS.length
const progress = computed(() => (intro.value ? 0 : (current.value - (building.value ? 0 : 1)) / total + (building.value ? 0 : 0.5 / total)))
const canContinue = computed(() => profile.isCompleteAnswer(current.value))

/* arah animasi */
const dir = ref('fwd')
watch(
  () => route.params.step,
  (n, o) => {
    dir.value = Number(n) < Number(o) ? 'back' : 'fwd'
    typed.value = 0
    typeQuestion()
  },
)

/* Pertanyaan muncul kata demi kata */
const words = computed(() => (intro.value ? [] : ASK[current.value].split(' ')))
const typed = ref(0)
let typer = 0
function typeQuestion() {
  clearInterval(typer)
  typed.value = 0
  typer = setInterval(() => {
    typed.value += 1
    if (typed.value >= words.value.length) clearInterval(typer)
  }, 55)
}
onMounted(typeQuestion)

function go(n) {
  router.push(`/profiling/${n}`)
}
function next() {
  if (!canContinue.value) return
  if (current.value === total) return build()
  play('next')
  go(current.value + 1)
}
function back() {
  if (intro.value) return router.push('/')
  play('back')
  if (current.value <= 1) return router.push('/profiling/mulai')
  go(current.value - 1)
}
let auto = 0
function choose(stepN, value) {
  profile.setAnswer(KEY[stepN], value)
  play('select')
  clearTimeout(auto)
  auto = setTimeout(next, 420)
}
function skip() {
  play('skip')
  profile.finishProfiling()
  router.push('/dashboard')
}

/* angka */
function bumpAge(d) {
  const v = Math.min(60, Math.max(14, Number(form.value.age || 21) + d))
  profile.setAnswer('age', String(v))
  play('toggle')
}
const gpaNum = computed({
  get: () => Number(form.value.gpa || 3.5),
  set: (v) => profile.setAnswer('gpa', Number(v).toFixed(2)),
})
let gpaTick = 0
function onGpa(e) {
  gpaNum.value = e.target.value
  const now = performance.now()
  if (now - gpaTick > 70) {
    play('toggle')
    gpaTick = now
  }
}
const gpaLabel = computed(() => (gpaNum.value >= 3.5 ? 'Sangat baik' : gpaNum.value >= 3 ? 'Baik' : 'Cukup'))

/* Menyusun rekomendasi */
const building = ref(false)
const built = ref(0)
const BUILD_LINES = ['Mencocokkan 6 beasiswa dengan profilmu', 'Menyusun peta persiapan', 'Menyiapkan berkas yang bisa dipakai ulang']
function build() {
  if (!profile.finishProfiling()) return
  building.value = true
  play('next')
  BUILD_LINES.forEach((_, i) =>
    setTimeout(() => {
      built.value = i + 1
      play('check')
    }, 650 + i * 650),
  )
  setTimeout(() => {
    play('success')
    router.push('/rekomendasi')
  }, 650 + BUILD_LINES.length * 650 + 500)
}

function onKey(e) {
  if (e.key === 'Enter' && !building.value) intro.value ? start() : next()
}
function start() {
  play('next')
  go(1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearInterval(typer)
  clearTimeout(auto)
})
</script>

<template>
  <div class="relative min-h-screen overflow-hidden bg-[#f8f6f1]">
    <!-- Hiasan garis lembut di kedua sisi -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <span class="absolute -top-24 -left-24 size-[420px] rounded-full bg-sky/15 blur-3xl" />
      <span class="absolute -right-24 bottom-0 size-[420px] rounded-full bg-gold/20 blur-3xl" />
      <svg v-for="(s, i) in SQUIGGLES" :key="i" viewBox="0 0 300 120" fill="none" class="absolute hidden md:block" :class="[s.cls, i % 2 ? 'float-b' : 'float-a']" :style="s.style">
        <path :d="s.d" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
      </svg>
    </div>

    <div class="relative mx-auto flex min-h-screen max-w-[540px] flex-col bg-white/70 px-5 shadow-[0_0_80px_-40px_rgba(30,54,88,0.35)] backdrop-blur-xl sm:px-8">
      <!-- Bar atas -->
      <div class="flex items-center gap-3 pt-6">
        <button type="button" data-sfx="none" class="grid size-9 shrink-0 place-items-center rounded-full text-ink hover:bg-surface-alt" aria-label="Kembali" @click="back">
          <AppIcon name="chevron-left" :size="20" />
        </button>
        <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-alt" role="progressbar" :aria-valuenow="Math.round(progress * 100)" aria-label="Progres profiling">
          <div class="h-full rounded-full bg-gradient-to-r from-sky via-leaf to-gold transition-[width] duration-700 ease-out" :style="{ width: `${Math.max(4, progress * 100)}%` }" />
        </div>
        <SoundToggle compact class="!size-8 !border-0 !bg-transparent" />
        <button v-if="!building" type="button" data-sfx="none" class="h-8 shrink-0 rounded-full px-3 text-[13px] font-semibold text-muted hover:bg-surface-alt hover:text-ink" @click="skip">
          Lewati
        </button>
      </div>

      <div class="flex flex-1 flex-col justify-center py-8">
        <Transition :name="`q-${dir}`" mode="out-in">
          <!-- PEMBUKA -->
          <div v-if="intro" key="intro" class="text-center">
            <div class="relative mx-auto grid size-28 place-items-center">
              <span class="pulse-ring absolute inset-0 rounded-full bg-gold/30" />
              <span class="relative grid size-24 place-items-center rounded-full bg-gold shadow-[0_14px_30px_-12px_rgba(154,106,8,0.6)]">
                <span class="baton rotate-[-28deg]" style="width: 46px; height: 12px; border-radius: 6px; background: #1e3658" />
              </span>
              <span class="bubble absolute -top-6 left-1/2 -translate-x-1/2 rounded-2xl border border-line bg-white px-3.5 py-1.5 text-[14px] font-semibold whitespace-nowrap text-ink shadow-sm">
                Halo, {{ user.name.split(' ')[0] }}!
              </span>
            </div>
            <h1 class="balance mt-8 text-[30px] leading-[1.12] font-bold text-ink sm:text-[34px]">Kenalan sebentar, lalu kami susun peta beasiswamu.</h1>
            <p class="mt-3 text-[15px] text-body">8 pertanyaan singkat. Jawaban sudah kami isi dari akun demo, tinggal tekan lanjut.</p>
            <p class="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-light px-3.5 py-1.5 text-[13px] font-semibold text-gold-deep"><span class="baton" />{{ MESSAGE }}</p>
          </div>

          <!-- MENYUSUN -->
          <div v-else-if="building" key="build" class="text-center">
            <div class="relative mx-auto size-24">
              <svg viewBox="0 0 100 100" class="size-24 -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#efe6d8" stroke-width="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="#f8b638" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="100" :stroke-dashoffset="100 - (built / BUILD_LINES.length) * 100" class="transition-[stroke-dashoffset] duration-500" />
              </svg>
              <span class="absolute inset-0 grid place-items-center text-gold-deep"><AppIcon name="sparkles" :size="28" /></span>
            </div>
            <h1 class="mt-6 text-[26px] font-bold text-ink">Menyusun peta beasiswamu</h1>
            <ul class="mx-auto mt-6 max-w-sm space-y-2.5 text-left">
              <li v-for="(l, i) in BUILD_LINES" :key="l" class="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 transition-all duration-500" :class="built > i ? 'opacity-100' : 'translate-y-1 opacity-40 blur-[1px]'">
                <span class="grid size-6 shrink-0 place-items-center rounded-full transition-colors" :class="built > i ? 'bg-leaf text-white' : 'bg-surface-alt text-muted'">
                  <AppIcon :name="built > i ? 'check' : 'loader'" :size="13" :stroke-width="2.6" :class="built > i ? '' : 'animate-spin'" />
                </span>
                <span class="text-[14px] font-semibold text-ink">{{ l }}</span>
              </li>
            </ul>
          </div>

          <!-- PERTANYAAN -->
          <div v-else :key="current">
            <div class="flex items-end gap-3">
              <span class="grid size-12 shrink-0 place-items-center rounded-full bg-gold shadow-[0_8px_18px_-10px_rgba(154,106,8,0.7)]">
                <span class="baton rotate-[-28deg]" style="width: 24px; height: 7px; background: #1e3658" />
              </span>
              <div class="relative min-w-0 flex-1 rounded-[22px] rounded-bl-md border border-line bg-white px-4 py-3.5 shadow-[0_6px_20px_-14px_rgba(30,54,88,0.35)]">
                <p class="text-[19px] leading-snug font-semibold text-ink sm:text-[20px]" :aria-label="ASK[current]">
                  <span v-for="(w, i) in words" :key="i" class="word" :class="i < typed ? 'is-on' : ''">{{ w }}</span>
                </p>
              </div>
            </div>
            <p v-if="WHY[current]" class="mt-2.5 ml-[60px] text-[13px] text-muted">{{ WHY[current] }}</p>

            <div class="mt-6">
              <!-- Pilihan grid kecil -->
              <div v-if="current === 1 || current === 7" class="grid grid-cols-2 gap-2.5">
                <button
                  v-for="(o, i) in OPTIONS[current]"
                  :key="o.v"
                  type="button"
                  data-sfx="none"
                  class="opt flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left"
                  :class="form[KEY[current]] === o.v ? 'is-sel border-gold bg-gold-light/60' : 'border-line bg-white hover:border-gold/60'"
                  :style="{ '--i': i }"
                  @click="choose(current, o.v)"
                >
                  <span class="grid size-9 shrink-0 place-items-center rounded-xl" :class="form[KEY[current]] === o.v ? 'bg-gold text-ink' : 'bg-surface-alt text-navy'"><AppIcon :name="o.icon" :size="17" /></span>
                  <span class="min-w-0 flex-1 text-[15px] leading-tight font-semibold text-ink">{{ o.v }}</span>
                  <span v-if="form[KEY[current]] === o.v" class="tick grid size-5 place-items-center rounded-full bg-leaf text-white"><AppIcon name="check" :size="11" :stroke-width="3" /></span>
                </button>
              </div>

              <!-- Pilihan baris -->
              <div v-else-if="OPTIONS[current]" class="space-y-2.5">
                <button
                  v-for="(o, i) in OPTIONS[current]"
                  :key="o.v"
                  type="button"
                  data-sfx="none"
                  class="opt flex w-full items-center gap-3.5 rounded-[20px] border-2 px-4 py-4 text-left"
                  :class="form[KEY[current]] === o.v ? 'is-sel border-gold bg-gold-light/60' : 'border-line bg-white hover:border-gold/60'"
                  :style="{ '--i': i }"
                  @click="choose(current, o.v)"
                >
                  <span class="grid size-11 shrink-0 place-items-center rounded-2xl" :class="form[KEY[current]] === o.v ? 'bg-gold text-ink' : 'bg-surface-alt text-navy'"><AppIcon :name="o.icon" :size="20" /></span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[16px] font-semibold text-ink">{{ o.label }}</span>
                    <span class="block text-[13px] text-muted">{{ o.sub }}</span>
                  </span>
                  <span v-if="form[KEY[current]] === o.v" class="tick grid size-6 place-items-center rounded-full bg-leaf text-white"><AppIcon name="check" :size="13" :stroke-width="3" /></span>
                </button>
              </div>

              <!-- Usia -->
              <div v-else-if="current === 2" class="opt flex items-center justify-center gap-6 rounded-[24px] border-2 border-line bg-white py-7">
                <button type="button" data-sfx="none" class="grid size-12 place-items-center rounded-full bg-surface-alt text-ink active:scale-95" aria-label="Kurangi" @click="bumpAge(-1)"><AppIcon name="minus" :size="20" /></button>
                <p class="num w-28 text-center">
                  <Transition name="num" mode="out-in"><span :key="form.age" class="block text-[56px] leading-none font-bold text-ink">{{ form.age }}</span></Transition>
                  <span class="text-[13px] text-muted">tahun</span>
                </p>
                <button type="button" data-sfx="none" class="grid size-12 place-items-center rounded-full bg-surface-alt text-ink active:scale-95" aria-label="Tambah" @click="bumpAge(1)"><AppIcon name="plus" :size="20" /></button>
              </div>

              <!-- IPK -->
              <div v-else-if="current === 3" class="opt rounded-[24px] border-2 border-line bg-white px-6 py-7">
                <div class="flex items-end justify-between">
                  <p class="num text-[56px] leading-none font-bold text-ink">{{ gpaNum.toFixed(2) }}</p>
                  <p class="rounded-full bg-leaf-soft px-3 py-1 text-[13px] font-semibold text-leaf-ink">{{ gpaLabel }}</p>
                </div>
                <input type="range" min="2" max="4" step="0.01" :value="gpaNum" class="gpa mt-6 w-full" aria-label="IPK" @input="onGpa" />
                <div class="num mt-1 flex justify-between text-[12px] text-muted"><span>2.00</span><span>3.00</span><span>4.00</span></div>
              </div>

              <!-- Telepon -->
              <div v-else-if="current === 8" class="opt flex items-center gap-3 rounded-[24px] border-2 border-gold bg-white px-5 py-5">
                <span class="rounded-xl bg-surface-alt px-3 py-2 text-[16px] font-semibold text-ink">+62</span>
                <input
                  :value="form.phone"
                  type="tel"
                  inputmode="tel"
                  class="num min-w-0 flex-1 bg-transparent text-[22px] font-semibold text-ink outline-none"
                  aria-label="Nomor WhatsApp"
                  @input="profile.setAnswer('phone', $event.target.value)"
                />
                <span v-if="canContinue" class="tick grid size-6 place-items-center rounded-full bg-leaf text-white"><AppIcon name="check" :size="13" :stroke-width="3" /></span>
              </div>
            </div>

            <p class="mt-4 flex items-center gap-1.5 text-[12px] text-muted">
              <AppIcon name="sparkles" :size="13" class="text-gold-deep" /> Terisi otomatis dari akun demo. Ubah kalau mau, atau langsung lanjut.
            </p>
          </div>
        </Transition>
      </div>

      <!-- Tombol bawah -->
      <div v-if="!building" class="sticky bottom-0 -mx-5 bg-gradient-to-t from-white via-white/95 to-transparent px-5 pt-6 pb-6 sm:-mx-8 sm:px-8">
        <button
          v-if="intro"
          type="button"
          data-sfx="none"
          class="btn-3d h-14 w-full rounded-[18px] bg-gold text-[16px] font-bold text-ink shadow-[0_5px_0_0_#c98a12]"
          @click="start"
        >
          Mulai
        </button>
        <button
          v-else
          type="button"
          data-sfx="none"
          class="btn-3d flex h-14 w-full items-center justify-center gap-2 rounded-[18px] text-[16px] font-bold transition-colors"
          :class="canContinue ? 'bg-gold text-ink shadow-[0_5px_0_0_#c98a12]' : 'bg-surface-alt text-muted'"
          :disabled="!canContinue"
          @click="next"
        >
          {{ current === total ? 'Lihat beasiswaku' : 'Lanjut' }} <AppIcon name="arrow-right" :size="18" />
        </button>
        <button v-if="intro" type="button" data-sfx="none" class="mt-3 w-full text-center text-[14px] font-semibold text-muted hover:text-ink" @click="skip">
          Lewati, langsung masuk
        </button>
        <p v-else class="mt-3 text-center text-[12px] text-muted">Pertanyaan {{ current }} dari {{ total }} · tekan Enter untuk lanjut</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Pergantian pertanyaan: geser dan blur pelan */
.q-fwd-enter-active,
.q-back-enter-active {
  transition: opacity 0.5s cubic-bezier(0.2, 0.7, 0.2, 1), transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.5s ease;
}
.q-fwd-leave-active,
.q-back-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease, filter 0.22s ease;
}
.q-fwd-enter-from { opacity: 0; transform: translateX(34px); filter: blur(8px); }
.q-fwd-leave-to { opacity: 0; transform: translateX(-24px); filter: blur(6px); }
.q-back-enter-from { opacity: 0; transform: translateX(-34px); filter: blur(8px); }
.q-back-leave-to { opacity: 0; transform: translateX(24px); filter: blur(6px); }

.word {
  display: inline-block;
  margin-right: 0.26em;
  opacity: 0;
  transform: translateY(6px);
  filter: blur(4px);
  transition: opacity 0.35s ease, transform 0.35s ease, filter 0.35s ease;
}
.word.is-on { opacity: 1; transform: none; filter: none; }

.opt {
  animation: opt-in 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
  animation-delay: calc(0.25s + var(--i, 0) * 0.05s);
  transition: border-color 0.2s, background-color 0.2s, transform 0.18s;
}
.opt:active { transform: scale(0.98); }
.opt.is-sel { animation: opt-in 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) backwards, sel 0.4s ease; animation-delay: calc(0.25s + var(--i, 0) * 0.05s), 0s; }
@keyframes opt-in { from { opacity: 0; transform: translateY(12px); filter: blur(4px); } }
@keyframes sel { 40% { transform: scale(1.02); } }
.tick { animation: tick 0.35s cubic-bezier(0.3, 1.6, 0.5, 1); }
@keyframes tick { from { transform: scale(0); } }

.num-enter-active, .num-leave-active { transition: opacity 0.18s, transform 0.18s; }
.num-enter-from { opacity: 0; transform: translateY(10px); }
.num-leave-to { opacity: 0; transform: translateY(-10px); }

.pulse-ring { animation: pulse 2.4s ease-out infinite; }
@keyframes pulse { 0% { transform: scale(0.85); opacity: 0.8; } 100% { transform: scale(1.35); opacity: 0; } }
.bubble { animation: bob 3s ease-in-out infinite; }
@keyframes bob { 50% { transform: translate(-50%, -4px); } }
.float-a { animation: drift 9s ease-in-out infinite; }
.float-b { animation: drift 11s ease-in-out infinite reverse; }
@keyframes drift { 50% { transform: translate3d(12px, -10px, 0); } }

.gpa { appearance: none; height: 10px; border-radius: 999px; background: linear-gradient(90deg, #2f8f6b, #f8b638); outline: none; }
.gpa::-webkit-slider-thumb { appearance: none; width: 28px; height: 28px; border-radius: 50%; background: #fff; border: 3px solid #1e3658; box-shadow: 0 4px 10px rgba(30, 54, 88, 0.3); cursor: grab; }
.gpa::-moz-range-thumb { width: 24px; height: 24px; border-radius: 50%; background: #fff; border: 3px solid #1e3658; cursor: grab; }

@media (prefers-reduced-motion: reduce) {
  .opt, .tick, .pulse-ring, .bubble, .float-a, .float-b { animation: none; }
  .word { opacity: 1; transform: none; filter: none; }
}
</style>
