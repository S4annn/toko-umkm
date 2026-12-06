/* Senja Roastery — toko online UMKM dengan checkout WhatsApp */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NS = 'toko:' + (STORE.slug || 'demo') + ':';
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(NS + k)) ?? d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (_) {} } };
const P = id => PRODUCTS.find(p => p.id === id);
const stockOf = p => p.stock === null || p.stock === undefined ? 9999 : p.stock, isOut = p => stockOf(p) <= 0;
const minPrice = p => Math.min(...Object.values(p.price));
const GRINDS = ['Biji utuh', 'Gilingan V60 / pour over', 'Gilingan espresso', 'Gilingan tubruk / French press'];
const TINT = p => !p.art ? mix(STORE.color || '#c2562d', '#f7f2ea', .86) : p.art === 'bag' || p.art === 'box' ? mix(p.c, '#f7f2ea', .82) : mix(p.a === '#2a1f1a' ? p.c : p.a, '#f7f2ea', .55);
function mix(a, b, t) { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

const S = { cat: 'Semua', q: '', sort: 'best', cart: store.get('cart', []), favs: store.get('favs', []), promo: store.get('promo', null), orders: store.get('orders', []), view: 'cart', ship: (STORE.shipping[1] || STORE.shipping[0]).id, pay: 'transfer' };
const save = () => { store.set('cart', S.cart); store.set('favs', S.favs); store.set('promo', S.promo); store.set('orders', S.orders); };

/* ---------- toast ---------- */
let tT;
function toast(msg, action) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { action.fn(); t.classList.remove('on'); };
  t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ---------- catalog ---------- */
function renderCats() {
  const list = ['Semua', ...CATS, 'Favorit'];
  $('#cats').innerHTML = list.map(c => `<button type="button" data-c="${c}" class="${c === S.cat ? 'on' : ''}" aria-pressed="${c === S.cat}">${c === 'Favorit' ? '♥ ' : ''}${c}${c === 'Favorit' ? ` (${S.favs.length})` : ''}</button>`).join('');
}
function filtered() {
  const q = S.q.toLowerCase();
  let list = PRODUCTS.filter(p => (S.cat === 'Semua' || (S.cat === 'Favorit' ? S.favs.includes(p.id) : p.cat === S.cat)) &&
    (!q || [p.name, p.cat, p.origin, p.process, ...(p.notes || [])].join(' ').toLowerCase().includes(q)));
  const by = { best: (a, b) => (b.stock > 0) - (a.stock > 0) || (b.sold || 0) - (a.sold || 0), new: (a, b) => (b.isNew || 0) - (a.isNew || 0) || (b.sold || 0) - (a.sold || 0), low: (a, b) => minPrice(a) - minPrice(b), high: (a, b) => minPrice(b) - minPrice(a) };
  return list.sort(by[S.sort]);
}
function badge(p) { if (p.stock === null || p.stock === undefined) return p.isNew ? '<span class="badge new">Baru</span>' : p.best ? '<span class="badge">Terlaris</span>' : ''; if (isOut(p)) return '<span class="badge out">Habis</span>'; if (p.stock <= 5) return `<span class="badge low">Sisa ${p.stock}</span>`; if (p.isNew) return '<span class="badge new">Baru</span>'; if (p.best) return '<span class="badge">Terlaris</span>'; return ''; }
function renderGrid() {
  const list = filtered();
  $('#grid').innerHTML = list.length ? list.map(p => {
    const fav = S.favs.includes(p.id), multi = Object.keys(p.price).length > 1 || p.grind;
    return `<article class="card reveal" data-id="${p.id}">
      <button class="art" type="button" data-open="${p.id}" style="background:${TINT(p)}" aria-label="Lihat ${esc(p.name)}">${pimg(p)}</button>${badge(p)}
      <button class="fav ${fav ? 'on' : ''}" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${fav ? 'Hapus dari' : 'Tambah ke'} favorit"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.3 1.1 4 2.3h3.2C14.3 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg></button>
      <div class="bd"><span class="meta">${esc(p.cat)}${p.origin ? ' · ' + esc(p.origin) : ''}</span><h3><button type="button" data-open="${p.id}">${esc(p.name)}</button></h3>
        <div class="notes">${(p.notes || []).map(n => `<span>${esc(n)}</span>`).join('')}</div>
        <div class="row"><span class="price">${Object.keys(p.price).length > 1 ? '<small>mulai</small>' : ''}${rp(minPrice(p))}</span>
        <button class="add" type="button" data-${multi ? 'open' : 'quick'}="${p.id}" ${isOut(p) ? 'disabled' : ''}>${isOut(p) ? 'Habis' : multi ? 'Pilih' : '+ Keranjang'}</button></div></div></article>`;
  }).join('') : `<div class="empty"><b>${S.cat === 'Favorit' ? 'Belum ada favorit' : 'Produk tidak ditemukan'}</b>${S.cat === 'Favorit' ? 'Ketuk ikon hati pada produk untuk menyimpannya di sini.' : 'Coba kata kunci lain atau pilih kategori Semua.'}</div>`;
  observeReveal();
}
$('#cats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.cat = b.dataset.c; renderCats(); renderGrid(); });
$('#q').addEventListener('input', e => { S.q = e.target.value.trim(); renderGrid(); });
$('#sort').addEventListener('change', e => { S.sort = e.target.value; renderGrid(); });
$('#grid').addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), f = e.target.closest('[data-fav]'), q = e.target.closest('[data-quick]');
  if (f) toggleFav(f.dataset.fav); else if (q) { const p = P(q.dataset.quick); addToCart(p.id, Object.keys(p.price)[0], null, 1); } else if (o) openProduct(o.dataset.open);
});
function toggleFav(id) {
  const i = S.favs.indexOf(id); i < 0 ? S.favs.push(id) : S.favs.splice(i, 1); save();
  toast(i < 0 ? 'Disimpan ke favorit' : 'Dihapus dari favorit'); renderCats(); renderGrid(); updCounts();
  if ($('#pd').open) openProduct(id, true);
}

