<script setup>
import { useRoute, useRouter } from 'vue-router'
import BrandLogo from '@/components/ui/BrandLogo.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import UserChip from './UserChip.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import { useProfileStore } from '@/stores/profile'
import { useScholarshipStore } from '@/stores/scholarship'
import { useJourneyStore } from '@/stores/journey'
import { openIntro, replayTour } from '@/components/tour/tourState'
import { MESSAGE } from '@/data/brand'
import { TOURS } from '@/data/tours'

const emit = defineEmits(['close'])
const route = useRoute()
const router = useRouter()
const profile = useProfileStore()
const scholarship = useScholarshipStore()
const journey = useJourneyStore()

const groups = [
  {
    label: 'Lintasan',
    items: [
      { to: '/dashboard', label: 'Beranda', icon: 'home' },
      { to: '/roadmap', label: 'Roadmap belajar', icon: 'map' },
      { to: '/kenali-diri', label: 'Kenali diri', icon: 'compass', leg: 0 },
      { to: '/profil-diri', label: 'Profil diri', icon: 'file-text', leg: 1 },
    ],
  },
  {
    label: 'Beasiswa',
    items: [
      { to: '/rekomendasi', label: 'Rekomendasi', icon: 'target' },
      { to: '/jalur', label: 'Jalur beasiswa', icon: 'layers', leg: 2, dynamic: true },
      { to: '/beasiswa', label: 'Semua beasiswa', icon: 'award' },
    ],
  },
  {
    label: 'Komunitas',
    items: [{ to: '/estafet', label: 'Teruskan estafet', icon: 'users', leg: 3 }],
  },
]

function target(item) {
  if (item.dynamic) return scholarship.primary ? `/jalur/${scholarship.primary.id}` : '/rekomendasi'
  return item.to
}

function isActive(item) {
  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

function resetDemo() {
  const ok = window.confirm('Reset seluruh progres demo? Profiling, Kenali diri, dan jalur beasiswa akan dihapus.')
  if (!ok) return
  profile.reset()
  scholarship.reset()
  journey.reset()
  emit('close')
  router.push('/')
}
</script>

<template>
  <aside class="glass flex h-full w-[264px] shrink-0 flex-col rounded-[30px] px-3 pt-5 pb-4">
    <div class="flex items-center justify-between px-2">
      <RouterLink to="/" aria-label="ESTAFET, beranda" @click="emit('close')">
        <BrandLogo />
      </RouterLink>
      <button
        type="button"
        class="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-alt lg:hidden"
        aria-label="Tutup menu"
        @click="emit('close')"
      >
        <AppIcon name="x" :size="18" />
      </button>
    </div>

    <nav class="no-scrollbar mt-6 flex-1 overflow-y-auto pb-4">
      <div v-for="(group, gi) in groups" :key="group.label" :class="gi > 0 && 'mt-6'">
        <p class="mb-2 px-3 text-[12px] text-muted">{{ group.label }}</p>
        <ul class="space-y-0.5">
          <li v-for="item in group.items" :key="item.to">
            <RouterLink
              :to="target(item)"
              class="flex h-10 items-center gap-2.5 rounded-xl px-3 text-[14px] transition-colors"
              :class="isActive(item) ? 'glass-pill font-semibold text-ink' : 'text-body hover:bg-white/45 hover:text-ink'"
              :aria-current="isActive(item) ? 'page' : undefined"
              @click="emit('close')"
            >
              <AppIcon :name="item.icon" :size="16" :class="isActive(item) ? 'text-gold-deep' : 'text-muted'" />
              <span class="flex-1 truncate">{{ item.label }}</span>
              <span v-if="item.leg === journey.currentLeg" class="baton" title="Posisimu sekarang" />
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>

    <button
      type="button"
      class="mb-2 flex items-center gap-3 rounded-2xl bg-gold-light p-3 text-left transition-colors hover:bg-gold/40"
      @click="openIntro"
    >
      <span class="baton shrink-0" />
      <span class="min-w-0">
        <span class="block text-[13px] leading-tight font-bold text-ink">{{ MESSAGE }}</span>
        <span class="block text-[12px] text-gold-deep">Lihat 5 langkahnya</span>
      </span>
    </button>
    <button
      v-if="TOURS[route.name]"
      type="button"
      class="btn-3d mb-3 hidden h-11 items-center gap-2 rounded-2xl bg-navy px-3 text-[14px] font-bold text-white shadow-[0_4px_0_0_#0f1f36] lg:flex"
      @click="replayTour"
    >
      <span class="grid size-6 place-items-center rounded-full bg-gold text-ink"><AppIcon name="play" :size="11" :stroke-width="2.4" /></span>
      Tur halaman ini
    </button>
    <div class="border-t border-line pt-3">
      <UserChip @reset="resetDemo" />
      <div class="mt-2 flex items-center justify-between px-2">
        <SoundToggle />
        <button
          type="button"
          class="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] text-muted transition-colors hover:bg-surface-alt hover:text-danger"
          @click="resetDemo"
        >
          <AppIcon name="refresh" :size="13" /> Reset
        </button>
      </div>
    </div>
  </aside>
</template>
