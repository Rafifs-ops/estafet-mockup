# ESTAFET · Prototype

**Sekali Siap untuk Banyak Beasiswa, Gratis bagi yang Membutuhkan.**

Prototype klikabel **ESTAFET**: platform yang membantu anak muda dari keluarga terbatas
mengenal diri sekali, menemukan beasiswa lanjutan yang cocok (BU, LPDP, dan lainnya), menyiapkan
berkas sampai submit, lalu meneruskan bimbingan ke adik tingkat (Awardee Loop).

Semua data hardcode, tanpa backend, tanpa API, dan tanpa autentikasi. Fitur AI disimulasikan dengan
respons statis dan jeda buatan. Tanggal dan syarat beasiswa adalah contoh.

## Menjalankan

```sh
npm install
npm run dev      # http://localhost:5173
npm run build
```

Tech stack: Vue 3 (`<script setup>`), Vite, Tailwind CSS v4, Pinia, Vue Router.

## Alur demo (4 etape)

1. `/` landing → `/profiling/1-8` profiling → `/rekomendasi` pilih sampai 5 jalur (label, tanpa skor angka).
2. **Etape 1 · Kenali diri** `/kenali-diri`
   - Langkah 1 Jejak pengalaman: satu pertanyaan per layar, STAR+L (Hasil dan Pelajaran opsional), lalu pilih 3-6 **Jagoan**.
   - Langkah 2 Peta diri: Ikigai 3 lingkaran (tanpa "dibayar"), SWOT, Benang merah. Ringkasan di `/kenali-diri/peta-diri`.
   - Langkah 3A Arah (wajib) dan 3B Rencana kontribusi (opsional, disarankan jika beasiswa butuh kontribusi).
   - Mode jawaban: M1 wajib user, M2 user menulis lalu "Rapikan dengan AI", M3/M4 toggle "Jawab sendiri / Minta bantuan AI".
     Bantuan AI terkunci sampai ada cukup bahan dari jawaban sebelumnya.
3. **Etape 2 · Profil diri** `/profil-diri`: satu profil, diatur per beasiswa, ekspor PDF (print).
4. **Etape 3 · Jalur beasiswa** `/jalur/:id`: tiket tahap seleksi, checklist berkas (otomatis / unggah sekali / khusus),
   esai 6 blok dengan bar proporsi, rencana tes bahasa, tombol "Aku sudah submit", lapor hasil per tahap.
5. **Etape 4 · Teruskan estafet** `/estafet`: siklus pejuang afirmasi → dibimbing kakak → lolos → membimbing adik.

**Mode presentasi:** di `/kenali-diri` ada tombol kecil "Mode presentasi" untuk mengisi Langkah 1-3 dengan contoh,
lalu langsung demo jalur beasiswa. Setiap layar isian juga punya tombol "Pakai contoh". Reset ada di bawah sidebar.

## Struktur penting

```
src/data/kenaliDiri.js   bank pertanyaan L1-L3, mode, syarat AI, draf AI simulasi, data contoh persona
src/data/jalur.js        berkas, esai 6 blok, rencana tes, kakak estafet (contoh)
src/data/scholarships.js daftar beasiswa (BU dan LPDP memakai tautan resmi; tanggal contoh), DISCLAIMER
src/stores/journey.js    state perjalanan: pengalaman, jagoan, jawaban, jalur, estafet, lintasan 4 etape
src/components/journey/  RelayLane (lintasan + tongkat), QuestionScreen (layar satu pertanyaan), StarlStrip
```

## Untuk juri

Landing (`/`) adalah penjelasan gagasan: masalah dengan angka dari poster, 5 langkah di jalur berkelok
(tongkat bergerak mengikuti scroll), perbedaan, dan visi. Tombol **Coba prototype** masuk langsung sebagai
akun demo Farhan. Saat pertama masuk, cerita pembuka menjelaskan 5 langkah yang sama dengan poster,
lalu tur singkat di tiap halaman.

## Tur produk

Setiap halaman punya tur singkat (sorotan + kartu penjelasan) yang muncul otomatis saat pertama dibuka,
dengan tombol **Lewati tur**. Putar ulang lewat tombol "Tur halaman ini" di sidebar (desktop) atau ikon
play di header (HP). Isi tur ada di `src/data/tours.js`.

## Arah desain

Mengikuti mockup Kenali Diri: panel atas berwarna per langkah, huruf STAR+L berwarna, tombol 3D gold,
kartu membulat besar, latar krem, layar menang dengan konfeti, cincin progres. Navy dan gold dari logo. Tanda tangan visual: **tongkat estafet** (bar gold kecil)
yang hanya menandai posisi user dan jagoan. Pass desain mengikuti prinsip [unslop](https://github.com/heydamir/unslop)
oleh Damir Sokolovsky (CC BY 4.0): tanpa gradasi warna, emoji, label huruf kapital, atau animasi berulang.

## Pembaruan alur (Desember 2026)

- **Coba prototype** dimulai dari profiling beasiswa: satu pertanyaan per layar, jawaban demo sudah terisi, cukup tekan Lanjut. Tombol **Lewati** langsung masuk ke web.
- **Progres demo setengah jalan**: 5 pengalaman, 3 jagoan, Peta Diri selesai, Arah sebagian, berkas dan 2 blok esai Beasiswa Unggulan terisi. Semua isian kosong langsung terisi contoh.
- **SFX variatif** (Web Audio, tanpa file): klik, pilih, centang, unggah, jagoan, AI, lanjut, kembali, berhasil. Bisa dimatikan dari tombol suara.
- **Animasi scroll dua arah** di semua halaman (`v-auto-reveal`), dan panggung sistem di landing yang maju saat scroll turun dan mundur saat scroll naik (`v-scrub`).
- **Liquid glass lebih pekat** supaya teks di sidebar tetap terbaca.
- Sasaran diperluas: anak muda yang membutuhkan dan beasiswa afirmasi.
