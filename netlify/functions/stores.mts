import { getStore } from '@netlify/blobs';
import type { Config } from '@netlify/functions';
import { handle, type BlobStore } from './stores-core.mts';

export default async (req: Request) => {
  try {
    return await handle(req, getStore({ name: 'toko', consistency: 'strong' }) as unknown as BlobStore);
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Server sedang bermasalah, coba lagi sebentar lagi' }, { status: 500 });
  }
};

export const config: Config = { path: ['/api/stores', '/api/stores/*', '/api/img/*'] };
