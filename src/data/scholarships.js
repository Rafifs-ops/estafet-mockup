export const FIELD_OPTIONS = [
  'Teknologi',
  'Bisnis',
  'Sosial & Humaniora',
  'Pendidikan',
  'Kesehatan',
  'Engineering',
  'Seni & Desain',
  'Pertanian',
]

/** Catatan yang wajib tampil di setiap halaman beasiswa. */
export const DISCLAIMER =
  'ESTAFET adalah platform persiapan, bukan penyelenggara. Pendaftaran selalu gratis di situs resmi. Tanggal dan syarat di demo ini contoh.'

/**
 * Dataset dummy beasiswa. Semua syarat dipakai untuk menghitung skor match
 * di stores/scholarship.js (tanpa backend).
 */
export const scholarships = [
  {
    id: 'beasiswa-unggulan',
    name: 'Beasiswa Unggulan',
    organizer: 'Kemendikdasmen',
    level: 'S2',
    location: 'Dalam Negeri',
    city: 'Seluruh Indonesia',
    quota: 0,
    minGpa: 3.25,
    maxAge: 35,
    requiresSktm: false,
    deadline: '2027-03-15',
    fields: [],
    website: 'https://beasiswaunggulan.kemendikdasmen.go.id',
    highlight: 'Pendanaan studi untuk masyarakat berprestasi. Esai diketik langsung di sistem.',
    butuhKontribusi: true,
    tahap: ['Administrasi', 'Wawancara', 'Pengumuman'],
    tes: { nama: 'Tes bahasa (UKBI/TOEFL)', target: 'Sesuai pedoman tahun berjalan' },
    contoh: true,
  },
  {
    id: 'lpdp-reguler',
    name: 'LPDP Reguler',
    organizer: 'Lembaga Pengelola Dana Pendidikan',
    level: 'S2',
    location: 'Dalam Negeri',
    city: 'Seluruh Indonesia',
    quota: 0,
    minGpa: 3.0,
    maxAge: 35,
    requiresSktm: false,
    deadline: '2027-04-10',
    fields: [],
    website: 'https://lpdp.kemenkeu.go.id',
    highlight: 'Beasiswa magister dan doktor dengan komitmen kontribusi untuk Indonesia.',
    butuhKontribusi: true,
    tahap: ['Administrasi', 'Tes Bakat Skolastik', 'Wawancara', 'Pengumuman'],
    tes: { nama: 'TOEFL ITP', target: 'Sesuai pedoman tahun berjalan' },
    contoh: true,
  },
  {
    id: 'afirmasi-guru-daerah',
    name: 'Beasiswa Guru Daerah',
    organizer: 'Yayasan Pendidikan Nusantara',
    level: 'S2',
    location: 'Dalam Negeri',
    city: 'Yogyakarta',
    quota: 40,
    minGpa: 3.2,
    maxAge: 30,
    requiresSktm: true,
    deadline: '2027-02-20',
    fields: ['Pendidikan', 'Sosial & Humaniora'],
    website: 'https://example.com/guru-daerah',
    highlight: 'Untuk lulusan yang mau kembali mengajar di daerah asal.',
    butuhKontribusi: true,
    tahap: ['Administrasi', 'Esai', 'Wawancara', 'Pengumuman'],
    tes: null,
  },
  {
    id: 'riset-unggul',
    name: 'Beasiswa Riset Unggul',
    organizer: 'Lembaga Riset Indonesia',
    level: 'S2',
    location: 'Dalam Negeri',
    city: 'Bandung',
    quota: 40,
    minGpa: 3.4,
    maxAge: 32,
    requiresSktm: false,
    deadline: '2027-01-25',
    fields: ['Kesehatan', 'Teknologi', 'Pertanian'],
    website: 'https://example.com/riset-unggul',
    highlight: 'Dukungan riset tesis dan publikasi ilmiah.',
    butuhKontribusi: false,
    tahap: ['Administrasi', 'Proposal riset', 'Wawancara', 'Pengumuman'],
    tes: null,
  },
  {
    id: 'magister-global',
    name: 'Beasiswa Magister Global',
    organizer: 'Global Futures Foundation',
    level: 'S2',
    location: 'Luar Negeri',
    city: 'Singapura',
    quota: 25,
    minGpa: 3.5,
    maxAge: 30,
    requiresSktm: false,
    deadline: '2027-02-28',
    fields: ['Bisnis', 'Teknologi', 'Sosial & Humaniora'],
    website: 'https://example.com/magister-global',
    highlight: 'Studi magister di Asia Tenggara dengan tunjangan riset.',
    butuhKontribusi: true,
    tahap: ['Administrasi', 'Motivation letter', 'Wawancara', 'Pengumuman'],
    tes: { nama: 'IELTS', target: '6.5' },
  },
  {
    id: 'kreatif-muda',
    name: 'Beasiswa Kreatif Muda',
    organizer: 'Yayasan Seni Nusantara',
    level: 'S1',
    location: 'Dalam Negeri',
    city: 'Denpasar',
    quota: 35,
    minGpa: 2.9,
    maxAge: 24,
    requiresSktm: false,
    deadline: '2027-01-30',
    fields: ['Seni & Desain', 'Sosial & Humaniora'],
    website: 'https://example.com/kreatif-muda',
    highlight: 'Beasiswa untuk mahasiswa dengan portofolio kreatif.',
    butuhKontribusi: false,
    tahap: ['Administrasi', 'Portofolio', 'Wawancara', 'Pengumuman'],
    tes: null,
  },
  {
    id: 'doktoral-global',
    name: 'Beasiswa Doktoral Global',
    organizer: 'Erasmus Knowledge Network',
    level: 'S3',
    location: 'Luar Negeri',
    city: 'Belanda',
    quota: 12,
    minGpa: 3.6,
    maxAge: 35,
    requiresSktm: false,
    deadline: '2027-03-01',
    fields: [],
    website: 'https://example.com/doktoral-global',
    highlight: 'Program doktoral penuh dengan kolaborasi lintas universitas.',
    butuhKontribusi: true,
    tahap: ['Administrasi', 'Proposal', 'Wawancara', 'Pengumuman'],
    tes: { nama: 'IELTS', target: '7.0' },
  },
]

export function getScholarship(id) {
  return scholarships.find((item) => item.id === id) || null
}

/** Mengembalikan jumlah hari menuju deadline dari tanggal hari ini. */
export function daysUntil(dateString) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${dateString}T00:00:00`)
  const diff = Math.round((target - today) / 86_400_000)
  return diff
}

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

export function formatDate(dateString) {
  if (!dateString) return '-'
  const date = new Date(`${dateString}T00:00:00`)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}
