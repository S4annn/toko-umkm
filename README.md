# Senja Roastery · Toko online UMKM

Toko online untuk usaha kecil yang menerima pesanan lewat **WhatsApp**: pembeli memilih produk, mengisi data pengiriman, lalu ringkasan pesanan lengkap otomatis terkirim ke WhatsApp penjual. Tanpa server, tanpa biaya bulanan, dan tanpa perlu akun.

> Senja Roastery adalah toko fiktif yang dibuat untuk proyek portofolio. Toko ini cocok dipasangkan dengan [Laku](https://github.com/S4annn/kasir-umkm), aplikasi kasir offline untuk mencatat penjualan di toko fisik.

![Beranda](docs/beranda.png)

## Fitur

**Untuk pembeli**
- Katalog dengan kategori, pencarian (nama, asal, catatan rasa), dan urutan (terlaris, terbaru, harga).
- Halaman detail produk dengan pilihan ukuran, jenis gilingan, dan jumlah. Harga ikut berubah langsung.
- Favorit yang tersimpan di perangkat.
- Keranjang dengan indikator gratis ongkir, tombol urungkan saat menghapus, dan kode promo.
- Checkout: pilihan pengiriman (ambil di toko, kurir lokal, ekspedisi) dengan ongkir otomatis, dan metode bayar (transfer, QRIS, bayar di tempat khusus area lokal).
- Pesanan dikirim sebagai pesan WhatsApp yang sudah rapi, lengkap dengan nomor pesanan.
- Riwayat pesanan dan tombol "pesan lagi".
- Tautan langsung ke produk (`#p/nama-produk`) yang bisa dibagikan.

**Untuk pemilik toko**
- Semua produk, harga, promo, ongkir, dan nomor WhatsApp diatur di satu file: `products.js`.
- Stok yang hampir habis otomatis diberi label "Sisa n", dan produk habis tidak bisa dibeli.

| Detail produk | Keranjang | HP |
|---|---|---|
| ![Produk](docs/produk.png) | ![Keranjang](docs/keranjang.png) | ![HP](docs/mobile.png) |

## Teknologi

- **HTML, CSS, dan JavaScript murni**, tanpa framework dan tanpa proses build
- **localStorage** untuk keranjang, favorit, dan riwayat pesanan
- **WhatsApp Click to Chat** (`wa.me`) untuk mengirim pesanan
- Ilustrasi produk digambar sendiri dengan **SVG**, jadi tidak butuh foto produk
- Responsif dan aksesibel: navigasi keyboard, label ARIA, dan menghormati pengaturan "kurangi animasi"

## Menyesuaikan untuk toko lain

Buka `products.js`, lalu ubah:

```js
const STORE = {
  name: 'Nama Toko',
  wa: '628xxxxxxxxxx',   // nomor WhatsApp penjual
  promos: { ... },       // kode promo
  shipping: [ ... ]      // pilihan dan biaya pengiriman
};
const PRODUCTS = [ ... ]; // daftar produk
```

## Menjalankan secara lokal

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Kode promo untuk dicoba: `SENJA10` (diskon 10% minimal Rp100.000) dan `ONGKIRGRATIS`.

---

Dibuat oleh [Sandy Teuku Pranata](https://sandyytp-portofolio.my.id).
