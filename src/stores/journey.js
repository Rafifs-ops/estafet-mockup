import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { DEMO_MODE } from '@/data/user'
import { ALL_QUESTIONS, DEMO_EXPERIENCES, STEPS, findQuestion } from '@/data/kenaliDiri'
import { BERKAS, DEMO_ESSAY, ESSAY } from '@/data/jalur'
import { useScholarshipStore } from './scholarship'

const STORAGE_KEY = 'estafet.journey.v2'
const MIN_EXPERIENCES = 5
const JAGOAN_MIN = 3
const JAGOAN_MAX = 6

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function save(payload) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    /* localStorage bisa tidak tersedia, abaikan */
  }
}

function filled(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export function isExperienceComplete(exp) {
  return filled(exp.situasi) && filled(exp.tugas) && filled(exp.aksi)
}

export function completenessOf(exp) {
  return ['situasi', 'tugas', 'aksi', 'hasil', 'pelajaran'].filter((k) => filled(exp[k])).length
}

const DEMO_E5 = {
  id: 'e5',
  kategori: 'lomba',
  nama: 'Lomba Inovasi Pembelajaran Sains',
  peran: 'Ketua tim',
  tingkat: 'Provinsi',
  tahun: '2026',
  status: 'Selesai',
  situasi: 'Guru di SD mitra kesulitan menjelaskan fotosintesis tanpa alat peraga.',
  tugas: 'Aku memimpin tim 3 orang membuat media belajar yang murah.',
  aksi: 'Merancang kit fotosintesis dari botol bekas. Mengujinya di 2 kelas dan merevisi panduannya.',
  hasil: 'Juara 2 tingkat provinsi dan kit dipakai di 2 SD mitra.',
  pelajaran: 'Ide terbaik datang dari menguji langsung di kelas.',
  labels: ['inovasi', 'pendidikan'],
}

function demoAnswer(q) {
  return { value: q.ai?.draft && !q.ai.noNumbers ? q.ai.draft : q.example, mode: 'demo', savedAt: '2026-11-28T09:00:00.000Z' }
}

/**
 * Akun demo sudah berjalan setengah jalan: Langkah 1 dan 2 selesai, Langkah 3 sebagian,
 * berkas dan esai Beasiswa Unggulan mulai terisi. Supaya juri langsung melihat fitur yang terbuka.
 */
function demoSeed() {
  const answers = {}
  STEPS.forEach((step) => {
    const qs = step.questions
    const take = step.key === 'l2' ? qs.length : step.key === 'l3a' ? Math.ceil(qs.length / 2) : 0
    qs.slice(0, take).forEach((q) => (answers[q.key] = demoAnswer(q)))
  })
  return {
    experiences: [...DEMO_EXPERIENCES.map((e) => ({ ...e })), { ...DEMO_E5 }],
    jagoanIds: ['e1', 'e2', 'e5'],
    answers,
    tracks: {
      'beasiswa-unggulan': {
        berkas: ['transkrip', 'ijazah'],
        essay: { hook: DEMO_ESSAY.hook, perkenalan: DEMO_ESSAY.perkenalan },
        essayDone: ['hook', 'perkenalan'],
        tes: '',
        submitted: false,
        results: [],
      },
    },
    estafet: { optIn: false, topics: [] },
    xp: 640,
  }
}

function freshState() {
  if (DEMO_MODE) return demoSeed()
  return {
    experiences: [],
    jagoanIds: [],
    answers: {},
    tracks: {},
    estafet: { optIn: false, topics: [] },
    xp: 0,
  }
}

export const useJourneyStore = defineStore('journey', () => {
  const saved = load()
  const base = freshState()
  const state = ref({ ...base, ...(saved || {}) })

  const scholarship = useScholarshipStore()

  /* ---------- Langkah 1 ---------- */
  const experiences = computed(() => state.value.experiences)
  const completeExperiences = computed(() => experiences.value.filter(isExperienceComplete))
  const jagoan = computed(() =>
    state.value.jagoanIds.map((id) => experiences.value.find((e) => e.id === id)).filter(Boolean),
  )
  const canPickJagoan = computed(() => completeExperiences.value.length >= MIN_EXPERIENCES)
  const l1Done = computed(
    () => canPickJagoan.value && jagoan.value.length >= JAGOAN_MIN && jagoan.value.length <= JAGOAN_MAX,
  )

  function getExperience(id) {
    return experiences.value.find((e) => e.id === id) || null
  }

  function createExperience() {
    const id = `e${Date.now().toString(36)}`
    state.value.experiences.push({
      id,
      kategori: '',
      nama: '',
      peran: '',
      tingkat: '',
      tahun: '',
      status: '',
      situasi: '',
      tugas: '',
      aksi: '',
      hasil: '',
      pelajaran: '',
      labels: [],
    })
    return id
  }

  function updateExperience(id, patch) {
    const exp = getExperience(id)
    if (!exp) return
    Object.assign(exp, patch)
  }

  function removeExperience(id) {
    state.value.experiences = state.value.experiences.filter((e) => e.id !== id)
    state.value.jagoanIds = state.value.jagoanIds.filter((j) => j !== id)
  }

  function toggleJagoan(id) {
    const ids = state.value.jagoanIds
    if (ids.includes(id)) {
      state.value.jagoanIds = ids.filter((j) => j !== id)
      return true
    }
    if (ids.length >= JAGOAN_MAX) return false
    state.value.jagoanIds = [...ids, id]
    return true
  }

  /** Saran jagoan: pengalaman lengkap dengan bagian STAR+L terbanyak. */
  const suggestedJagoan = computed(() =>
    [...completeExperiences.value]
      .sort((a, b) => completenessOf(b) - completenessOf(a))
      .slice(0, 4)
      .map((e) => e.id),
  )

  /* ---------- Langkah 2 dan 3 ---------- */
  const answers = computed(() => state.value.answers)

  function answerOf(key) {
    return state.value.answers[key]?.value || ''
  }

  function saveAnswer(key, value, mode = 'self') {
    state.value.answers[key] = { value, mode, savedAt: new Date().toISOString() }
  }

  function stepDone(stepKey) {
    const step = STEPS.find((s) => s.key === stepKey)
    if (!step) return false
    const needed = step.questions.filter((q) => !(stepKey === 'l3b' && q.optional))
    return needed.every((q) => filled(answerOf(q.key)))
  }

  function stepProgress(stepKey) {
    const step = STEPS.find((s) => s.key === stepKey)
    if (!step) return { done: 0, total: 0 }
    return {
      done: step.questions.filter((q) => filled(answerOf(q.key))).length,
      total: step.questions.length,
    }
  }

  const l2Done = computed(() => stepDone('l2'))
  const l3aDone = computed(() => stepDone('l3a'))
  const l3bDone = computed(() => stepDone('l3b'))
  const needs3B = computed(() => scholarship.selectedMatches.some((s) => s.butuhKontribusi))

  /** Aturan buka langkah, dicek sebelum layar dibuka. */
  const unlocked = computed(() => ({
    l1: true,
    jagoan: canPickJagoan.value,
    l2: l1Done.value,
    l3a: l2Done.value,
    l3b: l3aDone.value,
  }))

  /** Syarat pengetahuan sebelum bantuan AI terbuka. */
  function prereqFor(key) {
    const q = findQuestion(key)
    const rule = q?.prereq
    const missing = []
    if (rule?.aksi) {
      const n = experiences.value.filter((e) => filled(e.aksi)).length
      if (n < rule.aksi) missing.push(`aksi di ${rule.aksi} pengalaman (baru ${n})`)
    }
    if (rule?.situasi) {
      const n = experiences.value.filter((e) => filled(e.situasi)).length
      if (n < rule.situasi) missing.push(`situasi di ${rule.situasi} pengalaman (baru ${n})`)
    }
    if (rule?.jagoan && jagoan.value.length < rule.jagoan) {
      missing.push(`pilih minimal ${rule.jagoan} jagoan`)
    }
    if (rule?.answers) {
      rule.answers.forEach((k) => {
        if (!filled(answerOf(k))) missing.push(findQuestion(k)?.title || k)
      })
    }
    return { ok: missing.length === 0, missing }
  }

  const profilLengkap = computed(
    () => l1Done.value && l2Done.value && l3aDone.value && (!needs3B.value || l3bDone.value),
  )

  /* ---------- Langkah Dinamis per beasiswa ---------- */
  function track(id) {
    if (!state.value.tracks[id]) {
      state.value.tracks[id] = { berkas: [], essay: {}, essayDone: [], tes: '', submitted: false, results: [] }
    }
    return state.value.tracks[id]
  }

  /** Baca jalur tanpa membuatnya (aman dipakai di computed). */
  function peek(id) {
    return state.value.tracks[id] || { berkas: [], essay: {}, essayDone: [], tes: '', submitted: false, results: [] }
  }

  function berkasStatus(id, item) {
    if (item.type === 'otomatis') return profilLengkap.value || item.id !== 'prestasi' ? 'siap' : 'menunggu'
    if (item.type === 'khusus') {
      if (item.step === 'esai') return essayDoneCount(id) === ESSAY.blocks.length ? 'siap' : 'proses'
      if (item.step === 'tes') return filled(peek(id).tes) ? 'siap' : 'proses'
    }
    // Berkas unggah dipakai ulang lintas jalur
    const uploadedSomewhere = Object.values(state.value.tracks).some((t) => t.berkas.includes(item.id))
    return uploadedSomewhere ? 'siap' : 'belum'
  }

  function uploadBerkas(id, berkasId) {
    const t = track(id)
    if (!t.berkas.includes(berkasId)) t.berkas.push(berkasId)
  }

  function essayDoneCount(id) {
    return peek(id).essayDone.length
  }

  function trackProgress(id) {
    const sch = scholarship.matches.find((m) => m.id === id)
    const items = BERKAS.filter((b) => b.id !== 'tes' || sch?.tes).map((b) => berkasStatus(id, b))
    const ready = items.filter((s) => s === 'siap').length
    return Math.round((ready / items.length) * 100)
  }

  function saveEssayBlock(id, key, text, done = false) {
    const t = track(id)
    t.essay[key] = text
    if (done && !t.essayDone.includes(key)) t.essayDone.push(key)
  }

  function setTes(id, value) {
    track(id).tes = value
  }

  function markSubmitted(id) {
    track(id).submitted = true
  }

  function reportResult(id, tahap, hasil) {
    const t = track(id)
    t.results = t.results.filter((r) => r.tahap !== tahap)
    t.results.push({ tahap, hasil })
  }

  const anyPassed = computed(() =>
    Object.values(state.value.tracks).some((t) => t.results.some((r) => r.hasil === 'lolos' && r.tahap === 'Pengumuman')),
  )

  function setEstafet(patch) {
    Object.assign(state.value.estafet, patch)
  }

  /* ---------- Lintasan (5 langkah poster) ---------- */
  const kenaliDiriProgress = computed(() => {
    const parts = [
      Math.min(completeExperiences.value.length, MIN_EXPERIENCES) / MIN_EXPERIENCES,
      jagoan.value.length >= JAGOAN_MIN ? 1 : jagoan.value.length / JAGOAN_MIN,
      stepProgress('l2').done / stepProgress('l2').total,
      stepProgress('l3a').done / stepProgress('l3a').total,
    ]
    return Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100)
  })

  /** Lima langkah, sama dengan poster: profil sekali, peta persiapan, bareng AI, daftar lagi, teruskan. */
  const legs = computed(() => {
    const p = scholarship.primary
    const id = p?.id
    const t = id ? peek(id) : null
    const essayPct = id ? Math.round((t.essayDone.length / ESSAY.blocks.length) * 100) : 0
    const profilPct = Math.round(
      ((scholarship.selectedCount > 0 ? 1 : 0) + Math.min(completeExperiences.value.length, MIN_EXPERIENCES) / MIN_EXPERIENCES) * 50,
    )
    return [
      { key: 'profil', title: 'Profil sekali', progress: profilPct, to: completeExperiences.value.length < MIN_EXPERIENCES ? '/kenali-diri' : '/rekomendasi' },
      { key: 'peta', title: 'Peta persiapan', progress: kenaliDiriProgress.value, to: '/roadmap' },
      { key: 'ai', title: 'Bareng AI', progress: journey_ai(essayPct), to: id ? `/jalur/${id}/esai` : '/roadmap' },
      { key: 'daftar', title: 'Daftar lagi', progress: t?.submitted ? 100 : id ? trackProgress(id) : 0, to: id ? `/jalur/${id}` : '/rekomendasi' },
      { key: 'estafet', title: 'Teruskan', progress: state.value.estafet.optIn ? 100 : anyPassed.value ? 50 : 0, to: '/estafet' },
    ]
  })

  function journey_ai(essayPct) {
    return Math.max(profilLengkap.value ? 20 : 0, essayPct)
  }

  const currentLeg = computed(() => {
    const idx = legs.value.findIndex((l) => l.progress < 100)
    return idx === -1 ? legs.value.length - 1 : idx
  })

  /** Langkah berikutnya yang paling penting untuk user. */
  const nextAction = computed(() => {
    if (completeExperiences.value.length < MIN_EXPERIENCES) {
      const n = MIN_EXPERIENCES - completeExperiences.value.length
      return { title: `Tambah ${n} pengalaman lagi`, note: 'Situasi, tugas, dan aksi cukup untuk mulai. Sekitar 5 menit.', to: '/kenali-diri/pengalaman/baru' }
    }
    if (jagoan.value.length < JAGOAN_MIN) return { title: 'Pilih 3-6 jagoanmu', note: 'Pengalaman yang paling ingin kamu ceritakan.', to: '/kenali-diri/jagoan' }
    const firstOpen = (stepKey) => STEPS.find((s) => s.key === stepKey).questions.find((q) => !filled(answerOf(q.key)))
    if (!l2Done.value) {
      const q = firstOpen('l2')
      return { title: 'Lanjutkan peta diri', note: q.title, to: `/kenali-diri/tanya/${q.key}` }
    }
    if (!l3aDone.value) {
      const q = firstOpen('l3a')
      return { title: 'Temukan arahmu', note: q.title, to: `/kenali-diri/tanya/${q.key}` }
    }
    if (needs3B.value && !l3bDone.value) {
      const q = firstOpen('l3b')
      return { title: 'Susun rencana kontribusi', note: q.title, to: `/kenali-diri/tanya/${q.key}` }
    }
    const p = scholarship.primary
    if (p && !peek(p.id).submitted) return { title: `Siapkan berkas ${p.name}`, note: 'Profil Diri sudah lengkap. Saatnya jalur beasiswa.', to: `/jalur/${p.id}` }
    return { title: 'Teruskan estafet', note: 'Bimbing satu adik tingkat sampai mendaftar.', to: '/estafet' }
  })

  function addXp(n) {
    state.value.xp += n
  }

  /** Demo: isi Langkah 1-3 sekaligus agar presentasi bisa lompat ke jalur beasiswa. */
  function fillDemo() {
    ALL_QUESTIONS.forEach((q) => {
      if (!filled(answerOf(q.key))) saveAnswer(q.key, q.ai?.draft && !q.ai.noNumbers ? q.ai.draft : q.example, 'demo')
    })
    if (completeExperiences.value.length < MIN_EXPERIENCES && !getExperience('e5')) state.value.experiences.push({ ...DEMO_E5 })
    if (jagoan.value.length < JAGOAN_MIN) state.value.jagoanIds = suggestedJagoan.value.slice(0, 3)
    state.value.xp = Math.max(state.value.xp, 640)
  }

  function reset() {
    state.value = freshState()
  }

  watch(state, () => save(state.value), { deep: true })

  return {
    state,
    experiences,
    completeExperiences,
    jagoan,
    canPickJagoan,
    l1Done,
    suggestedJagoan,
    getExperience,
    createExperience,
    updateExperience,
    removeExperience,
    toggleJagoan,
    answers,
    answerOf,
    saveAnswer,
    stepDone,
    stepProgress,
    l2Done,
    l3aDone,
    l3bDone,
    needs3B,
    unlocked,
    prereqFor,
    profilLengkap,
    track,
    peek,
    berkasStatus,
    uploadBerkas,
    essayDoneCount,
    trackProgress,
    saveEssayBlock,
    setTes,
    markSubmitted,
    reportResult,
    anyPassed,
    setEstafet,
    kenaliDiriProgress,
    legs,
    currentLeg,
    nextAction,
    addXp,
    fillDemo,
    reset,
    limits: { MIN_EXPERIENCES, JAGOAN_MIN, JAGOAN_MAX },
  }
})
