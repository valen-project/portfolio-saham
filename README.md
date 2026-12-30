# Portofolio Saham — Rafi Pratama

Satu halaman portofolio saham dengan navbar di sisi kiri, palet maroon–hitam–navy, dan animasi halus. Dibangun dengan HTML, CSS, dan JavaScript vanilla tanpa build tool.

## Cara melihat

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
cd portfolio-saham
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Isi yang perlu disesuaikan

- Nama dan tagline: `index.html` (teks "Rafi Pratama", hero, footer).
- Email dan LinkedIn: `index.html` (`halo@rafipratama.id`, tautan LinkedIn).
- Data saham: tabel di bagian Portofolio — kode, nama, sektor, jumlah, harga, nilai, dan hasil. Sesuaikan juga total di `tfoot` dan ringkasan di hero.
- Angka statistik: `data-count` pada `dd` di hero (jumlah posisi, return, dan nilai aset).
- Grafik: path SVG di `index.html` (garis portofolio dan perbandingan IHSG).
- Warna: variabel di bagian `:root` pada `styles.css`.

## Catatan

Semua harga, nilai, dan persentase bersifat ilustrasi untuk contoh, bukan rekomendasi investasi. Ganti dengan data pribadi sebelum publikasi.

## Fitur

- Navigasi samping tetap di posisi, dengan indikator menu aktif dan `aria-current`.
- Menu mobile off-canvas dengan overlay, tombol hamburger, dan penanganan tombol Escape.
- Animasi muncul saat scroll (IntersectionObserver), counter angka, dan penggambaran garis SVG.
- Responsif dari 390 px ke desktop lebar.
- Mendukung `prefers-reduced-motion`, serta aksesibilitas seperti skip link, label, fokus, dan `aria-current`.