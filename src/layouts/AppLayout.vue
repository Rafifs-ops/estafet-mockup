<script setup>
import TourGuide from '@/components/tour/TourGuide.vue'
import TourButton from '@/components/tour/TourButton.vue'
import IntroStory from '@/components/tour/IntroStory.vue'
import { ref, watch } from 'vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import BrandLogo from '@/components/ui/BrandLogo.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { user } from '@/data/user'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const tabs = [
  { to: '/dashboard', label: 'Beranda', icon: 'home' },
  { to: '/rekomendasi', label: 'Beasiswa', icon: 'search' },
  { to: '/roadmap', label: 'Roadmap', icon: 'map', center: true },
  { to: '/profil-diri', label: 'Profil diri', icon: 'file-text' },
  { to: '/estafet', label: 'Estafet', icon: 'users' },
]
const isTab = (to) => route.path === to || route.path.startsWith(`${to}/`)

const mobileOpen = ref(false)

watch(mobileOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})
</script>

<template>
  <div class="relative min-h-screen bg-background">
    <!-- Latar lembut agar kaca sidebar terlihat -->
    <div class="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <span class="absolute -top-32 -left-24 size-[420px] rounded-full bg-gold/25 blur-3xl" />
      <span class="absolute top-1/3 -left-40 size-[380px] rounded-full bg-sky/15 blur-3xl" />
      <span class="absolute -bottom-24 left-24 size-[360px] rounded-full bg-coral/15 blur-3xl" />
      <span class="absolute top-2/3 right-[-120px] size-[320px] rounded-full bg-leaf/10 blur-3xl" />
    </div>
    <div class="relative flex min-h-screen">
      <div class="sticky top-0 hidden h-screen p-3 pr-0 lg:block">
        <AppSidebar />
      </div>

      <div class="flex min-w-0 flex-1 flex-col">
        <header
          class="glass sticky top-0 z-30 flex items-center justify-between gap-3 rounded-b-[22px] px-4 py-3 lg:hidden"
        >
          <button
            type="button"
            class="grid size-9 place-items-center rounded-xl border border-line bg-white text-ink"
            aria-label="Buka menu"
            @click="mobileOpen = true"
          >
            <AppIcon name="menu" :size="19" />
          </button>
          <RouterLink to="/" aria-label="ESTAFET, beranda"><BrandLogo /></RouterLink>
          <div class="flex items-center gap-2"><SoundToggle compact /><RouterLink
            to="/profil-diri"
            class="grid size-9 place-items-center rounded-full bg-navy-soft text-[12px] font-medium text-navy"
            aria-label="Profil"
          >
            {{ user.initials }}
          </RouterLink></div>
        </header>

        <main v-auto-reveal v-fold class="flex-1 pb-24 lg:pb-0">
          <div class="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <slot />
          </div>
        </main>
      </div>
    </div>

    <nav class="glass fixed inset-x-3 bottom-3 z-30 rounded-[24px] lg:hidden" aria-label="Navigasi utama">
      <ul class="mx-auto grid h-16 max-w-md grid-cols-5">
        <li v-for="tab in tabs" :key="tab.to">
          <RouterLink :to="tab.to" class="flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold" :class="isTab(tab.to) ? 'text-ink' : 'text-muted'">
            <span class="grid h-7 w-10 place-items-center rounded-xl" :class="isTab(tab.to) ? 'bg-gold text-ink' : ''"><AppIcon :name="tab.icon" :size="18" /></span>
            {{ tab.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>

    <Transition name="fade">
      <div
        v-if="mobileOpen"
        class="fixed inset-0 z-40 bg-ink/35 lg:hidden"
        @click="mobileOpen = false"
      />
    </Transition>
    <Transition name="slide">
      <div v-if="mobileOpen" class="fixed inset-y-0 left-0 z-50 max-w-[86vw] shadow-[0_8px_24px_rgba(23,43,70,0.12)] lg:hidden">
        <AppSidebar @close="mobileOpen = false" />
      </div>
    </Transition>
    <IntroStory />
    <TourGuide />
    <TourButton />
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.24s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}
</style>
