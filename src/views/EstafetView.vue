<script setup>
import { ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { KAKAK_ESTAFET } from '@/data/jalur'
import { useJourneyStore } from '@/stores/journey'

const journey = useJourneyStore()

const loop = [
  { title: 'Penerima KIP Kuliah', note: 'Generasi pertama yang kuliah' },
  { title: 'Kenali diri dan siapkan jalur', note: 'Dibimbing kakak estafet' },
  { title: 'Lolos beasiswa lanjutan', note: 'BU, LPDP, atau lainnya' },
  { title: 'Bimbing satu adik', note: 'Tongkat berpindah tangan' },
]

const topics = ['Kenali diri', 'Esai', 'Wawancara', 'Tes bahasa', 'Rencana kontribusi']
const picked = ref([...(journey.state.estafet.topics || [])])
const count = ref(journey.state.estafet.count || 1)

function togglePick(t) {
  picked.value = picked.value.includes(t) ? picked.value.filter((x) => x !== t) : [...picked.value, t]
}

function optIn() {
  journey.setEstafet({ optIn: true, topics: picked.value, count: count.value })
  journey.addXp(100)
}
</script>

<template>
  <div class="space-y-8">
    <header class="max-w-2xl">
      <p class="text-[13px] font-medium text-gold-deep">Etape 4 dari 4</p>
      <h1 class="font-display mt-2 text-[32px] leading-[1.1] font-medium text-ink">Teruskan estafet</h1>
      <p class="mt-3 text-[15px] leading-relaxed text-body">
        Setiap penerima yang lolos membimbing satu adik penerima KIP Kuliah sampai ia mendaftar. Satu
        orang yang lolos membuka jalan untuk orang berikutnya.
      </p>
    </header>

    <!-- Siklus estafet -->
    <section class="card-surface p-5 sm:p-7">
      <ol class="grid gap-4 md:grid-cols-4">
        <li v-for="(s, i) in loop" :key="s.title" class="relative">
          <div class="flex items-center gap-3">
            <span
              class="num grid size-9 shrink-0 place-items-center rounded-full text-[14px] font-medium"
              :class="i === loop.length - 1 ? 'bg-gold text-ink' : 'bg-navy text-white'"
              >{{ i + 1 }}</span
            >
            <span v-if="i < loop.length - 1" class="hidden h-px flex-1 bg-line md:block" />
            <span v-else class="hidden flex-1 items-center gap-2 text-[12px] text-muted md:flex">
              <AppIcon name="refresh" :size="14" /> kembali ke 1
            </span>
          </div>
          <p class="mt-3 text-[15px] font-medium text-ink">{{ s.title }}</p>
          <p class="mt-0.5 text-[13px] text-muted">{{ s.note }}</p>
        </li>
      </ol>
    </section>

    <div class="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <section class="card-surface p-5 sm:p-6">
        <h2 class="text-[18px] font-medium text-ink">Kakak estafetmu</h2>
        <p class="mt-1 text-[14px] text-body">Alumni penerima KIP Kuliah yang sudah lolos dan kini membimbing.</p>
        <ul class="mt-4 divide-y divide-line">
          <li v-for="k in KAKAK_ESTAFET" :key="k.name" class="flex items-center gap-3 py-3">
            <span class="grid size-10 shrink-0 place-items-center rounded-full bg-navy-soft text-[13px] font-medium text-navy">{{ k.initials }}</span>
            <div class="min-w-0 flex-1">
              <p class="text-[15px] font-medium text-ink">{{ k.name }}</p>
              <p class="truncate text-[13px] text-muted">{{ k.story }}</p>
            </div>
            <span class="hidden h-6 items-center rounded-md bg-surface-alt px-2 text-[12px] text-body sm:inline-flex">{{ k.focus }}</span>
          </li>
        </ul>
        <p class="mt-3 text-[12px] text-muted">Nama dan cerita di prototype ini contoh</p>
      </section>

      <section class="rounded-2xl bg-navy p-5 text-white sm:p-6">
        <template v-if="!journey.state.estafet.optIn">
          <span class="baton" />
          <h2 class="mt-3 text-[20px] font-medium text-white">Giliranmu memegang tongkat</h2>
          <p class="mt-1 text-[14px] leading-relaxed text-white/75">
            <template v-if="journey.anyPassed">Selamat, kamu sudah lolos. Pilih bagian yang ingin kamu bimbing.</template>
            <template v-else>Terbuka penuh setelah kamu lapor lolos. Kamu bisa mendaftar lebih dulu sekarang.</template>
          </p>
          <p class="mt-5 text-[13px] text-white/60">Aku bisa membimbing</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="t in topics"
              :key="t"
              type="button"
              class="h-8 rounded-lg border px-3 text-[13px] transition-colors"
              :class="picked.includes(t) ? 'border-gold bg-gold text-ink' : 'border-white/20 text-white hover:bg-white/10'"
              @click="togglePick(t)"
            >
              {{ t }}
            </button>
          </div>
          <p class="mt-5 text-[13px] text-white/60">Jumlah adik per siklus</p>
          <div class="mt-2 flex gap-2">
            <button
              v-for="n in [1, 2, 3]"
              :key="n"
              type="button"
              class="num size-9 rounded-lg border text-[14px] transition-colors"
              :class="count === n ? 'border-gold bg-gold text-ink' : 'border-white/20 text-white hover:bg-white/10'"
              @click="count = n"
            >
              {{ n }}
            </button>
          </div>
          <BaseButton class="mt-6" :disabled="!picked.length" icon-right="arrow-right" @click="optIn">Aku siap meneruskan</BaseButton>
        </template>
        <template v-else>
          <span class="baton" />
          <h2 class="mt-3 text-[20px] font-medium text-white">Kamu terdaftar sebagai kakak estafet</h2>
          <p class="mt-2 text-[14px] leading-relaxed text-white/75">
            Kamu akan dipasangkan dengan {{ journey.state.estafet.count }} adik penerima KIP Kuliah untuk:
            {{ journey.state.estafet.topics.join(', ').toLowerCase() }}.
          </p>
          <BaseButton class="mt-5" size="sm" variant="outline" @click="journey.setEstafet({ optIn: false })">Ubah pilihan</BaseButton>
        </template>
      </section>
    </div>
  </div>
</template>