/* ---------- reveal ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px' }) : null;
function observeReveal() { $$('.reveal:not(.in)').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 60 + 'ms'; io ? io.observe(el) : el.classList.add('in'); }); }

/* ---------- product detail ---------- */
const pd = $('#pd'); let cur = null;
function openProduct(id, keep) {
  const p = P(id); if (!p) return;
  if (!keep || !cur || cur.p !== p) cur = { p, size: Object.keys(p.price)[0], grind: GRINDS[0], qty: 1 };
  const fav = S.favs.includes(p.id), sizes = Object.keys(p.price), inCart = S.cart.filter(l => l.id === p.id).reduce((a, b) => a + b.qty, 0), left = stockOf(p) - inCart;
  const isCoffee = !!(p.origin && p.process && p.roast && p.process !== '-');
  $('#pdIn').innerHTML = `<button class="x" type="button" data-x aria-label="Tutup">✕</button>
    <div class="pd-art" style="background:${TINT(p)}">${pimg(p)}</div>
    <div class="pd-bd"><span class="kicker" style="margin:0">${esc(p.cat)}</span><h2 id="pdName">${esc(p.name)}</h2>
      <span class="stock ${isOut(p) ? 'out' : left <= 5 ? 'low' : 'ok'}">${isOut(p) ? 'Stok habis, segera hadir lagi' : left <= 0 ? 'Semua stok sudah ada di keranjangmu' : left <= 5 ? `Tinggal ${left} lagi` : 'Stok tersedia'}</span>
      <p class="desc">${esc(p.desc)}</p>
      ${isCoffee ? `<dl class="spec"><div><dt>Asal</dt><dd>${esc(p.origin)}</dd></div><div><dt>Proses</dt><dd>${esc(p.process)}</dd></div><div><dt>Sangrai</dt><dd>${esc(p.roast)}</dd></div></dl>` : ''}
      ${p.notes ? `<div class="notes">${p.notes.map(n => `<span>${esc(n)}</span>`).join('')}</div>` : ''}
      ${sizes.length > 1 ? `<div class="opt"><span>${p.art === 'bag' ? 'Ukuran' : 'Pilihan'}</span><div class="seg" data-k="size">${sizes.map(s => `<button type="button" data-v="${esc(s)}" class="${s === cur.size ? 'on' : ''}" aria-pressed="${s === cur.size}">${esc(s)}<small>${rp(p.price[s])}</small></button>`).join('')}</div></div>` : ''}
      ${p.grind ? `<div class="opt"><span>Gilingan</span><div class="seg" data-k="grind">${GRINDS.map(g => `<button type="button" data-v="${esc(g)}" class="${g === cur.grind ? 'on' : ''}" aria-pressed="${g === cur.grind}">${esc(g)}</button>`).join('')}</div></div>` : ''}
      <div class="pd-total" aria-live="polite">${rp(p.price[cur.size] * cur.qty)}</div>
      <div class="pd-buy"><div class="qty"><button type="button" data-q="-1" aria-label="Kurangi">−</button><output>${cur.qty}</output><button type="button" data-q="1" aria-label="Tambah">+</button></div>
        <button class="btn dark" type="button" data-add ${left <= 0 ? 'disabled' : ''}><span class="lg">Masukkan keranjang</span><span class="sm">+ Keranjang</span></button>
        <button class="ib fav ${fav ? 'on' : ''}" type="button" data-pfav style="position:static" aria-pressed="${fav}" aria-label="Favorit"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.3 1.1 4 2.3h3.2C14.3 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg></button></div>
      <button class="share" type="button" data-share>Bagikan produk ini</button>
    </div>`;
  if (!pd.open) { pd.showModal(); try { history.replaceState(null, '', '#p/' + p.id); } catch (_) {} }
}
$('#pdIn').addEventListener('click', e => {
  const t = e.target; if (!cur) return; const p = cur.p;
  if (t.closest('[data-x]')) return pd.close();
  const sb = t.closest('.seg button'); if (sb) { cur[sb.parentElement.dataset.k] = sb.dataset.v; return openProduct(p.id, true); }
  const q = t.closest('[data-q]'); if (q) { const inCart = S.cart.filter(l => l.id === p.id).reduce((a, b) => a + b.qty, 0); cur.qty = Math.max(1, Math.min(stockOf(p) - inCart || 1, cur.qty + +q.dataset.q)); return openProduct(p.id, true); }
  if (t.closest('[data-add]')) { if (addToCart(p.id, cur.size, p.grind ? cur.grind : null, cur.qty)) pd.close(); return; }
  if (t.closest('[data-pfav]')) return toggleFav(p.id);
  if (t.closest('[data-share]')) { const url = location.origin + location.pathname + '#p/' + p.id; (navigator.share ? navigator.share({ title: p.name, url }) : navigator.clipboard.writeText(url).then(() => toast('Tautan produk disalin'))).catch(() => {}); }
});
pd.addEventListener('click', e => { if (e.target === pd) pd.close(); });
pd.addEventListener('close', () => { try { if (location.hash.startsWith('#p/')) history.replaceState(null, '', location.pathname); } catch (_) {} });

