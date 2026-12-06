/* Logika API pembuat toko. Dipisah supaya bisa diuji tanpa Netlify. */
export type BlobStore = {
  get(key: string, opt?: { type?: 'json' | 'arrayBuffer' | 'text'; consistency?: 'strong' | 'eventual' }): Promise<any>;
  getWithMetadata(key: string, opt?: { type?: 'arrayBuffer'; consistency?: 'strong' | 'eventual' }): Promise<{ data: any; metadata: Record<string, unknown> } | null>;
  setJSON(key: string, value: unknown, opt?: { metadata?: Record<string, unknown> }): Promise<unknown>;
  set(key: string, value: ArrayBuffer | string, opt?: { metadata?: Record<string, unknown> }): Promise<unknown>;
  delete(key: string): Promise<unknown>;
};

const RESERVED = ['demo', 'api', 'kelola', 'buat', 'admin', 't', 'toko', 'img', 'static', 'assets'];
const MAX_IMG = 1_500_000;
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const err = (m: string, s = 400) => json({ error: m }, s);
const txt = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const int = (v: unknown, min: number, max: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };
const rid = (n = 10) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); };
async function sha(s: string) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
export function slugify(name: string) { return name.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'toko'; }
function normWa(v: unknown) { let d = String(v ?? '').replace(/[^\d]/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); if (d.startsWith('8')) d = '62' + d; return /^62\d{8,13}$/.test(d) ? d : null; }

export function sanitize(b: any) {
  const wa = normWa(b.wa); if (!wa) throw new Error('Nomor WhatsApp tidak valid');
  const name = txt(b.name, 50); if (name.length < 3) throw new Error('Nama toko minimal 3 huruf');
  const products = (Array.isArray(b.products) ? b.products : []).slice(0, 120).map((p: any) => {
    const variants = (Array.isArray(p.variants) ? p.variants : []).slice(0, 8).map((v: any) => ({ name: txt(v.name, 30) || 'Standar', price: int(v.price, 0, 100_000_000) })).filter((v: any) => v.price > 0);
    return { id: /^[a-z0-9]{4,16}$/.test(p.id) ? p.id : rid(8), name: txt(p.name, 60), cat: txt(p.cat, 30) || 'Lainnya', desc: txt(p.desc, 400), img: /^[a-z0-9]{8,20}$/.test(p.img || '') ? p.img : null, variants, stock: p.stock === null || p.stock === '' || p.stock === undefined ? null : int(p.stock, 0, 99999), active: p.active !== false };
  }).filter((p: any) => p.name && p.variants.length);
  const shipping = (Array.isArray(b.shipping) ? b.shipping : []).slice(0, 8).map((s: any, i: number) => ({ id: /^[a-z0-9-]{1,20}$/.test(s.id) ? s.id : 's' + i, name: txt(s.name, 40), desc: txt(s.desc, 60), cost: int(s.cost, 0, 5_000_000), cod: !!s.cod })).filter((s: any) => s.name);
  const promos = (Array.isArray(b.promos) ? b.promos : []).slice(0, 10).map((p: any) => ({ code: txt(p.code, 20).toUpperCase().replace(/[^A-Z0-9]/g, ''), type: p.type === 'ship' ? 'ship' : 'pct', v: int(p.v, 0, 90), min: int(p.min, 0, 100_000_000) })).filter((p: any) => p.code.length >= 3);
  const color = /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#c2562d';
  return { name, tagline: txt(b.tagline, 90), about: txt(b.about, 600), wa, city: txt(b.city, 40), address: txt(b.address, 140), hours: txt(b.hours, 60), color, freeShipMin: int(b.freeShipMin, 0, 100_000_000), products, shipping: shipping.length ? shipping : [{ id: 'pickup', name: 'Ambil di toko', desc: '', cost: 0, cod: true }], promos };
}

export async function handle(req: Request, store: BlobStore): Promise<Response> {
  const url = new URL(req.url), parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const keyHdr = req.headers.get('x-edit-key') || '';

  // GET /api/img/:id
  if (parts[0] === 'img' && parts.length === 2 && req.method === 'GET') {
    if (!/^[a-z0-9]{8,20}$/.test(parts[1])) return err('Gambar tidak ditemukan', 404);
    const g = await store.getWithMetadata(`img/${parts[1]}`, { type: 'arrayBuffer' }); if (!g) return err('Gambar tidak ditemukan', 404);
    return new Response(g.data, { headers: { 'content-type': String(g.metadata?.mime || 'image/jpeg'), 'cache-control': 'public, max-age=31536000, immutable' } });
  }
  if (parts[0] !== 'stores') return err('Alamat API tidak dikenal', 404);

  // POST /api/stores  -> buat toko
  if (parts.length === 1 && req.method === 'POST') {
    let b: any; try { b = await req.json(); } catch { return err('Format data tidak valid'); }
    let data; try { data = sanitize(b); } catch (e: any) { return err(e.message); }
    let base = slugify(b.slug || data.name); if (RESERVED.includes(base)) base += '-toko';
    let slug = base; for (let i = 2; await store.get(`s/${slug}`, { type: 'json', consistency: 'strong' }); i++) { slug = `${base}-${i}`; if (i > 50) return err('Coba nama toko lain'); }
    const editKey = rid(20), now = new Date().toISOString();
    await store.setJSON(`s/${slug}`, { ...data, slug, createdAt: now, updatedAt: now, keyHash: await sha(editKey) });
    return json({ slug, editKey }, 201);
  }

  const slug = parts[1]; if (!slug || !/^[a-z0-9-]{1,40}$/.test(slug)) return err('Toko tidak ditemukan', 404);
  const cur = await store.get(`s/${slug}`, { type: 'json', consistency: 'strong' });
  if (!cur) return err('Toko tidak ditemukan', 404);
  const authed = !!keyHdr && (await sha(keyHdr)) === cur.keyHash;

  // GET /api/stores/:slug
  if (parts.length === 2 && req.method === 'GET') { const { keyHash, ...pub } = cur; return json({ store: pub }); }
  if (!authed) return err('Kunci edit salah', 401);

  // PUT /api/stores/:slug
  if (parts.length === 2 && req.method === 'PUT') {
    let b: any; try { b = await req.json(); } catch { return err('Format data tidak valid'); }
    let data; try { data = sanitize(b); } catch (e: any) { return err(e.message); }
    await store.setJSON(`s/${slug}`, { ...cur, ...data, slug, updatedAt: new Date().toISOString() });
    return json({ ok: true, slug });
  }
  // DELETE /api/stores/:slug
  if (parts.length === 2 && req.method === 'DELETE') { await store.delete(`s/${slug}`); return json({ ok: true }); }

  // POST /api/stores/:slug/images  (body: data URL)
  if (parts[2] === 'images' && req.method === 'POST') {
    let b: any; try { b = await req.json(); } catch { return err('Format data tidak valid'); }
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data || '')); if (!m) return err('Format gambar tidak didukung');
    const bin = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)); if (bin.byteLength > MAX_IMG) return err('Gambar terlalu besar (maks 1,5 MB)');
    const id = rid(12); await store.set(`img/${id}`, bin.buffer as ArrayBuffer, { metadata: { mime: m[1], store: slug } });
    return json({ id }, 201);
  }
  return err('Alamat API tidak dikenal', 404);
}
