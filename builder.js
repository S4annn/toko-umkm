/* Toko WA — editor toko */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
const num = v => +String(v ?? '').replace(/[^\d]/g, '') || 0;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('tokowa:' + k)) ?? d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem('tokowa:' + k, JSON.stringify(v)); } catch (_) { toast('Penyimpanan perangkat penuh. Coba hapus beberapa foto.'); } } };
const COLORS = ['#c2562d', '#0b7a55', '#1d4ed8', '#7c3aed', '#be185d', '#b45309', '#0f766e', '#2a1f1a'];
const DEFAULT_SHIP = [{ id: 'pickup', name: 'Ambil di toko', desc: 'Datang langsung', cost: 0, cod: true }, { id: 'kurir', name: 'Kurir lokal', desc: 'Dikirim hari yang sama', cost: 10000, cod: true }, { id: 'ekspedisi', name: 'Ekspedisi', desc: '2–5 hari kerja', cost: 20000, cod: false }];
let D = null, cur = { slug: null, key: null };
let tT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3000); }
const blank = () => ({ name: '', wa: '', tagline: '', about: '', city: '', hours: '', address: '', color: COLORS[0], freeShipMin: 0, products: [], shipping: DEFAULT_SHIP.map(s => ({ ...s })), promos: [] });
const draftKey = () => 'draft:' + (cur.slug || 'new');
const saveDraft = () => { LS.set(draftKey(), D); $('#saveState').textContent = cur.slug ? 'Ada perubahan yang belum diterbitkan' : 'Draf tersimpan di perangkat ini'; };
const mine = () => LS.get('mine', []);

/* ---------- routing ---------- */
async function route() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('slug') && h.get('key')) {
    cur = { slug: h.get('slug'), key: h.get('key') };
    const list = mine().filter(s => s.slug !== cur.slug); list.unshift({ ...cur, name: '' }); LS.set('mine', list);
    history.replaceState(null, '', '/kelola#slug=' + cur.slug);
  } else if (h.get('slug')) { const m = mine().find(s => s.slug === h.get('slug')); cur = m ? { slug: m.slug, key: m.key } : { slug: null, key: null }; }
  else if (location.pathname === '/kelola' || location.hash === '#buat') cur = { slug: null, key: null };
  else return home();
  $('#home').hidden = true; $('#editor').hidden = false; $('#hdrCta').hidden = true; scrollTo(0, 0);
  if (cur.slug) {
    $('#edKicker').textContent = 'Kelola toko'; $('#edTitle').textContent = 'Memuat…'; $('#pubBtn').textContent = 'Simpan perubahan';
    try {
      const r = await fetch('/api/stores/' + cur.slug); if (!r.ok) throw 0;
      const { store: s } = await r.json();
      D = LS.get(draftKey(), null) || { ...blank(), ...s };
      $('#edTitle').textContent = s.name; $('#viewBtn').hidden = false; $('#viewBtn').href = '/t/' + cur.slug; $('#saveState').textContent = 'Toko online di /t/' + cur.slug;
      const list = mine(); const it = list.find(x => x.slug === cur.slug); if (it) { it.name = s.name; LS.set('mine', list); }
    } catch (_) { $('#edTitle').textContent = 'Toko tidak ditemukan'; toast('Toko tidak ditemukan atau koneksi terputus'); return; }
  } else { D = LS.get(draftKey(), null) || blank(); $('#edKicker').textContent = 'Toko baru'; $('#edTitle').textContent = 'Buat tokomu'; $('#pubBtn').textContent = 'Terbitkan toko'; }
  render();
}
function home() {
  $('#home').hidden = false; $('#editor').hidden = true; $('#hdrCta').hidden = false;
  const list = mine();
  $('#mine').hidden = !list.length;
  $('#mine').innerHTML = `<h2>Toko saya</h2>` + list.map(s => `<div class="row"><b>${esc(s.name || s.slug)}</b><div><a class="btn ghost sm" href="/t/${s.slug}" target="_blank" rel="noopener">Lihat</a><a class="btn sm" href="/kelola#slug=${s.slug}">Kelola</a></div></div>`).join('');
}
addEventListener('hashchange', route);