/* ---------- cart ---------- */
function addToCart(id, size, grind, qty) {
  const p = P(id), inCart = S.cart.filter(l => l.id === id).reduce((a, b) => a + b.qty, 0);
  if (inCart + qty > stockOf(p)) { toast(`Stok ${p.name} tinggal ${stockOf(p) - inCart}`); return false; }
  const ex = S.cart.find(l => l.id === id && l.size === size && l.grind === grind);
  ex ? ex.qty += qty : S.cart.push({ id, size, grind, qty }); save(); updCounts();
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  toast(`${p.name} masuk keranjang`, { label: 'Lihat', fn: () => openDrawer('cart') });
  if ($('#drawer').classList.contains('on')) renderDrawer();
  return true;
}
const codOk = () => !!(STORE.shipping.find(s => s.id === S.ship) || {}).cod;
function totals() {
  const sub = S.cart.reduce((a, l) => a + P(l.id).price[l.size] * l.qty, 0);
  const shipOpt = STORE.shipping.find(s => s.id === S.ship) || STORE.shipping[0];
  let ship = shipOpt.cost, disc = 0, promoMsg = '';
  const pr = S.promo && STORE.promos[S.promo];
  if (pr) {
    if (sub < pr.min) promoMsg = `Kode ${S.promo} berlaku untuk belanja minimal ${rp(pr.min)}`;
    else if (pr.type === 'pct') disc = Math.round(sub * pr.v / 100);
    else if (pr.type === 'ship') { if (shipOpt.freeOk || shipOpt.cost) ship = 0; }
  }
  const freeLocal = STORE.freeShipMin > 0 && shipOpt.freeOk && sub >= STORE.freeShipMin; if (freeLocal) ship = 0;
  return { sub, ship, disc, total: Math.max(0, sub - disc + ship), shipOpt, promoMsg, freeLocal };
}
function updCounts() {
  const n = S.cart.reduce((a, b) => a + b.qty, 0); $('#cartCnt').textContent = n;
  $('#favCnt').textContent = S.favs.length; $('#favCnt').hidden = !S.favs.length;
}

