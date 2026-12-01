import { createRouter, createWebHistory } from 'vue-router'
import { DEMO_MODE } from '@/data/user'
import { useProfileStore } from '@/stores/profile'

import LandingView from '@/views/LandingView.vue'
import ProfilingView from '@/views/ProfilingView.vue'
import RecommendationView from '@/views/RecommendationView.vue'
import DashboardView from '@/views/DashboardView.vue'
import PlaceholderView from '@/views/PlaceholderView.vue'

const RoadmapView = () => import('@/views/RoadmapView.vue')
const KenaliDiriView = () => import('@/views/KenaliDiriView.vue')
const ExperienceView = () => import('@/views/ExperienceView.vue')
const JagoanView = () => import('@/views/JagoanView.vue')
const QuestionView = () => import('@/views/QuestionView.vue')
const PetaDiriView = () => import('@/views/PetaDiriView.vue')
const ProfilDiriView = () => import('@/views/ProfilDiriView.vue')
const JalurView = () => import('@/views/JalurView.vue')
const BerkasView = () => import('@/views/BerkasView.vue')
const EsaiView = () => import('@/views/EsaiView.vue')
const TesView = () => import('@/views/TesView.vue')
const EstafetView = () => import('@/views/EstafetView.vue')

const t = (title) => ({ title: `${title} · ESTAFET` })

const routes = [
  {
    path: '/',
    name: 'landing',
    component: LandingView,
    meta: { layout: 'public', title: 'ESTAFET · Sekali Siap untuk Banyak Beasiswa' },
  },
  { path: '/profiling', redirect: '/profiling/mulai' },
  { path: '/profiling/:step', name: 'profiling', component: ProfilingView, meta: { ...t('Profiling beasiswa'), layout: 'focus' } },
  { path: '/rekomendasi', name: 'recommendation', component: RecommendationView, meta: t('Rekomendasi beasiswa') },
  { path: '/dashboard', name: 'dashboard', component: DashboardView, meta: t('Beranda') },

  { path: '/roadmap', name: 'roadmap', component: RoadmapView, meta: t('Roadmap belajar') },
  { path: '/kenali-diri', name: 'kenali-diri', component: KenaliDiriView, meta: t('Kenali diri') },
  { path: '/kenali-diri/pengalaman/:id/:part?', name: 'experience', component: ExperienceView, meta: t('Jejak pengalaman') },
  { path: '/kenali-diri/jagoan', name: 'jagoan', component: JagoanView, meta: t('Jagoan') },
  { path: '/kenali-diri/tanya/:key', name: 'question', component: QuestionView, meta: t('Kenali diri') },
  { path: '/kenali-diri/peta-diri', name: 'peta-diri', component: PetaDiriView, meta: t('Peta diri') },
  { path: '/profil-diri', name: 'profil-diri', component: ProfilDiriView, meta: t('Profil diri') },

  { path: '/jalur/:id', name: 'jalur', component: JalurView, meta: t('Jalur beasiswa') },
  { path: '/jalur/:id/berkas', name: 'berkas', component: BerkasView, meta: t('Checklist berkas') },
  { path: '/jalur/:id/esai', name: 'esai', component: EsaiView, meta: t('Esai') },
  { path: '/jalur/:id/tes', name: 'tes', component: TesView, meta: t('Tes bahasa') },
  { path: '/estafet', name: 'estafet', component: EstafetView, meta: t('Teruskan estafet') },

  {
    path: '/beasiswa',
    name: 'all-scholarships',
    component: PlaceholderView,
    props: {
      title: 'Semua beasiswa',
      description: 'Katalog beasiswa dalam dan luar negeri sedang dikurasi dari sumber resmi.',
      icon: 'award',
    },
    meta: t('Semua beasiswa'),
  },
  {
    path: '/profil',
    name: 'profile',
    component: PlaceholderView,
    props: {
      title: 'Akun dan profiling',
      description: 'Kelola data akun dan ulangi profiling kapan saja dari halaman ini.',
      icon: 'user',
      ctaLabel: 'Ulangi profiling',
      ctaTo: '/profiling/mulai',
    },
    meta: t('Akun'),
  },
  { path: '/cv', redirect: '/profil-diri' },
  { path: '/beasiswa-saya', redirect: '/dashboard' },
  { path: '/modul/:id', redirect: '/kenali-diri' },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 96 }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (!DEMO_MODE) return true
  const open = ['landing', 'profiling', 'all-scholarships', 'profile']
  if (!open.includes(to.name)) {
    const profile = useProfileStore()
    if (!profile.isComplete) return { name: 'profiling', params: { step: 'mulai' } }
  }
  return true
})

router.afterEach((to) => {
  if (to.meta?.title) document.title = to.meta.title
})

export default router