/* ---------- render editor ---------- */
const F = { fName: 'name', fWa: 'wa', fTag: 'tagline', fAbout: 'about', fCity: 'city', fHours: 'hours', fAddr: 'address' };
function render() {
  for (const [id, k] of Object.entries(F)) $('#' + id).value = D[k] || '';
  $('#fFree').value = D.freeShipMin ? (+D.freeShipMin).toLocaleString('id-ID') : '';
  $('#fColor').innerHTML = COLORS.map(c => `<button type="button" style="background:${c}" data-c="${c}" aria-label="Warna ${c}" aria-pressed="${c === D.color}"></button>`).join('');
  renderProducts(); renderShip(); renderPromos();
}
for (const [id, k] of Object.entries(F)) document.addEventListener('input', e => { if (e.target.id === id) { D[k] = e.target.value; saveDraft(); } });
$('#fFree').addEventListener('input', e => { const v = num(e.target.value); e.target.value = v ? v.toLocaleString('id-ID') : ''; D.freeShipMin = v; saveDraft(); });
$('#fColor').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; D.color = b.dataset.c; $$('#fColor button').forEach(x => x.setAttribute('aria-pressed', x === b)); saveDraft(); });

function thumb(p) {
  if (p._img) return `<img src="${p._img}" alt="">`;
  if (p.img) return `<img src="/api/img/${p.img}" alt="">`;
  const ch = (p.name || '?').trim()[0]?.toUpperCase() || '?';
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${D.color}" opacity=".15"/><text x="50" y="66" text-anchor="middle" font-size="46" font-family="Fraunces,Georgia,serif" font-weight="700" fill="${D.color}">${esc(ch)}</text></svg>`;
}
function renderProducts() {
  $('#pList').innerHTML = D.products.length ? D.products.map((p, i) => {
    const pr = p.variants.map(v => v.price).filter(Boolean), lo = Math.min(...pr), hi = Math.max(...pr);
    return `<button class="pitem" type="button" data-i="${i}"><span class="th">${thumb(p)}</span><span><b>${esc(p.name)}</b><small>${esc(p.cat || 'Lainnya')} · ${pr.length ? (lo === hi ? rp(lo) : `${rp(lo)}–${rp(hi)}`) : 'belum ada harga'} · ${p.stock === null || p.stock === '' || p.stock === undefined ? 'stok tidak dibatasi' : 'stok ' + p.stock}</small>${p.active === false ? '<span class="off"> · disembunyikan</span>' : ''}</span><span aria-hidden="true">›</span></button>`;
  }).join('') : `<p class="hint">Belum ada produk. Tambahkan minimal satu produk agar toko bisa diterbitkan.</p>`;
}
$('#pList').addEventListener('click', e => { const b = e.target.closest('.pitem'); if (b) openP(+b.dataset.i); });

/* shipping rows */
function renderShip() {
  $('#sList').innerHTML = `<div class="rows-h srow"><span>Nama</span><span>Keterangan</span><span>Ongkir</span><span>COD</span><span></span></div>` + D.shipping.map((s, i) => `<div class="srow" data-i="${i}">
    <input data-k="name" value="${esc(s.name)}" placeholder="Nama pengiriman" aria-label="Nama pengiriman"><input data-k="desc" value="${esc(s.desc)}" placeholder="Keterangan" aria-label="Keterangan">
    <input data-k="cost" value="${s.cost ? (+s.cost).toLocaleString('id-ID') : ''}" inputmode="numeric" placeholder="Gratis" aria-label="Ongkir">
    <label class="cod"><input type="checkbox" data-k="cod" ${s.cod ? 'checked' : ''}> COD</label><button class="rm-b" type="button" data-rm aria-label="Hapus">✕</button></div>`).join('');
}
$('#sList').addEventListener('input', e => { const r = e.target.closest('.srow[data-i]'); if (!r) return; const s = D.shipping[+r.dataset.i], k = e.target.dataset.k; if (k === 'cost') { const v = num(e.target.value); e.target.value = v ? v.toLocaleString('id-ID') : ''; s.cost = v; } else if (k === 'cod') s.cod = e.target.checked; else s[k] = e.target.value; saveDraft(); });
$('#sList').addEventListener('click', e => { if (!e.target.closest('[data-rm]')) return; if (D.shipping.length <= 1) { toast('Sisakan minimal satu pilihan pengiriman'); return; } D.shipping.splice(+e.target.closest('.srow').dataset.i, 1); renderShip(); saveDraft(); });
$('#addS').onclick = () => { D.shipping.push({ id: 's' + uid(), name: '', desc: '', cost: 0, cod: false }); renderShip(); saveDraft(); $$('#sList .srow[data-i] input')[($$('#sList .srow[data-i]').length - 1) * 3]?.focus(); };