/* ---------- drawer ---------- */
const drawer = $('#drawer'), scrim = $('#scrim');
function openDrawer(view) { S.view = view; renderDrawer(); drawer.classList.add('on'); drawer.setAttribute('aria-hidden', 'false'); scrim.classList.add('on'); document.body.classList.add('lock'); setTimeout(() => $('#drClose').focus(), 50); }
function closeDrawer() { drawer.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true'); scrim.classList.remove('on'); document.body.classList.remove('lock'); }
$('#cartBtn').onclick = () => openDrawer('cart');
$('#ordersBtn').onclick = () => openDrawer('orders');
$('#favBtn').onclick = () => { S.cat = 'Favorit'; renderCats(); renderGrid(); $('#belanja').scrollIntoView(); };
$('#drClose').onclick = closeDrawer; scrim.onclick = closeDrawer;
$('#drBack').onclick = () => { S.view = 'cart'; renderDrawer(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('on') && !pd.open) closeDrawer(); });

function lineHTML(l, i, ro) {
  const p = P(l.id);
  return `<div class="line"><div class="th" style="background:${TINT(p)}">${pimg(p)}</div>
    <div><b>${esc(p.name)}</b><span class="v">${esc(l.size)}${l.grind ? ' · ' + esc(l.grind) : ''}${ro ? ` · ${l.qty}×` : ''}</span>
    ${ro ? '' : `<div class="qty"><button type="button" data-lq="-1" data-i="${i}" aria-label="Kurangi">−</button><span>${l.qty}</span><button type="button" data-lq="1" data-i="${i}" aria-label="Tambah">+</button></div><button class="rm" type="button" data-rm="${i}">Hapus</button>`}</div>
    <span class="lp">${rp(p.price[l.size] * l.qty)}</span></div>`;
}
function summaryHTML(t, full) {
  return `<div class="sumr"><span>Subtotal</span><b>${rp(t.sub)}</b></div>${t.disc ? `<div class="sumr disc"><span>Diskon (${esc(S.promo)})</span><b>−${rp(t.disc)}</b></div>` : ''}
    ${full ? `<div class="sumr"><span>Ongkir · ${esc(t.shipOpt.name)}</span><b>${t.ship ? rp(t.ship) : 'Gratis'}</b></div>` : ''}
    <div class="sumr tot"><span>${full ? 'Total' : 'Total sementara'}</span><b>${rp(full ? t.total : t.sub - t.disc)}</b></div>`;
}
function renderDrawer() {
  const body = $('#drBody'), foot = $('#drFoot'), t = totals(); $('#drBack').hidden = S.view !== 'checkout';
  $('#drTitle').textContent = { cart: 'Keranjang', checkout: 'Checkout', done: 'Pesanan terkirim', orders: 'Pesanan saya' }[S.view];
  if (S.view === 'cart') {
    if (!S.cart.length) { body.innerHTML = `<div class="dr-empty"><div class="sun"></div><b>Keranjangmu masih kosong</b>Yuk, pilih produk favoritmu dulu.</div>`; foot.innerHTML = `<button class="btn full" type="button" data-go="shop">Mulai belanja</button>`; return; }
    const fm = STORE.freeShipMin || 0, need = fm - t.sub, fname = (STORE.shipping.find(x => x.freeOk) || {}).name || 'pengiriman';
    body.innerHTML = `${!fm ? '' : need > 0 ? `<p class="hint">Belanja ${rp(need)} lagi untuk gratis ongkir ${esc(fname.toLowerCase())}.</p><div class="prog"><i style="width:${Math.min(100, t.sub / fm * 100)}%"></i></div>` : `<p class="hint" style="color:var(--ok)">Kamu dapat gratis ongkir ${esc(fname.toLowerCase())}.</p><div class="prog"><i style="width:100%"></i></div>`}
      ${S.cart.map((l, i) => lineHTML(l, i)).join('')}`;
    foot.innerHTML = `${S.promo ? `<div class="promo-ok"><span>Kode <b>${esc(S.promo)}</b> dipakai</span><button type="button" data-unpromo>Hapus</button></div>${t.promoMsg ? `<p class="hint warn">${esc(t.promoMsg)}</p>` : ''}`
      : `<form class="promo" id="promoF"><input id="promoIn" placeholder="Kode promo" aria-label="Kode promo" autocomplete="off"><button type="submit">Pakai</button></form>`}
      ${summaryHTML(t)}<button class="btn full" type="button" data-go="checkout">Lanjut ke checkout</button>`;
  } else if (S.view === 'checkout') {
    const f = store.get('buyer', {});
    body.innerHTML = `<form class="form" id="coForm" novalidate>
      <label>Nama lengkap<input name="name" required autocomplete="name" value="${esc(f.name || '')}"></label>
      <label>Nomor WhatsApp<input name="phone" required inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" value="${esc(f.phone || '')}"><span class="err" data-err="phone" hidden>Masukkan nomor WhatsApp yang valid, misalnya 081234567890</span></label>
      <fieldset><legend>Pengiriman</legend><div class="radio">${STORE.shipping.map(s => `<label><input type="radio" name="ship" value="${s.id}" ${s.id === S.ship ? 'checked' : ''}><span>${esc(s.name)}<small>${esc(s.desc)}</small></span><em>${STORE.freeShipMin && s.freeOk && t.sub >= STORE.freeShipMin ? 'Gratis' : s.cost ? rp(s.cost) : 'Gratis'}</em></label>`).join('')}</div></fieldset>
      <label id="addrL" ${S.ship === 'pickup' ? 'hidden' : ''}>Alamat lengkap<textarea name="addr" autocomplete="street-address" placeholder="Nama jalan, nomor rumah, kecamatan, kota, kode pos">${esc(f.addr || '')}</textarea></label>
      ${S.ship === 'pickup' ? `<p class="hint">Ambil di ${esc(STORE.address)}. ${esc(STORE.hours)}.</p>` : ''}
      <fieldset><legend>Pembayaran</legend><div class="radio">
        <label><input type="radio" name="pay" value="transfer" ${S.pay === 'transfer' ? 'checked' : ''}><span>Transfer bank<small>Nomor rekening dikirim lewat WhatsApp</small></span><em></em></label>
        <label><input type="radio" name="pay" value="qris" ${S.pay === 'qris' ? 'checked' : ''}><span>QRIS<small>Semua e-wallet dan m-banking</small></span><em></em></label>
        <label><input type="radio" name="pay" value="cod" ${S.pay === 'cod' ? 'checked' : ''} ${codOk() ? '' : 'disabled'}><span>Bayar di tempat<small>${codOk() ? 'Bayar saat barang diterima' : 'Tidak tersedia untuk pengiriman ini'}</small></span><em></em></label>
      </div></fieldset>
      <label>Catatan (opsional)<textarea name="note" placeholder="Contoh: tolong pisahkan bungkus hadiah">${esc(f.note || '')}</textarea></label>
      <div><h3 style="font-size:18px;margin-bottom:6px">Pesananmu</h3>${S.cart.map((l, i) => lineHTML(l, i, true)).join('')}</div>
    </form>`;
    foot.innerHTML = `${summaryHTML(t, true)}${t.promoMsg ? `<p class="hint warn">${esc(t.promoMsg)}</p>` : ''}<button class="btn wa full" type="submit" form="coForm"><svg viewBox="0 0 24 24"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8a4 4 0 0 1-2.1-2.1l.8-1-1-2z"/></svg>Kirim pesanan lewat WhatsApp</button><p class="hint" style="text-align:center">WhatsApp akan terbuka dengan pesan yang sudah terisi.</p>`;
  } else if (S.view === 'done') {
    const o = S.orders[0];
    body.innerHTML = `<div class="done"><div class="ck">✓</div><h3>Terima kasih, ${esc(o.name.split(' ')[0])}!</h3><p>Pesananmu sudah kami siapkan di WhatsApp. Kalau WhatsApp tidak terbuka, tekan tombol di bawah.</p>
      <span class="oid">${o.id}</span><p class="hint">Total ${rp(o.total)} · ${esc(o.shipName)}</p></div>`;
    foot.innerHTML = `<a class="btn wa full" href="${o.url}" target="_blank" rel="noopener">Buka WhatsApp lagi</a><button class="btn ghost full" type="button" data-go="shop">Kembali belanja</button>`;
  } else if (S.view === 'orders') {
    body.innerHTML = S.orders.length ? `<p class="hint" style="margin-bottom:12px">Riwayat ini hanya tersimpan di perangkat ini.</p>` + S.orders.map(o => `<div class="order"><div class="top"><span>${o.id}</span><span>${rp(o.total)}</span></div>
      <div class="it">${new Date(o.at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })} · ${esc(o.shipName)}</div><div class="it">${o.items.map(i => `${i.qty}× ${esc(i.name)} (${esc(i.size)})`).join(', ')}</div>
      <div style="display:flex;gap:14px;margin-top:8px"><a href="${o.url}" target="_blank" rel="noopener" class="rm" style="color:var(--ok)">Buka di WhatsApp</a><button type="button" class="rm" data-reorder="${o.id}">Pesan lagi</button></div></div>`).join('')
      : `<div class="dr-empty"><div class="sun"></div><b>Belum ada pesanan</b>Pesanan yang kamu kirim akan muncul di sini.</div>`;
    foot.innerHTML = '';
  }
}
drawer.addEventListener('click', e => {
  const t = e.target;
  const lq = t.closest('[data-lq]'); if (lq) { const l = S.cart[+lq.dataset.i], p = P(l.id), inCart = S.cart.filter(x => x.id === l.id).reduce((a, b) => a + b.qty, 0), d = +lq.dataset.lq; if (d > 0 && inCart >= stockOf(p)) { toast(`Stok ${p.name} tinggal ${stockOf(p)}`); return; } l.qty += d; if (l.qty <= 0) S.cart.splice(+lq.dataset.i, 1); save(); updCounts(); return renderDrawer(); }
  const rm = t.closest('[data-rm]'); if (rm) { const [l] = S.cart.splice(+rm.dataset.rm, 1); save(); updCounts(); renderDrawer(); toast(`${P(l.id).name} dihapus`, { label: 'Urungkan', fn: () => { S.cart.splice(+rm.dataset.rm, 0, l); save(); updCounts(); renderDrawer(); } }); return; }
  const go = t.closest('[data-go]'); if (go) { const v = go.dataset.go; if (v === 'shop') { closeDrawer(); $('#belanja').scrollIntoView(); } else { S.view = v; renderDrawer(); $('#drBody').scrollTop = 0; } return; }
  if (t.closest('[data-unpromo]')) { S.promo = null; save(); return renderDrawer(); }
  const ro = t.closest('[data-reorder]'); if (ro) { const o = S.orders.find(x => x.id === ro.dataset.reorder); let skipped = 0; o.items.forEach(i => { const p = P(i.id); if (!p || isOut(p) || !p.price[i.size]) { skipped++; return; } const ex = S.cart.find(l => l.id === i.id && l.size === i.size && l.grind === i.grind); const room = stockOf(p) - S.cart.filter(l => l.id === i.id).reduce((a, b) => a + b.qty, 0); const q = Math.min(i.qty, room); if (q <= 0) { skipped++; return; } ex ? ex.qty += q : S.cart.push({ id: i.id, size: i.size, grind: i.grind, qty: q }); }); save(); updCounts(); S.view = 'cart'; renderDrawer(); toast(skipped ? 'Sebagian produk sedang habis' : 'Produk dimasukkan ke keranjang'); }
});
drawer.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'promoF') {
    const code = $('#promoIn').value.trim().toUpperCase(); if (!code) return;
    if (!STORE.promos[code]) { toast('Kode promo tidak dikenal'); $('#promoIn').select(); return; }
    S.promo = code; save(); renderDrawer(); toast(STORE.promos[code].label); return;
  }
  if (e.target.id === 'coForm') checkout(e.target);
});
drawer.addEventListener('change', e => {
  const f = e.target.form; if (!f || f.id !== 'coForm') return;
  if (e.target.name === 'ship' || e.target.name === 'pay') { keepBuyer(f); S.ship = f.ship.value; S.pay = f.pay.value; if (S.pay === 'cod' && !codOk()) S.pay = 'transfer'; renderDrawer(); }
});
drawer.addEventListener('input', e => { const f = e.target.form; if (f && f.id === 'coForm') keepBuyer(f); });
function keepBuyer(f) { store.set('buyer', { name: f.name.value, phone: f.phone.value, addr: f.addr ? f.addr.value : '', note: f.note.value }); }

