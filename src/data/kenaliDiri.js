/**
 * Kenali Diri: Langkah 1 (Jejak Pengalaman + Jagoan), Langkah 2 (Ikigai + SWOT),
 * Langkah 3A (Arah, wajib) dan 3B (Rencana Kontribusi, opsional).
 *
 * Mode jawaban:
 *  M1 wajib diisi sendiri (fakta atau perasaan yang hanya user tahu)
 *  M2 user menulis dulu, AI merapikan
 *  M3 pilihan: jawab sendiri atau minta draf AI dari jawaban sebelumnya
 *  M4 AI menyiapkan hal non-personal, user tetap bisa jawab sendiri
 */

export const CATEGORIES = [
  { key: 'organisasi', label: 'Organisasi', icon: 'users' },
  { key: 'kepanitiaan', label: 'Kepanitiaan', icon: 'calendar' },
  { key: 'volunteer', label: 'Volunteer', icon: 'map-pin' },
  { key: 'lomba', label: 'Lomba', icon: 'award' },
  { key: 'akademik', label: 'Akademik', icon: 'graduation-cap' },
  { key: 'kerja', label: 'Kerja dan magang', icon: 'briefcase' },
  { key: 'karya', label: 'Karya', icon: 'pen' },
  { key: 'sertifikasi', label: 'Sertifikasi', icon: 'file-text' },
]

export const LEVELS = ['Kampus', 'Kota/Kabupaten', 'Provinsi', 'Nasional', 'Internasional']

/** Urutan layar satu pengalaman. */
export const EXP_PARTS = [
  { key: 'kategori', short: 'Kategori' },
  { key: 'info', short: 'Info' },
  { key: 'situasi', short: 'S', letter: 'S', name: 'Situasi' },
  { key: 'tugas', short: 'T', letter: 'T', name: 'Tugas' },
  { key: 'aksi', short: 'A', letter: 'A', name: 'Aksi' },
  { key: 'hasil', short: 'R', letter: 'R', name: 'Hasil' },
  { key: 'pelajaran', short: 'L', letter: 'L', name: 'Pelajaran' },
]

export const EXP_QUESTIONS = {
  kategori: {
    title: 'Pengalaman ini masuk kategori apa?',
    help: 'Pilih yang paling dekat. Bisa diubah nanti.',
  },
  info: {
    title: 'Ceritakan singkat pengalaman ini',
    help: 'Nama kegiatan, peranmu, tingkat, dan tahun.',
  },
  situasi: {
    mode: 'M1',
    title: 'Saat itu kondisinya seperti apa?',
    help: 'Ada masalah, kebutuhan, atau kesempatan apa? Ceritakan ke orang yang tidak ikut.',
    placeholder: 'Tulis 1-2 kalimat',
    example: 'Anak SD di Desa Cibeureum belum pernah belajar di luar kelas karena sekolahnya tidak punya kebun.',
    prompts: ['Siapa yang terdampak?', 'Apa yang kurang saat itu?'],
  },
  tugas: {
    mode: 'M1',
    title: 'Apa yang diminta atau diharapkan darimu?',
    help: 'Tugas atau target yang kamu pegang.',
    placeholder: 'Tulis 1 kalimat',
    example: 'Aku diminta menyusun program belajar 6 minggu untuk 30 siswa kelas 4.',
    prompts: ['Apa peranmu?', 'Apa target yang diminta?'],
  },
  aksi: {
    mode: 'M2',
    minChars: 60,
    title: 'Apa yang kamu lakukan?',
    help: 'Tulis aksimu sendiri, pakai kata kerja. 2-4 kalimat.',
    placeholder: 'Mulai dengan kata kerja: merancang, mengajak, menghubungi',
    example:
      'Merancang 6 sesi kelas kebun dan menyusun materi lewat permainan. Mengajak 5 teman satu angkatan jadi fasilitator. Meminjam lahan kosong milik balai desa.',
    prompts: ['Apa langkah pertamamu?', 'Siapa yang kamu ajak?'],
  },
  hasil: {
    mode: 'M2',
    optional: true,
    minChars: 40,
    title: 'Apa yang berubah karena aksimu?',
    help: 'Opsional, tapi sangat disarankan. Untuk orang lain, tim, atau dirimu. Tidak harus angka.',
    placeholder: 'Perubahan yang kamu lihat',
    example: 'Siswa mulai merawat tanaman sendiri dan sekolah menjadikan kebun itu kegiatan rutin tiap Jumat.',
    prompts: ['Apa yang berbeda setelahnya?', 'Siapa yang merasakan?'],
  },
  pelajaran: {
    mode: 'M2',
    optional: true,
    minChars: 30,
    title: 'Apa yang kamu tahu atau bisa sekarang, yang dulu belum?',
    help: 'Opsional, tapi sangat disarankan.',
    placeholder: 'Aku belajar bahwa',
    example: 'Aku belajar bahwa anak lebih cepat paham lewat praktik daripada ceramah.',
    prompts: ['Apa yang mengejutkanmu?', 'Apa yang akan kamu ulang?'],
  },
}

