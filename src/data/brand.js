/**
 * Pesan inti ESTAFET: janji yang harfiah, tanpa kiasan,
 * seperti Skular dengan "Daftar Banyak Beasiswa dalam Satu Website".
 */
export const MESSAGE = 'Sekali Siap untuk Banyak Beasiswa, Gratis bagi yang Membutuhkan'
export const MESSAGE_SHORT = 'Sekali siap, banyak beasiswa'
export const MESSAGE_SUB = 'Isi profil satu kali, daftar ke beberapa beasiswa lanjutan, dibimbing AI dan awardee yang dulu juga berjuang dari keterbatasan.'
export const VISION = 'Generasi pertama yang lolos, menjadi generasi pertama yang meloloskan.'

/** Lima langkah, sama persis dengan poster Gagasan Kreatif. */
export const FIVE_STEPS = [
  {
    key: 'profil',
    title: 'Isi profil sekali',
    short: 'Profil sekali',
    line: 'Ceritakan dirimu satu kali. AI mencarikan 3 sampai 5 beasiswa yang paling cocok.',
    icon: 'user',
    color: '#E2725B',
    soft: 'bg-coral-soft',
    ink: 'text-coral-ink',
  },
  {
    key: 'peta',
    title: 'Ikuti peta persiapan',
    short: 'Peta persiapan',
    line: 'Langkah kecil yang terbuka satu per satu. Jawabanmu tersimpan otomatis.',
    icon: 'map',
    color: '#2F7FA8',
    soft: 'bg-sky-soft',
    ink: 'text-sky-ink',
  },
  {
    key: 'ai',
    title: 'Belajar bareng AI',
    short: 'Bareng AI',
    line: 'Esai dan wawancara dicek AI. AI membantu merapikan, tidak menuliskan jawabanmu.',
    icon: 'sparkles',
    color: '#D9A21B',
    soft: 'bg-honey-soft',
    ink: 'text-honey-ink',
  },
  {
    key: 'daftar',
    title: 'Pakai ulang, daftar lagi',
    short: 'Daftar lagi',
    line: 'Berkas dan cerita yang sama dipakai untuk beasiswa berikutnya. Kamu daftar sendiri di laman resmi.',
    icon: 'layers',
    color: '#2F8F6B',
    soft: 'bg-leaf-soft',
    ink: 'text-leaf-ink',
  },
  {
    key: 'estafet',
    title: 'Lolos, teruskan tongkatnya',
    short: 'Teruskan',
    line: 'Yang lolos membimbing angkatan berikutnya 6 sampai 10 jam.',
    icon: 'users',
    color: '#F8B638',
    soft: 'bg-gold-light',
    ink: 'text-gold-deep',
  },
]

/** Angka dari poster, dengan sumber seperti tertulis di poster. */
export const FACTS = [
  { value: 840792, label: 'penerima bantuan kuliah afirmasi', source: 'IDX Channel 2026' },
  { value: 20, prefix: '1 : ', label: 'peluang lolos LPDP', source: 'Investortrust 2025' },
  { value: 20, prefix: '±', suffix: ' jam', label: 'menyiapkan satu aplikasi beasiswa', source: 'Pendataan Akademi Unggulan 2026' },
  { value: 62.6, suffix: '%', decimals: 1, label: 'belum pernah ikut mentoring beasiswa berbayar', source: 'Pendataan Akademi Unggulan 2026' },
]