function normPhone(v) { let d = v.replace(/[^\d+]/g, '').replace(/^\+/, ''); if (d.startsWith('0')) d = '62' + d.slice(1); if (d.startsWith('8')) d = '62' + d; return /^62\d{8,13}$/.test(d) ? d : null; }
function checkout(f) {
  const name = f.name.value.trim(), phone = normPhone(f.phone.value), addr = f.addr ? f.addr.value.trim() : '';
  $('[data-err=phone]').hidden = !!phone || !f.phone.value;
  if (!name) { f.name.focus(); toast('Isi nama lengkap dulu'); return; }
  if (!phone) { $('[data-err=phone]').hidden = false; f.phone.focus(); return; }
  if (S.ship !== 'pickup' && addr.length < 10) { f.addr.focus(); toast('Alamat pengiriman belum lengkap'); return; }
  const t = totals(), now = new Date(), id = (STORE.demo ? 'SNJ' : (STORE.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'TW')) + '-' + now.toISOString().slice(2, 10).replace(/-/g, '') + '-' + String(Math.floor(Math.random() * 9000) + 1000);
  const payName = { transfer: 'Transfer bank', qris: 'QRIS', cod: 'Bayar di tempat' }[S.pay];
  const items = S.cart.map(l => { const p = P(l.id); return { id: l.id, name: p.name, size: l.size, grind: l.grind, qty: l.qty, price: p.price[l.size] }; });
  const msg = [`Halo ${STORE.name}, saya mau pesan:`, '', `*No. pesanan: ${id}*`, '',
    ...items.map(i => `• ${i.qty}× ${i.name} (${i.size}${i.grind ? ', ' + i.grind : ''}) = ${rp(i.price * i.qty)}`), '',
    `Subtotal: ${rp(t.sub)}`, ...(t.disc ? [`Diskon ${S.promo}: -${rp(t.disc)}`] : []), `Ongkir (${t.shipOpt.name}): ${t.ship ? rp(t.ship) : 'Gratis'}`, `*Total: ${rp(t.total)}*`, '',
    `Nama: ${name}`, `WhatsApp: ${phone}`, S.ship === 'pickup' ? 'Ambil di toko' : `Alamat: ${addr}`, `Pembayaran: ${payName}`, ...(f.note.value.trim() ? [`Catatan: ${f.note.value.trim()}`] : [])].join('\n');
  const url = `https://wa.me/${STORE.wa}?text=${encodeURIComponent(msg)}`;
  S.orders.unshift({ id, at: now.toISOString(), name, total: t.total, shipName: t.shipOpt.name, items, url }); S.orders = S.orders.slice(0, 20);
  S.cart = []; S.promo = null; save(); updCounts(); renderGrid();
  S.view = 'done'; renderDrawer();
  window.open(url, '_blank', 'noopener');
}