/** Pertanyaan Langkah 2 dan 3. `ai` = draf simulasi yang dibuat dari jawaban sebelumnya. */
export const STEPS = [
  {
    key: 'l2',
    number: '2',
    title: 'Peta diri',
    subtitle: 'Ikigai dan SWOT',
    description: 'Temukan titik temu antara yang kamu suka, kamu kuasai, dan dibutuhkan sekitarmu.',
    questions: [
      {
        key: 'ikigai.suka',
        group: 'Ikigai',
        mode: 'M3',
        title: 'Kegiatan apa yang bikin kamu lupa waktu?',
        help: 'Yang tetap mau kamu kerjakan walau tidak dinilai.',
        placeholder: 'Aku suka',
        example: 'Aku suka menjelaskan hal rumit jadi sederhana, terutama ke anak-anak.',
        prereq: { aksi: 3 },
        ai: {
          draft: 'Aku suka mengajar anak lewat praktik dan permainan, sampai lupa waktu saat menyiapkan materinya.',
          facts: ['Kelas Kebun Cibeureum · aksi', 'Asisten Praktikum Biologi · aksi'],
        },
      },
      {
        key: 'ikigai.kuasai',
        group: 'Ikigai',
        mode: 'M3',
        title: 'Hal apa yang sering orang minta bantuan darimu?',
        help: 'Bisa keahlian atau sifat. Lihat lagi aksi di jagoanmu.',
        placeholder: 'Orang sering minta aku',
        example: 'Teman sering minta aku merapikan rencana acara dan memimpin rapat.',
        prereq: { aksi: 3 },
        ai: {
          draft: 'Orang sering minta aku menyusun rencana kegiatan dan mengajak teman untuk ikut bergerak.',
          facts: ['Kelas Kebun Cibeureum · aksi', 'Sekretaris HIMA · aksi'],
        },
      },
      {
        key: 'ikigai.butuh',
        group: 'Ikigai',
        mode: 'M3',
        title: 'Masalah apa di sekitarmu yang ingin kamu bantu?',
        help: 'Lihat lagi situasi di pengalamanmu. Masalah kecil juga boleh.',
        placeholder: 'Di sekitarku',
        example: 'Banyak anak di desaku tidak tahu ada beasiswa untuk mereka.',
        prereq: { situasi: 2 },
        ai: {
          draft: 'Sekolah di desaku kekurangan kegiatan belajar yang dekat dengan alam, dan banyak siswanya tidak tahu jalan untuk kuliah.',
          facts: ['Kelas Kebun Cibeureum · situasi', 'Relawan Info Kuliah · situasi'],
        },
      },
      {
        key: 'ikigai.titik_temu',
        group: 'Ikigai',
        mode: 'M3',
        title: 'Di mana ketiganya bertemu?',
        help: 'Satu kalimat yang menyatukan suka, kuasai, dan butuh.',
        placeholder: 'Aku ingin',
        example: 'Aku ingin memakai kemampuanku mengajar untuk membuka jalan kuliah bagi anak desa.',
        prereq: { answers: ['ikigai.suka', 'ikigai.kuasai', 'ikigai.butuh'] },
        ai: {
          draft: 'Aku ingin mengajar sains lewat praktik dan membuka jalan kuliah bagi anak-anak di desaku.',
          facts: ['Ikigai · suka', 'Ikigai · kuasai', 'Ikigai · butuh'],
        },
      },
      {
        key: 'swot.s',
        group: 'SWOT',
        mode: 'M3',
        title: 'Apa yang kamu bisa lebih baik dari kebanyakan orang?',
        help: 'Kekuatan yang terlihat di jagoanmu.',
        placeholder: 'Kekuatanku',
        example: 'Membuat materi jadi seru dan mengajak orang ikut bergerak.',
        prereq: { jagoan: 3 },
        ai: {
          draft: 'Merancang kegiatan belajar yang praktis dan mengajak teman sebaya ikut terlibat.',
          facts: ['Jagoan · Kelas Kebun Cibeureum', 'Jagoan · Relawan Info Kuliah'],
        },
      },
      {
        key: 'swot.w',
        group: 'SWOT',
        mode: 'M1',
        title: 'Apa yang masih sering menyulitkanmu?',
        help: 'Jujur saja. Ini hanya untukmu.',
        placeholder: 'Aku masih',
        example: 'Sering ambil terlalu banyak tugas sekaligus, jadi beberapa selesai mepet.',
      },
      {
        key: 'swot.o',
        group: 'SWOT',
        mode: 'M4',
        title: 'Kesempatan apa yang ada di sekitarmu?',
        help: 'Program, komunitas, atau beasiswa yang bisa kamu pakai.',
        placeholder: 'Kesempatanku',
        example: 'Kampus membuka hibah pengabdian mahasiswa, dan desa punya lahan kosong.',
        ai: {
          draft: 'Hibah pengabdian kampus, komunitas guru muda di kabupaten, dan beasiswa lanjutan yang mencari calon pendidik.',
          facts: ['Profil · Pendidikan', 'Beasiswa pilihanmu'],
        },
      },
      {
        key: 'swot.t',
        group: 'SWOT',
        mode: 'M1',
        title: 'Apa yang bisa menghambat rencanamu?',
        help: 'Hal di luar kendalimu.',
        placeholder: 'Hambatanku',
        example: 'Harus membantu ekonomi keluarga, jadi waktu belajar terbatas.',
      },
      {
        key: 'benang_merah',
        group: 'Benang merah',
        mode: 'M3',
        title: 'Apa benang merah ceritamu?',
        help: 'Tiga kalimat: dari mana kamu tumbuh, siapa kamu sekarang, dan ke mana kamu mau.',
        placeholder: 'Akar, sekarang, arah',
        example:
          'Akar: aku tumbuh dari desa yang jauh dari informasi kuliah. Sekarang: aku pengajar yang membuat sains terasa dekat. Arah: aku ingin membuka jalan kuliah bagi anak desa.',
        prereq: { answers: ['ikigai.titik_temu', 'swot.s'] },
        ai: {
          draft:
            'Akar: aku anak pertama di keluargaku yang kuliah, lewat jalur afirmasi. Sekarang: aku pengajar yang membuat sains terasa dekat lewat praktik. Arah: aku ingin anak desa lain tidak berhenti di SMA.',
          facts: ['Profil · jalur afirmasi', 'Ikigai · titik temu', 'SWOT · kekuatan'],
        },
      },
    ],
  },
  {
    key: 'l3a',
    number: '3A',
    title: 'Arah',
    subtitle: 'Wajib',
    description: 'Masa depan yang personal dan peduli pada sekitarmu.',
    questions: [
      {
        key: 'arah.keresahan',
        group: 'Arah',
        mode: 'M1',
        title: 'Hal apa yang paling bikin kamu resah?',
        help: 'Kejadian nyata yang kamu lihat sendiri. Kapan terakhir kamu kesal melihat temanmu menyerah?',
        placeholder: 'Aku resah karena',
        example: 'Teman-teman SMA-ku berhenti sekolah karena tidak tahu ada beasiswa untuk mereka.',
      },
      {
        key: 'arah.alasan',
        group: 'Arah',
        mode: 'M1',
        title: 'Kenapa ini penting buatmu?',
        help: 'Hubungan masalah ini dengan hidupmu.',
        placeholder: 'Ini penting karena',
        example: 'Aku sendiri bisa kuliah karena beasiswa afirmasi. Kalau tidak tahu jalannya, aku juga mungkin berhenti.',
      },
      {
        key: 'arah.masa_depan',
        group: 'Arah',
        mode: 'M3',
        title: '10 tahun lagi, kamu ingin jadi siapa dan berkontribusi apa?',
        help: 'Personal dan peduli. Boleh besar, asal jujur.',
        placeholder: 'Aku ingin',
        example: 'Aku ingin memimpin sekolah yang membuat setiap lulusannya tahu jalan kuliahnya.',
        prereq: { answers: ['arah.keresahan', 'ikigai.titik_temu'] },
        ai: {
          draft: 'Aku ingin menjadi kepala sekolah di kabupatenku dan memastikan setiap lulusan tahu jalur kuliah dan beasiswanya.',
          facts: ['Arah · keresahan', 'Ikigai · titik temu'],
        },
      },
      {
        key: 'arah.langkah',
        group: 'Arah',
        mode: 'M1',
        title: 'Langkah kecil apa yang bisa kamu mulai tahun ini?',
        help: 'Satu langkah nyata, sekecil apa pun.',
        placeholder: 'Tahun ini aku',
        example: 'Membuka kelas info kuliah sebulan sekali di SMA asalku.',
      },
      {
        key: 'arah.kalimat',
        group: 'Arah',
        mode: 'M3',
        title: 'Kalimat arahmu',
        help: 'Satu kalimat yang akan kamu pakai di esai dan wawancara.',
        placeholder: 'Aku',
        example: 'Aku ingin memastikan anak desa tidak berhenti di SMA karena tidak tahu jalannya.',
        prereq: { answers: ['arah.masa_depan'] },
        ai: {
          draft: 'Aku ingin memastikan anak desa tidak berhenti di SMA hanya karena tidak tahu jalan menuju kuliah.',
          facts: ['Arah · keresahan', 'Arah · 10 tahun lagi'],
        },
      },
    ],
  },
  {
    key: 'l3b',
    number: '3B',
    title: 'Rencana kontribusi',
    subtitle: 'Opsional',
    description: 'Disarankan untuk beasiswa yang meminta rencana kontribusi, seperti BU dan LPDP.',
    questions: [
      {
        key: 'kontribusi.masalah',
        group: 'Masalah',
        mode: 'M2',
        minChars: 40,
        title: 'Masalah apa yang mau kamu selesaikan?',
        help: 'Spesifik: siapa dan di mana.',
        placeholder: 'Masalahnya',
        example: 'Siswa SMA di Kabupaten Kuningan banyak yang tidak melanjutkan kuliah karena tidak mendapat info beasiswa.',
      },
      {
        key: 'kontribusi.ukuran',
        group: 'Masalah',
        mode: 'M4',
        title: 'Seberapa besar masalahnya?',
        help: 'Data primer (survei atau wawancaramu) atau sekunder (BPS, jurnal). AI hanya menyarankan sumber. Angkanya dari kamu.',
        placeholder: 'Angka dan sumbernya',
        example: '[angka] lulusan SMA di kabupatenku melanjutkan kuliah, menurut [sumber], [tahun]',
        ai: {
          draft: 'Sumber yang bisa kamu cek: BPS kabupaten (angka partisipasi kuliah), Dinas Pendidikan (lulusan SMA per tahun), dan survei 20 siswa kelas 12 di SMA asalmu.',
          facts: ['Kontribusi · masalah'],
          noNumbers: true,
        },
      },
      {
        key: 'kontribusi.akar',
        group: 'Masalah',
        mode: 'M3',
        title: 'Kenapa masalah ini terjadi?',
        help: 'Akar masalah, bukan gejala. Tanya "kenapa" beberapa kali.',
        placeholder: 'Karena',
        example: 'Sekolah tidak punya pembimbing beasiswa dan alumni yang berhasil jarang kembali berbagi.',
        prereq: { answers: ['kontribusi.masalah'] },
        ai: {
          draft: 'Info beasiswa hanya beredar di kota, sekolah tidak punya pembimbing, dan alumni yang lolos jarang kembali ke sekolah asalnya.',
          facts: ['Kontribusi · masalah', 'Arah · keresahan'],
        },
      },
      {
        key: 'kontribusi.solusi_ada',
        group: 'Solusi',
        mode: 'M4',
        title: 'Solusi apa yang sudah ada?',
        help: 'Program pemerintah, komunitas, atau aplikasi.',
        placeholder: 'Yang sudah ada',
        example: 'Pameran beasiswa di kota besar dan akun info beasiswa di media sosial.',
        ai: {
          draft: 'Pameran kampus di kota besar, akun info beasiswa di media sosial, dan sosialisasi beasiswa dari sekolah.',
          facts: ['Kontribusi · masalah'],
        },
      },
      {
        key: 'kontribusi.solusi',
        group: 'Solusi',
        mode: 'M3',
        title: 'Apa solusimu untuk celahnya?',
        help: 'Bagian yang belum dijawab solusi yang sudah ada.',
        placeholder: 'Solusiku',
        example: 'Kelas keliling info beasiswa yang dibawakan alumni dari sekolah itu sendiri.',
        prereq: { answers: ['kontribusi.akar'] },
        ai: {
          draft: 'Estafet alumni: setiap alumni yang lolos beasiswa kembali ke SMA asalnya untuk membimbing 5 adik kelas sampai mendaftar.',
          facts: ['Kontribusi · akar masalah', 'Arah · langkah terdekat'],
        },
      },
      {
        key: 'kontribusi.smart',
        group: 'Solusi',
        mode: 'M4',
        title: 'Rencanakan dengan SMART',
        help: 'Spesifik, terukur, bisa dicapai, relevan, dan ada waktunya. Bagian [jumlah] kamu isi sendiri.',
        placeholder: 'S, M, A, R, T',
        example:
          'S: kelas info beasiswa. M: [jumlah] siswa dari 3 SMA. A: bersama 5 teman fasilitator. R: menjawab keresahanku soal akses informasi. T: semester pertama setelah diterima.',
        ai: {
          draft:
            'S: kelas info beasiswa oleh alumni. M: [jumlah] siswa dari 3 SMA di Kuningan. A: bersama 5 alumni penerima beasiswa. R: menjawab keresahanku soal akses informasi. T: semester pertama setelah diterima.',
          facts: ['Kontribusi · solusi', 'Arah · langkah terdekat'],
          noNumbers: true,
        },
      },
    ],
  },
]

