# Toko WA · Pembuat toko online UMKM dengan pesanan lewat WhatsApp

Layanan gratis untuk usaha kecil yang ingin punya toko online tanpa ribet. Penjual mengisi info toko, produk (dengan foto, varian, dan stok), pilihan pengiriman, dan kode promo, lalu langsung mendapat link toko sendiri, misalnya `/t/keripik-bu-sri`. Pembeli memilih produk dan mengisi alamat, lalu ringkasan pesanan yang rapi terkirim ke WhatsApp penjual.

- **Buat toko:** halaman utama (`/`)
- **Contoh toko:** `/demo` (Senja Roastery, toko kopi contoh)
- **Toko pengguna:** `/t/<nama-toko>`
- **Kelola toko:** `/kelola`

![Beranda](docs/builder-beranda.png)

## Fitur

**Untuk penjual**
- Editor toko: nama, nomor WhatsApp, slogan, cerita toko, kota, jam buka, alamat, dan warna toko.
- Produk dengan foto. Foto otomatis dikecilkan di perangkat sebelum diunggah. Varian bisa punya harga berbeda, stok opsional, dan produk bisa disembunyikan.
- Pengiriman dengan ongkir masing-masing, opsi bayar di tempat (COD), dan batas gratis ongkir.
- Kode promo berupa diskon persen atau gratis ongkir, dengan minimal belanja.
- Draf tersimpan otomatis di perangkat. Perubahan langsung tampil di toko setelah disimpan.
- Tanpa akun: setiap toko punya **link kelola rahasia** untuk mengedit dari perangkat mana pun.

**Untuk pembeli**
- Katalog dengan kategori, pencarian, urutan, dan favorit.
- Detail produk dengan pilihan varian dan jumlah. Produk habis tidak bisa dipesan.
- Keranjang dengan kode promo, ongkir otomatis, dan indikator gratis ongkir.
- Pesanan terkirim sebagai pesan WhatsApp lengkap dengan nomor pesanan, ditambah riwayat dan tombol "pesan lagi".

| Editor | Toko pengguna |
|---|---|
| ![Editor](docs/builder-editor.png) | ![Toko](docs/toko-pengguna.png) |

## Teknologi

- Frontend **HTML, CSS, dan JavaScript murni**, tanpa framework dan tanpa build
- **Netlify Functions** (`netlify/functions/stores.mts`) sebagai API
- **Netlify Blobs** untuk menyimpan data toko dan foto produk
- Kunci edit disimpan sebagai hash SHA-256, jadi server tidak menyimpan kunci aslinya
- **WhatsApp Click to Chat** (`wa.me`) untuk mengirim pesanan

## API

| Metode | Path | Keterangan |
|---|---|---|
| POST | `/api/stores` | Membuat toko dan mengembalikan `slug` serta `editKey` |
| GET | `/api/stores/:slug` | Data publik toko |
| PUT | `/api/stores/:slug` | Mengubah toko (header `x-edit-key`) |
| DELETE | `/api/stores/:slug` | Menghapus toko (header `x-edit-key`) |
| POST | `/api/stores/:slug/images` | Mengunggah foto (data URL, maksimal 1,5 MB) |
| GET | `/api/img/:id` | Foto produk |

## Deploy

1. Hubungkan repo ini ke Netlify (tanpa build command, publish directory `.`).
2. Netlify otomatis memasang Functions dan Blobs. Tidak perlu database atau environment variable.

Untuk menjalankan secara lokal: `npm install` lalu `npx netlify dev`.

## Lisensi

MIT
