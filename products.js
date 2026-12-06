/* Data toko. Pemilik cukup mengubah file ini untuk menambah atau mengganti produk. */
var STORE = {
  name: 'Senja Roastery',
  slug: 'demo',
  demo: true,
  color: '#c2562d',
  freeShipMin: 150000,
  about: 'Senja Roastery berawal dari kedai kopi kecil yang ingin mengenalkan kopi Nusantara dengan cara sederhana. Kami menyangrai sendiri setiap minggu dan bekerja sama langsung dengan petani.',
  tagline: 'Kopi lokal disangrai segar di Yogyakarta',
  wa: '6281234567890', // nomor WhatsApp penjual (contoh), format 62…
  city: 'Yogyakarta',
  address: 'Jl. Kaliurang Km 5, Sleman, Yogyakarta',
  hours: 'Setiap hari, 08.00–21.00',
  promos: { SENJA10: { type: 'pct', v: 10, min: 100000, label: 'Diskon 10% min. belanja Rp100.000' }, ONGKIRGRATIS: { type: 'ship', v: 0, min: 150000, label: 'Gratis ongkir min. belanja Rp150.000' } },
  shipping: [
    { id: 'pickup', name: 'Ambil di toko', desc: 'Siap dalam 1 jam', cost: 0, cod: true },
    { id: 'local', name: 'Kurir lokal Jogja', desc: 'Sampai hari ini', cost: 12000, cod: true, freeOk: true },
    { id: 'jawa', name: 'Ekspedisi Pulau Jawa', desc: '2–3 hari kerja', cost: 18000 },
    { id: 'luar', name: 'Ekspedisi luar Jawa', desc: '3–6 hari kerja', cost: 35000 }
  ]
};

var CATS = ['Biji kopi', 'Drip bag', 'Alat seduh', 'Merchandise'];