export const ALL_QUESTIONS = STEPS.flatMap((step) =>
  step.questions.map((q) => ({ ...q, stepKey: step.key, stepTitle: step.title })),
)

export function findQuestion(key) {
  return ALL_QUESTIONS.find((q) => q.key === key) || null
}

/** Draf AI simulasi untuk bagian pengalaman (mode M2: merapikan teks user). */
export function tidyText(text) {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (!clean) return ''
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
  const joined = sentences.join(' ')
  return /[.!?]$/.test(joined) ? joined : `${joined}.`
}

/** Pengalaman awal untuk demo: 4 lengkap, sehingga pengalaman ke-5 diisi langsung saat presentasi. */
export const DEMO_EXPERIENCES = [
  {
    id: 'e1',
    kategori: 'volunteer',
    nama: 'Kelas Kebun Cibeureum',
    peran: 'Penggagas',
    tingkat: 'Kota/Kabupaten',
    tahun: '2025',
    status: 'Masih berjalan',
    situasi: 'Anak SD di Desa Cibeureum belum pernah belajar di luar kelas karena sekolahnya tidak punya kebun.',
    tugas: 'Aku diminta menyusun program belajar 6 minggu untuk 30 siswa kelas 4.',
    aksi: 'Merancang 6 sesi kelas kebun dan menyusun materi lewat permainan. Mengajak 5 teman satu angkatan jadi fasilitator. Meminjam lahan kosong milik balai desa.',
    hasil: 'Siswa mulai merawat tanaman sendiri dan sekolah menjadikan kebun itu kegiatan rutin tiap Jumat.',
    pelajaran: 'Aku belajar bahwa anak lebih cepat paham lewat praktik daripada ceramah.',
    labels: ['pendidikan', 'pengabdian', 'kepemimpinan'],
  },
  {
    id: 'e2',
    kategori: 'volunteer',
    nama: 'Relawan Info Kuliah SMA Asal',
    peran: 'Koordinator',
    tingkat: 'Kota/Kabupaten',
    tahun: '2024',
    status: 'Selesai',
    situasi: 'Hanya 6 dari 120 lulusan SMA-ku yang melanjutkan kuliah, kebanyakan karena tidak tahu soal beasiswa afirmasi.',
    tugas: 'Aku diminta guru BK membantu sosialisasi pendaftaran kuliah untuk kelas 12.',
    aksi: 'Menyusun panduan daftar beasiswa afirmasi satu halaman. Membuka sesi tanya jawab tiap Sabtu selama 2 bulan. Mendampingi siswa mengisi formulir.',
    hasil: '14 siswa mendaftar beasiswa afirmasi tahun itu.',
    pelajaran: 'Informasi yang sederhana dan didampingi lebih menggerakkan daripada brosur.',
    labels: ['pengabdian', 'komunikasi', 'pendidikan'],
  },
  {
    id: 'e3',
    kategori: 'organisasi',
    nama: 'Sekretaris HIMA Pendidikan Biologi',
    peran: 'Sekretaris',
    tingkat: 'Kampus',
    tahun: '2025',
    status: 'Selesai',
    situasi: 'Arsip kegiatan himpunan tercecer di chat pribadi pengurus lama.',
    tugas: 'Merapikan administrasi dan arsip 12 program kerja.',
    aksi: 'Membuat sistem arsip di Google Drive dengan template laporan. Melatih sekretaris divisi memakainya.',
    hasil: 'Laporan pertanggungjawaban selesai tepat waktu untuk pertama kalinya dalam 3 tahun.',
    pelajaran: '',
    labels: ['kolaborasi', 'kepemimpinan'],
  },
  {
    id: 'e4',
    kategori: 'akademik',
    nama: 'Asisten Praktikum Biologi Umum',
    peran: 'Asisten',
    tingkat: 'Kampus',
    tahun: '2025',
    status: 'Selesai',
    situasi: 'Mahasiswa baru kesulitan memakai mikroskop dan sering salah membuat preparat.',
    tugas: 'Mendampingi 2 kelas praktikum berisi 40 mahasiswa.',
    aksi: 'Membuat video panduan 3 menit untuk tiap alat. Membuka konsultasi sebelum praktikum dimulai.',
    hasil: '',
    pelajaran: '',
    labels: ['akademik', 'pendidikan'],
  },
]

/** Pengalaman ke-5 yang diisi saat demo dengan tombol "Pakai contoh". */
export const DEMO_FIFTH = {
  kategori: 'lomba',
  nama: 'Lomba Inovasi Pembelajaran Sains',
  peran: 'Ketua tim',
  tingkat: 'Provinsi',
  tahun: '2026',
  status: 'Selesai',
  situasi: 'Guru di SD mitra kesulitan menjelaskan fotosintesis tanpa alat peraga.',
  tugas: 'Aku memimpin tim 3 orang membuat media belajar yang murah.',
  aksi: 'Merancang kit fotosintesis dari botol bekas. Mengujinya di 2 kelas dan merevisi panduannya dari masukan guru.',
  hasil: 'Juara 2 tingkat provinsi dan kit dipakai di 2 SD mitra.',
  pelajaran: 'Aku belajar bahwa ide terbaik datang dari menguji langsung di kelas.',
}