/* promo rows */
function renderPromos() {
  $('#prList').innerHTML = D.promos.length ? `<div class="rows-h prow"><span>Kode</span><span>Jenis</span><span>Diskon %</span><span>Min. belanja</span><span></span></div>` + D.promos.map((p, i) => `<div class="prow" data-i="${i}">
    <input data-k="code" value="${esc(p.code)}" placeholder="HEMAT10" aria-label="Kode" style="text-transform:uppercase"><select data-k="type" aria-label="Jenis"><option value="pct" ${p.type !== 'ship' ? 'selected' : ''}>Diskon %</option><option value="ship" ${p.type === 'ship' ? 'selected' : ''}>Gratis ongkir</option></select>
    <input data-k="v" value="${p.v || ''}" inputmode="numeric" placeholder="10" aria-label="Persen" ${p.type === 'ship' ? 'disabled' : ''}><input data-k="min" value="${p.min ? (+p.min).toLocaleString('id-ID') : ''}" inputmode="numeric" placeholder="0" aria-label="Minimal belanja">
    <button class="rm-b" type="button" data-rm aria-label="Hapus">✕</button></div>`).join('') : '<p class="hint">Belum ada kode promo.</p>';
}
$('#prList').addEventListener('input', e => { const r = e.target.closest('.prow[data-i]'); if (!r) return; const p = D.promos[+r.dataset.i], k = e.target.dataset.k; if (k === 'min') { const v = num(e.target.value); e.target.value = v ? v.toLocaleString('id-ID') : ''; p.min = v; } else if (k === 'v') p.v = Math.min(90, num(e.target.value)); else if (k === 'code') p.code = e.target.value.toUpperCase(); else { p.type = e.target.value; renderPromos(); } saveDraft(); });
$('#prList').addEventListener('change', e => { if (e.target.dataset.k === 'type') { D.promos[+e.target.closest('.prow').dataset.i].type = e.target.value; renderPromos(); saveDraft(); } });
$('#prList').addEventListener('click', e => { if (!e.target.closest('[data-rm]')) return; D.promos.splice(+e.target.closest('.prow').dataset.i, 1); renderPromos(); saveDraft(); });
$('#addPr').onclick = () => { D.promos.push({ code: '', type: 'pct', v: 10, min: 0 }); renderPromos(); saveDraft(); };

/* ---------- product dialog ---------- */
let pi = -1, tmp = null;
function openP(i) {
  pi = i; tmp = i >= 0 ? JSON.parse(JSON.stringify(D.products[i])) : { id: uid(), name: '', cat: '', desc: '', img: null, variants: [{ name: 'Standar', price: 0 }], stock: null, active: true };
  $('#pDlgT').textContent = i >= 0 ? 'Ubah produk' : 'Tambah produk';
  $('#pName').value = tmp.name; $('#pCat').value = tmp.cat; $('#pDesc').value = tmp.desc; $('#pStock').value = tmp.stock ?? ''; $('#pActive').checked = tmp.active !== false;
  $('#catL').innerHTML = [...new Set(D.products.map(p => p.cat).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('');
  $('#pDel').hidden = i < 0; renderV(); renderPrev(); $('#pDlg').showModal(); setTimeout(() => $('#pName').focus(), 50);
}
function renderPrev() { $('#pPrev').innerHTML = thumb({ ...tmp, name: $('#pName').value || tmp.name }); $('#pImgDel').hidden = !(tmp._img || tmp.img); }
function renderV() {
  $('#vList').innerHTML = tmp.variants.map((v, i) => `<div class="vrow" data-i="${i}"><input data-k="name" value="${esc(v.name)}" placeholder="Contoh: 250 g / Pedas" aria-label="Nama varian"><input data-k="price" value="${v.price ? (+v.price).toLocaleString('id-ID') : ''}" inputmode="numeric" placeholder="Harga" aria-label="Harga"><button class="rm-b" type="button" data-rm aria-label="Hapus varian">✕</button></div>`).join('');
}
$('#vList').addEventListener('input', e => { const r = e.target.closest('.vrow'); const v = tmp.variants[+r.dataset.i]; if (e.target.dataset.k === 'price') { const n = num(e.target.value); e.target.value = n ? n.toLocaleString('id-ID') : ''; v.price = n; } else v.name = e.target.value; });
$('#vList').addEventListener('click', e => { if (!e.target.closest('[data-rm]')) return; if (tmp.variants.length <= 1) { toast('Minimal satu varian'); return; } tmp.variants.splice(+e.target.closest('.vrow').dataset.i, 1); renderV(); });
$('#addV').onclick = () => { tmp.variants.push({ name: '', price: 0 }); renderV(); $$('#vList input[data-k=name]').pop().focus(); };
$('#pName').addEventListener('input', renderPrev);
$('#pFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { tmp._img = await shrink(f, 900, .82); renderPrev(); } catch (_) { toast('Foto tidak bisa dibaca, coba foto lain'); }
});
$('#pImgDel').onclick = () => { tmp._img = null; tmp.img = null; renderPrev(); };
function shrink(file, max, q) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q)); };
    im.onerror = rej; im.src = url;
  });
}
$('#pForm').addEventListener('submit', e => {
  e.preventDefault();
  tmp.name = $('#pName').value.trim(); tmp.cat = $('#pCat').value.trim() || 'Lainnya'; tmp.desc = $('#pDesc').value.trim();
  tmp.stock = $('#pStock').value === '' ? null : Math.max(0, parseInt($('#pStock').value, 10) || 0); tmp.active = $('#pActive').checked;
  tmp.variants = tmp.variants.map(v => ({ name: v.name.trim() || 'Standar', price: v.price })).filter(v => v.price > 0);
  if (!tmp.name) { toast('Isi nama produk'); $('#pName').focus(); return; }
  if (!tmp.variants.length) { toast('Isi harga minimal satu varian'); tmp.variants = [{ name: 'Standar', price: 0 }]; renderV(); return; }
  if (pi >= 0) D.products[pi] = tmp; else D.products.push(tmp);
  $('#pDlg').close(); renderProducts(); saveDraft(); toast(pi >= 0 ? 'Produk diperbarui' : 'Produk ditambahkan');
});
$('#pDel').onclick = () => { if (!confirm('Hapus produk ini?')) return; D.products.splice(pi, 1); $('#pDlg').close(); renderProducts(); saveDraft(); };
$('#addP').onclick = () => openP(-1);
document.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c) c.closest('dialog').close(); const cp = e.target.closest('[data-copy]'); if (cp) { const i = $('#' + cp.dataset.copy); i.select(); navigator.clipboard?.writeText(i.value).then(() => toast('Disalin')).catch(() => document.execCommand('copy')); } });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