/* art: jenis ilustrasi, c: warna utama, a: warna aksen */
var PRODUCTS = [
  { id: 'gayo-wine', cat: 'Biji kopi', name: 'Aceh Gayo Wine', origin: 'Gayo, Aceh', process: 'Natural', roast: 'Medium', notes: ['Anggur merah', 'Cokelat hitam', 'Rempah'], desc: 'Biji arabika dari dataran tinggi Gayo yang difermentasi lebih lama. Manis, kompleks, dan cocok diseduh manual.', art: 'bag', c: '#6b1f2a', a: '#f4c7a1', price: { '100 g': 62000, '250 g': 135000, '1 kg': 480000 }, grind: true, stock: 24, best: true, rating: 4.9, sold: 312 },
  { id: 'kintamani', cat: 'Biji kopi', name: 'Bali Kintamani', origin: 'Kintamani, Bali', process: 'Full wash', roast: 'Light', notes: ['Jeruk', 'Gula aren', 'Bersih'], desc: 'Kopi dari lereng Gunung Batur dengan rasa jeruk yang segar. Pilihan aman untuk yang baru belajar seduh manual.', art: 'bag', c: '#d9822b', a: '#fff1d6', price: { '100 g': 55000, '250 g': 118000, '1 kg': 420000 }, grind: true, stock: 40, rating: 4.8, sold: 241 },
  { id: 'toraja', cat: 'Biji kopi', name: 'Toraja Sapan', origin: 'Toraja, Sulawesi', process: 'Semi wash', roast: 'Medium dark', notes: ['Karamel', 'Kayu manis', 'Body tebal'], desc: 'Body tebal dengan rasa karamel dan sedikit rempah. Mantap untuk kopi susu maupun tubruk.', art: 'bag', c: '#2f4a3a', a: '#e6d3a3', price: { '100 g': 58000, '250 g': 125000, '1 kg': 450000 }, grind: true, stock: 18, rating: 4.7, sold: 188 },
  { id: 'temanggung', cat: 'Biji kopi', name: 'Robusta Temanggung', origin: 'Temanggung, Jawa Tengah', process: 'Natural', roast: 'Dark', notes: ['Cokelat', 'Kacang', 'Pahit manis'], desc: 'Robusta pilihan yang kuat dan pekat. Dasar yang pas untuk es kopi susu gula aren di rumah.', art: 'bag', c: '#3a2a22', a: '#d8a25e', price: { '250 g': 65000, '1 kg': 230000 }, grind: true, stock: 60, best: true, rating: 4.8, sold: 455 },
  { id: 'house-blend', cat: 'Biji kopi', name: 'Senja House Blend', origin: 'Gayo × Temanggung', process: 'Campuran', roast: 'Medium dark', notes: ['Gula aren', 'Cokelat susu', 'Seimbang'], desc: 'Racikan andalan kedai kami: 70% arabika Gayo dan 30% robusta Temanggung. Seimbang untuk espresso dan kopi susu.', art: 'bag', c: '#c2562d', a: '#fbe3cf', price: { '250 g': 95000, '1 kg': 340000 }, grind: true, stock: 35, best: true, isNew: false, rating: 4.9, sold: 520 },
  { id: 'drip-sampler', cat: 'Drip bag', name: 'Drip Bag Sampler', origin: '5 asal kopi', process: 'Beragam', roast: 'Light–Medium', notes: ['Coba semua', 'Praktis', 'Hadiah'], desc: 'Sepuluh drip bag dari lima asal kopi berbeda. Cukup sobek, gantung di gelas, dan tuang air panas.', art: 'box', c: '#e7b75f', a: '#3a2a22', price: { 'Isi 10': 75000, 'Isi 20': 140000 }, stock: 30, isNew: true, rating: 4.9, sold: 96 },
  { id: 'drip-gayo', cat: 'Drip bag', name: 'Drip Bag Gayo', origin: 'Gayo, Aceh', process: 'Full wash', roast: 'Medium', notes: ['Rempah', 'Cokelat', 'Praktis'], desc: 'Kopi Gayo dalam drip bag untuk dibawa ke kantor atau saat bepergian.', art: 'box', c: '#6b1f2a', a: '#f4c7a1', price: { 'Isi 10': 70000 }, stock: 0, rating: 4.7, sold: 133 },
  { id: 'v60', cat: 'Alat seduh', name: 'Dripper V60 Keramik', origin: 'Keramik', process: '-', roast: '-', notes: ['Ukuran 02', '1–4 cangkir'], desc: 'Dripper keramik yang menjaga suhu tetap stabil saat menyeduh. Termasuk 40 lembar kertas filter.', art: 'dripper', c: '#f2ede6', a: '#c2562d', price: { 'Putih': 165000, 'Terakota': 175000 }, stock: 12, rating: 4.8, sold: 64 },
  { id: 'kettle', cat: 'Alat seduh', name: 'Teko Leher Angsa', origin: 'Stainless steel', process: '-', roast: '-', notes: ['600 ml', 'Termometer'], desc: 'Teko leher angsa dengan termometer di tutupnya supaya tuangan air lebih terkontrol.', art: 'kettle', c: '#9aa3a8', a: '#2a1f1a', price: { 'Perak': 245000, 'Hitam': 265000 }, stock: 8, rating: 4.7, sold: 41 },
  { id: 'grinder', cat: 'Alat seduh', name: 'Penggiling Manual', origin: 'Burr keramik', process: '-', roast: '-', notes: ['Gilingan bisa diatur', 'Portabel'], desc: 'Penggiling manual dengan burr keramik dan 12 tingkat kehalusan. Ringkas untuk dibawa bepergian.', art: 'grinder', c: '#2a1f1a', a: '#c9a27a', price: { 'Standar': 289000 }, stock: 3, isNew: true, rating: 4.6, sold: 27 },
  { id: 'paper', cat: 'Alat seduh', name: 'Kertas Filter V60', origin: 'Kertas tanpa pemutih', process: '-', roast: '-', notes: ['Isi 100', 'Ukuran 02'], desc: 'Kertas filter tanpa pemutih untuk dripper ukuran 02.', art: 'paper', c: '#efe2c9', a: '#8a6a4f', price: { 'Isi 100': 45000 }, stock: 50, rating: 4.8, sold: 210 },
  { id: 'tumbler', cat: 'Merchandise', name: 'Tumbler Senja', origin: '500 ml', process: '-', roast: '-', notes: ['Panas 6 jam', 'Dingin 12 jam'], desc: 'Tumbler dua lapis dengan logo Senja. Menjaga kopi tetap panas sampai 6 jam.', art: 'tumbler', c: '#c2562d', a: '#fbe3cf', price: { 'Terakota': 149000, 'Krem': 149000 }, stock: 20, rating: 4.9, sold: 88 },
  { id: 'tote', cat: 'Merchandise', name: 'Tas Kanvas Senja', origin: 'Kanvas 12 oz', process: '-', roast: '-', notes: ['Kuat', 'Muat laptop 14"'], desc: 'Tas kanvas tebal dengan sablon ilustrasi matahari terbenam.', art: 'tote', c: '#efe2c9', a: '#c2562d', price: { 'Standar': 89000 }, stock: 15, rating: 4.7, sold: 53 },
  { id: 'mug', cat: 'Merchandise', name: 'Mug Enamel', origin: '350 ml', process: '-', roast: '-', notes: ['Enamel', 'Tahan banting'], desc: 'Mug enamel klasik untuk kopi tubruk di teras rumah.', art: 'mug', c: '#2f4a3a', a: '#f2ede6', price: { 'Hijau': 69000, 'Putih': 69000 }, stock: 26, rating: 4.6, sold: 72 }
];