/* ---------- misc ---------- */
function hero() {
  const pick = PRODUCTS.filter(p => !isOut(p)).slice(0, 3);
  if (!pick.length) { $('#heroArt').style.display = 'none'; return; }
  $('#heroArt').innerHTML = pick.map((p, i) => `<div class="h h${i + 1}">${pimg(p)}</div>`).join('');
  if (matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const el = $('#heroArt'); addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; $$('.h', el).forEach((h, i) => h.style.translate = `${x * (i + 1) * 10}px ${y * (i + 1) * 8}px`); }, { passive: true });
  }
}
function info() { const a = $('#iAddr'), h = $('#iHours'); if (a) a.textContent = STORE.address; if (h) h.textContent = STORE.hours; const w = $('#iWa'); w.href = 'https://wa.me/' + STORE.wa; w.textContent = '+' + STORE.wa.replace(/(\d{2})(\d{3})(\d{4})(\d+)/, '$1 $2-$3-$4') + (STORE.demo ? ' (contoh)' : ''); }
addEventListener('scroll', () => $('#hdr').classList.toggle('s', scrollY > 10), { passive: true });
function route() { const m = location.hash.match(/^#p\/([\w-]+)/); if (m && P(m[1])) openProduct(m[1]); }
addEventListener('hashchange', route);
/* ensure cart only holds valid items (produk bisa berubah) */
S.cart = S.cart.filter(l => P(l.id) && P(l.id).price[l.size]);
hero(); info(); renderCats(); renderGrid(); updCounts(); route();