/* ---------- publish ---------- */
function validate() {
  if ((D.name || '').trim().length < 3) return ['Nama toko minimal 3 huruf', '#fName'];
  const wa = String(D.wa || '').replace(/\D/g, ''); if (!/^(62|0|8)\d{8,13}$/.test(wa)) return ['Nomor WhatsApp belum benar, contoh 081234567890', '#fWa'];
  if (!D.products.length) return ['Tambahkan minimal satu produk', '#addP'];
  if (!D.shipping.some(s => (s.name || '').trim())) return ['Isi minimal satu pilihan pengiriman', '#sList input'];
  return null;
}
async function api(path, method, body) {
  const r = await fetch('/api' + path, { method, headers: { 'content-type': 'application/json', ...(cur.key ? { 'x-edit-key': cur.key } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let d = null; try { d = await r.json(); } catch (_) {}
  if (!r.ok) throw new Error(d?.error || 'Tidak bisa terhubung ke server');
  return d;
}
const payload = () => ({ ...D, products: D.products.map(({ _img, ...p }) => p) });
$('#pubBtn').addEventListener('click', async () => {
  const v = validate(); if (v) { toast(v[0]); const el = $(v[1]); el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); el?.focus?.(); return; }
  const b = $('#pubBtn'), label = b.textContent; b.disabled = true; b.textContent = 'Menyimpan…';
  try {
    const isNew = !cur.slug;
    if (isNew) { const r = await api('/stores', 'POST', payload()); cur = { slug: r.slug, key: r.editKey }; const list = mine(); list.unshift({ ...cur, name: D.name }); LS.set('mine', list); }
    const pending = D.products.filter(p => p._img);
    for (let i = 0; i < pending.length; i++) { b.textContent = `Mengunggah foto ${i + 1}/${pending.length}…`; const r = await api(`/stores/${cur.slug}/images`, 'POST', { data: pending[i]._img }); pending[i].img = r.id; delete pending[i]._img; }
    await api('/stores/' + cur.slug, 'PUT', payload());
    LS.set('draft:new', null); LS.set(draftKey(), null);
    $('#saveState').textContent = 'Tersimpan · toko online di /t/' + cur.slug; $('#viewBtn').hidden = false; $('#viewBtn').href = '/t/' + cur.slug;
    $('#pubBtn').dataset.done = '1'; b.textContent = 'Simpan perubahan'; $('#edKicker').textContent = 'Kelola toko';
    history.replaceState(null, '', '/kelola#slug=' + cur.slug);
    if (isNew) showDone(); else { toast('Perubahan tersimpan dan sudah tampil di toko'); }
    renderProducts();
  } catch (e) { toast(e.message); b.textContent = label; }
  finally { b.disabled = false; if (b.textContent.startsWith('Mengunggah') || b.textContent === 'Menyimpan…') b.textContent = label; }
});
function showDone() {
  const shop = location.origin + '/t/' + cur.slug, edit = location.origin + '/kelola#slug=' + cur.slug + '&key=' + cur.key;
  $('#shopUrl').value = shop; $('#editUrl').value = edit; $('#openShop').href = shop;
  $('#shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(`Sekarang bisa pesan ${D.name} secara online 🛍️\nPilih produk dan kirim pesanan langsung lewat WhatsApp:\n${shop}`);
  $('#doneDlg').showModal();
}
route();