/* ---------- ilustrasi produk (SVG buatan sendiri) ---------- */
function art(p, opt = {}) {
  const c = p.c, a = p.a, id = p.id, bg = opt.bg || 'none';
  const shade = `<radialGradient id="g-${id}" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>`;
  const ground = `<ellipse cx="200" cy="352" rx="120" ry="14" fill="#000" opacity=".12"/>`;
  const label = (y, w = 150) => `<rect x="${200 - w / 2}" y="${y}" width="${w}" height="104" rx="8" fill="${a}"/>
    <circle cx="200" cy="${y + 26}" r="12" fill="none" stroke="${c}" stroke-width="3"/><path d="M188 ${y + 26}h24" stroke="${c}" stroke-width="3"/>
    ${(() => { const t = p.name.split(' ').slice(0, 2).join(' '); return `<text x="200" y="${y + 62}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="${Math.min(17, Math.floor(w * 1.75 / t.length))}" font-weight="700" fill="${c}">${t}</text>`; })()}
    <text x="200" y="${y + 84}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.5" letter-spacing="2" fill="${c}" opacity=".8">SENJA ROASTERY</text>`;
  const shapes = {
    bag: `${ground}<path d="M120 90 Q120 70 140 66 L260 66 Q280 70 280 90 L292 330 Q292 348 272 348 L128 348 Q108 348 108 330 Z" fill="${c}"/>
      <path d="M120 90 Q120 70 140 66 L260 66 Q280 70 280 90 L292 330 Q292 348 272 348 L128 348 Q108 348 108 330 Z" fill="url(#g-${id})"/>
      <path d="M126 100 H274" stroke="#000" stroke-opacity=".18" stroke-width="3" stroke-dasharray="6 5"/>
      <circle cx="200" cy="128" r="9" fill="#000" opacity=".2"/><circle cx="200" cy="128" r="4" fill="${a}"/>${label(180)}`,
    box: `${ground}<path d="M110 120 L200 80 L290 120 L290 320 L200 350 L110 320 Z" fill="${c}"/><path d="M200 160 L290 120 L290 320 L200 350 Z" fill="#000" opacity=".16"/>
      <path d="M110 120 L200 160 L290 120" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M200 160 V350" stroke="#000" stroke-opacity=".1"/>
      <g transform="translate(-45 30) skewY(24)" ><rect x="170" y="110" width="70" height="90" rx="6" fill="${a}"/><text x="205" y="150" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="14" font-weight="700" fill="${c}">DRIP</text><text x="205" y="172" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" letter-spacing="1.5" fill="${c}">SENJA</text></g>
      <rect x="214" y="190" width="58" height="74" rx="4" fill="#fff" opacity=".85" transform="skewY(-24) translate(0 145)"/>`,
    dripper: `${ground}<ellipse cx="200" cy="330" rx="110" ry="18" fill="${a}" opacity=".9"/><path d="M110 150 H290 L240 300 H160 Z" fill="${c}"/><path d="M110 150 H290 L240 300 H160 Z" fill="url(#g-${id})"/>
      <ellipse cx="200" cy="150" rx="90" ry="16" fill="${c}"/><ellipse cx="200" cy="152" rx="80" ry="11" fill="#000" opacity=".12"/>
      <path d="M150 190 L176 290 M200 186 V292 M250 190 L224 290" stroke="#000" stroke-opacity=".08" stroke-width="4"/>
      <path d="M290 170 Q330 175 322 215 Q316 240 280 236" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round"/>
      <rect x="140" y="296" width="120" height="16" rx="8" fill="${c}"/>`,
    kettle: `${ground}<path d="M120 170 Q120 130 200 128 Q280 130 280 170 L292 320 Q292 342 270 342 H130 Q108 342 108 320 Z" fill="${c}"/><path d="M120 170 Q120 130 200 128 Q280 130 280 170 L292 320 Q292 342 270 342 H130 Q108 342 108 320 Z" fill="url(#g-${id})"/>
      <path d="M112 300 Q60 290 52 200 Q50 150 30 120" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>
      <path d="M280 190 Q340 200 330 280" fill="none" stroke="${a}" stroke-width="18" stroke-linecap="round"/><ellipse cx="200" cy="128" rx="60" ry="12" fill="${a}"/><rect x="190" y="96" width="20" height="30" rx="6" fill="${a}"/>
      <circle cx="200" cy="100" r="13" fill="#fff" stroke="${a}" stroke-width="4"/>`,
    grinder: `${ground}<rect x="140" y="150" width="120" height="190" rx="18" fill="${c}"/><rect x="140" y="150" width="120" height="190" rx="18" fill="url(#g-${id})"/>
      <rect x="140" y="230" width="120" height="14" fill="${a}"/><ellipse cx="200" cy="150" rx="60" ry="12" fill="${a}"/><rect x="194" y="90" width="12" height="60" fill="${a}"/>
      <path d="M200 92 H300" stroke="${a}" stroke-width="10" stroke-linecap="round"/><circle cx="304" cy="92" r="16" fill="${c}"/>`,
    paper: `${ground}${[0, 1, 2].map(i => `<path d="M${120 + i * 10} ${150 - i * 14} H${280 + i * 10} L${238 + i * 10} ${330 - i * 14} H${162 + i * 10} Z" fill="${c}" stroke="${a}" stroke-opacity=".35"/>`).join('')}
      <rect x="150" y="190" width="120" height="70" rx="8" fill="${a}"/><text x="210" y="228" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="16" font-weight="700" fill="${c}">FILTER 02</text><text x="210" y="248" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" letter-spacing="1.5" fill="${c}">ISI 100</text>`,
    tumbler: `${ground}<path d="M150 100 H250 L240 340 Q238 348 228 348 H172 Q162 348 160 340 Z" fill="${c}"/><path d="M150 100 H250 L240 340 Q238 348 228 348 H172 Q162 348 160 340 Z" fill="url(#g-${id})"/>
      <rect x="144" y="72" width="112" height="34" rx="8" fill="${a}"/><circle cx="200" cy="215" r="34" fill="${a}"/><path d="M174 225 H226" stroke="${c}" stroke-width="3"/><circle cx="200" cy="225" r="16" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="50 100" transform="rotate(180 200 225)"/>`,
    tote: `${ground}<path d="M150 150 Q150 70 200 70 Q250 70 250 150" fill="none" stroke="${a}" stroke-width="10"/><path d="M110 140 H290 L300 340 H100 Z" fill="${c}"/><path d="M110 140 H290 L300 340 H100 Z" fill="url(#g-${id})"/>
      <circle cx="200" cy="250" r="46" fill="${a}"/><rect x="140" y="250" width="120" height="50" fill="${c}"/><path d="M146 262 H254 M160 276 H240 M176 290 H224" stroke="${a}" stroke-width="4" stroke-linecap="round"/>`,
    mug: `${ground}<path d="M120 140 H260 V310 Q260 340 230 340 H150 Q120 340 120 310 Z" fill="${c}"/><path d="M120 140 H260 V310 Q260 340 230 340 H150 Q120 340 120 310 Z" fill="url(#g-${id})"/>
      <path d="M260 180 Q320 180 318 235 Q316 290 260 285" fill="none" stroke="${c}" stroke-width="18"/><ellipse cx="190" cy="140" rx="70" ry="10" fill="${a}"/><ellipse cx="190" cy="142" rx="60" ry="6" fill="#3a2a22"/>
      <path d="M120 150 H260" stroke="${a}" stroke-width="5"/><text x="190" y="250" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="22" font-weight="700" fill="${a}">senja</text>`
  };
  return `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${shade}</defs>${bg !== 'none' ? `<rect width="400" height="400" fill="${bg}"/>` : ''}${shapes[p.art] || shapes.bag}</svg>`;
}

/* gambar produk: foto unggahan pemilik, ilustrasi (toko contoh), atau huruf awal */
function pimg(p) {
  if (p.img) return `<img src="/api/img/${p.img}" alt="" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;display:block">`;
  if (p.art) return art(p);
  const ch = (String(p.name || '?').trim()[0] || '?').toUpperCase(), c = STORE.color || '#c2562d';
  return `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="200" cy="200" r="120" fill="${c}" opacity=".14"/><text x="200" y="258" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="170" font-weight="700" fill="${c}">${ch.replace(/[<&]/g, '')}</text></svg>`;
}
