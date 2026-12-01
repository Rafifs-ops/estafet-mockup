/**
 * Tur produk per halaman. Bahasa sederhana untuk juri: apa ini, kenapa penting.
 * target = atribut data-tour di halaman. Tanpa target = kartu di tengah.
 */
export const TOURS = {
  landing: [
    { target: 'hero', title: 'ESTAFET dalam satu kalimat', text: 'Penerima KIP Kuliah mengenal dirinya sekali, lalu bisa mendaftar banyak beasiswa lanjutan dari satu tempat.' },
    { target: 'preview', title: 'Seperti ini aplikasinya', text: 'Lintasan 4 etape, satu langkah berikutnya, dan tiket untuk setiap beasiswa.' },
    { target: 'cycle', title: 'Yang membuatnya berbeda', text: 'Setiap yang lolos membimbing adik dari latar yang sama. Satu keberhasilan menular ke berikutnya.' },
  ],
  dashboard: [
    { title: 'Selamat datang di ESTAFET', text: 'Ini ruang persiapan beasiswa untuk penerima KIP Kuliah. Sekali kenal diri, bisa daftar banyak beasiswa.' },
    { target: 'lane', title: 'Lintasan 4 etape', text: 'Perjalanan dibagi 4 etape seperti lari estafet. Tongkat emas menunjukkan posisimu sekarang.' },
    { target: 'next', title: 'Satu langkah berikutnya', text: 'User tidak perlu bingung. Sistem selalu menunjukkan satu hal yang harus dikerjakan sekarang.' },
    { target: 'tracks', title: 'Banyak beasiswa sekaligus', text: 'Sampai 5 beasiswa dikejar bersamaan dari satu persiapan. Gagal satu, masih ada jalur lain.' },
  ],
  roadmap: [
    { target: 'active-phase', title: 'Roadmap belajar', text: 'Langkah dibuka satu per satu supaya fokus. Yang menyala emas adalah langkah sekarang.' },
    { target: 'clouds', title: 'Fase berikutnya tertutup awan', text: 'Fase depan disembunyikan agar user tidak kewalahan. Terbuka setelah fase aktif selesai.' },
  ],
  'kenali-diri': [
    { target: 'hero', title: 'Kenali diri', text: 'Tahap paling penting. Semua cerita di sini dipakai ulang untuk esai, berkas, dan wawancara.' },
    { target: 'collection', title: 'Koleksi kategori', text: 'Pengalaman dikumpulkan seperti koleksi. Setiap kategori baru memberi lencana kecil.' },
    { target: 'experiences', title: 'Cerita dengan STAR+L', text: 'Situasi, Tugas, Aksi, Hasil, Pelajaran. Huruf berwarna menunjukkan bagian yang sudah terisi.' },
    { target: 'steps', title: 'Langkah 2 dan 3', text: 'Peta diri, arah, dan rencana kontribusi terbuka setelah ceritamu cukup.' },
  ],
  experience: [
    { target: 'starl', title: 'Satu pertanyaan per layar', text: 'Pertanyaan dipecah kecil-kecil supaya tidak berat. Huruf menyala menunjukkan bagian yang sedang diisi.' },
    { target: 'answer', title: 'Contoh selalu ada', text: 'Setiap kolom punya contoh dan pemicu ide. User tidak pernah mulai dari kertas kosong.' },
    { target: 'cta', title: 'Simpan, dapat XP', text: 'Setiap simpan memberi XP. Kemenangan kecil membuat user mau lanjut.' },
  ],
  question: [
    { target: 'mode', title: 'Jawab sendiri atau minta AI', text: 'User boleh memilih. AI hanya menyusun dari cerita user sendiri, jadi jawabannya tidak generik.' },
    { target: 'answer', title: 'AI terkunci kalau bahan kurang', text: 'Kalau cerita belum cukup, AI menolak membantu dan menunjukkan apa yang harus dilengkapi dulu.' },
  ],
  jagoan: [
    { target: 'hero', title: 'Pilih jagoan', text: 'Dari semua pengalaman, pilih 3-6 yang paling kuat. Inilah cerita utama di esai dan wawancara.' },
    { target: 'ai', title: 'Saran dari AI', text: 'AI menyarankan pengalaman yang punya benang merah yang sama. Keputusan tetap di tangan user.' },
  ],
  'peta-diri': [
    { target: 'ikigai', title: 'Ikigai', text: 'Titik temu antara yang disukai, dikuasai, dan dibutuhkan sekitar. Ini inti cerita diri.' },
    { target: 'swot', title: 'SWOT dan benang merah', text: 'Kekuatan, kelemahan, peluang, ancaman, lalu disatukan jadi tiga kalimat: akar, sekarang, arah.' },
  ],
  'profil-diri': [
    { target: 'hero', title: 'Profil diri', text: 'Semua jawaban jadi satu profil. Bisa diatur untuk tiap beasiswa dan diekspor.' },
    { target: 'thread', title: 'Benang merah', text: 'Dari mana user tumbuh, siapa dia sekarang, dan ke mana dia mau. Ini yang dicari pewawancara.' },
  ],
  jalur: [
    { target: 'ticket', title: 'Tiket beasiswa', text: 'Setiap beasiswa punya tiket sendiri: tahap seleksi dan sisa waktu.' },
    { target: 'steps', title: 'Langkah khusus beasiswa', text: 'Berkas, esai, dan tes disesuaikan per beasiswa, tapi bahannya diambil dari Profil Diri.' },
    { target: 'submit', title: 'Submit di situs resmi', text: 'ESTAFET tidak mendaftarkan atas nama user. User submit sendiri, lalu lapor hasilnya.' },
  ],
  berkas: [
    { target: 'ring', title: 'Sekali unggah, dipakai berkali-kali', text: 'Berkas yang sama otomatis dipakai di semua jalur. Tidak perlu menyiapkan ulang.' },
  ],
  esai: [
    { target: 'bar', title: 'Esai per blok', text: 'Esai dipecah 6 blok dengan porsi yang jelas. Kontribusi mendapat porsi terbesar.' },
    { target: 'source', title: 'Bahan sudah tersedia', text: 'Setiap blok menunjukkan bahan dari Profil Diri. AI hanya merapikan, tidak menulis esai sekali klik.' },
  ],
  estafet: [
    { target: 'loop', title: 'Inti gagasan ESTAFET', text: 'Penerima KIP Kuliah yang lolos membimbing adik dari latar yang sama. Tongkatnya terus berpindah tangan.' },
    { target: 'join', title: 'Jadi kakak estafet', text: 'Setelah lolos, user memilih bagian yang ingin dibimbing. Satu yang lolos membuka jalan untuk berikutnya.' },
  ],
  recommendation: [
    { target: 'list', title: 'Beasiswa yang cocok', text: 'Sistem mencocokkan profil dengan syarat tiap beasiswa. Hasilnya label, bukan skor yang membingungkan.' },
  ],
}
