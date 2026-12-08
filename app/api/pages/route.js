import { db, enc } from '@/lib/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  const { data, error } = await db.from('fb_pages').select('id,name,fb_page_id,country').order('name');
  return Response.json(error ? { error: error.message } : data);
}
export async function POST(req) {
  const { name, fb_page_id, token, country } = await req.json();
  if (!name || !fb_page_id || !token) return Response.json({ error: 'Nama, Page ID, dan token wajib diisi' });
  const { error } = await db.from('fb_pages').insert({ name, fb_page_id, country, token_enc: enc(token) });
  return Response.json(error ? { error: error.message } : { ok: 'Page tersimpan' });
}
