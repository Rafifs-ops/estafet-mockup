/**
 * Langkah Dinamis: langkah khusus per beasiswa setelah Profil Diri lengkap.
 * Berkas "otomatis" diambil dari data yang sudah ada, "unggah" dipakai ulang
 * lintas jalur, "khusus" membuka langkah tersendiri.
 */

export const BERKAS = [
  { id: 'ktp', label: 'KTP dan data diri', type: 'otomatis', source: 'Profiling' },
  { id: 'kipk', label: 'Bukti jalur afirmasi atau SKTM', type: 'otomatis', source: 'Profiling' },
  { id: 'prestasi', label: 'Bukti prestasi', type: 'otomatis', source: 'Bukti di jagoanmu' },
  { id: 'transkrip', label: 'Transkrip nilai', type: 'unggah', source: 'Brankas berkas' },
  { id: 'ijazah', label: 'Ijazah atau surat aktif kuliah', type: 'unggah', source: 'Brankas berkas' },
  { id: 'rekomendasi', label: 'Surat rekomendasi', type: 'unggah', source: 'Template dari ESTAFET' },
  { id: 'esai', label: 'Esai', type: 'khusus', source: 'Profil Diri', step: 'esai' },
  { id: 'tes', label: 'Sertifikat tes bahasa', type: 'khusus', source: 'Rencana tes', step: 'tes' },
]

export const BERKAS_GROUPS = [
  { type: 'otomatis', title: 'Siap otomatis', note: 'Diambil dari data yang sudah kamu isi' },
  { type: 'unggah', title: 'Perlu kamu unggah', note: 'Sekali unggah, dipakai di semua jalur' },
  { type: 'khusus', title: 'Berkas khusus', note: 'Disiapkan lewat langkah tersendiri' },
]

/**
 * Esai 6 blok. Porsi mengikuti standar internal dari pembacaan esai awardee.
 * Target kata contoh untuk jenjang S2 (1.500-2.000 kata, target 1.750).
 */
export const ESSAY = {
  target: 1750,
  min: 1500,
  max: 2000,
  insight:
    'Dari esai awardee: rencana kontribusinya punya nama, angka, dan waktu, dan setiap prestasi dikaitkan ke tema. Referensi, bukan rumus.',
  blocks: [
    {
      key: 'hook',
      title: 'Hook',
      share: [5, 8],
      sources: ['Pilihanmu sendiri'],
      tip: 'Kutipan, kejadian, atau pertanyaan yang membuat pembaca ingin lanjut.',
    },
    {
      key: 'perkenalan',
      title: 'Perkenalan',
      share: [10, 15],
      sources: ['Arah · keresahan', 'Arah · alasan', 'Profil · jalur afirmasi'],
      tip: 'Siapa kamu dan kenapa kamu peduli pada masalah ini.',
    },
    {
      key: 'masalah',
      title: 'Masalah',
      share: [20, 25],
      sources: ['Kontribusi · ukuran masalah', 'Kontribusi · akar masalah'],
      tip: 'Kalau kamu memakai data di sini, pakai lagi di bagian kontribusi atau penutup.',
    },
    {
      key: 'bukti',
      title: 'Bukti kapasitas',
      share: [20, 25],
      sources: ['Jagoan · STAR+L'],
      tip: 'Tutup setiap cerita jagoan dengan satu kalimat: apa hubungannya dengan tema?',
    },
    {
      key: 'kontribusi',
      title: 'Kontribusi',
      share: [25, 30],
      sources: ['Kontribusi · solusi', 'Kontribusi · SMART'],
      tip: 'Cek tiap kalimat rencana: berapa, kapan, apa namanya?',
    },
    {
      key: 'penutup',
      title: 'Penutup',
      share: [5, 10],
      sources: ['Arah · kalimat arah', 'Benang merah'],
      tip: 'Sambungkan penutup ke cerita atau kutipan di pembukamu.',
    },
  ],
}

/** Contoh isi blok untuk demo. */
export const DEMO_ESSAY = {
  hook:
    'Dari 120 teman seangkatanku di SMA, hanya 6 yang melanjutkan kuliah. Aku salah satunya, dan itu bukan karena aku paling pintar. Aku hanya kebetulan tahu ada beasiswa afirmasi.',
  perkenalan:
    'Namaku Farhan, anak pertama di keluargaku yang kuliah. Sejak semester satu, aku resah melihat adik-adik kelasku berhenti di SMA bukan karena tidak mampu, tetapi karena tidak tahu jalannya.',
  masalah:
    'Di daerahku, informasi beasiswa hanya sampai ke siswa yang punya kenalan. Sekolah tidak punya guru BK yang paham pendaftaran, dan brosur jarang dibaca. Akibatnya, siswa dari keluarga terbatas menyerah sebelum mencoba.',
  bukti:
    'Aku mulai dari hal kecil. Bersama 5 teman, aku membuka sesi tanya jawab setiap Sabtu selama 2 bulan dan mendampingi siswa mengisi formulir. Tahun itu, 14 siswa mendaftar beasiswa afirmasi. Dari Kelas Kebun Cibeureum, aku belajar bahwa anak paling cepat paham lewat praktik.',
  kontribusi:
    'Setelah lulus S2, aku ingin membuka kelas info beasiswa di 3 SMA di daerahku selama 1 tahun pertama, dibantu 5 alumni penerima beasiswa. Targetnya, 60 siswa mendaftar dan setiap yang lolos ikut membimbing angkatan berikutnya.',
  penutup:
    'Aku pernah hampir berhenti karena tidak tahu jalannya. Beasiswa ini akan memberiku ilmu, dan aku akan memakainya untuk membuka jalan yang sama bagi adik-adikku.',
}

export const TES_PLAN = [
  { week: 'Minggu 1-2', task: 'Tes diagnostik dan kenali tipe soal' },
  { week: 'Minggu 3-6', task: 'Latihan listening dan structure, 45 menit per hari' },
  { week: 'Minggu 7-8', task: 'Dua kali simulasi penuh' },
  { week: 'Minggu 9', task: 'Tes resmi, sisakan 4 minggu sampai hasil keluar' },
]

/** Kakak estafet: alumni dari keluarga terbatas yang sudah lolos dan membimbing. Data contoh. */
export const KAKAK_ESTAFET = [
  { initials: 'DA', name: 'Dimas Aditya', story: 'Jalur afirmasi 2019 · awardee beasiswa S2 2024', focus: 'Esai dan wawancara' },
  { initials: 'NF', name: 'Nur Fadilah', story: 'Jalur afirmasi 2020 · awardee beasiswa S2 2025', focus: 'Rencana kontribusi' },
  { initials: 'YP', name: 'Yoga Pratama', story: 'Jalur afirmasi 2018 · awardee beasiswa luar negeri 2023', focus: 'Tes bahasa' },
]
