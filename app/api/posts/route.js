import { db } from '@/lib/server';
export const dynamic = 'force-dynamic';
export async function GET() {
  const { data, error } = await db.from('posts').select('*, fb_pages(name)').order('scheduled_at', { ascending: false }).limit(100);
  return Response.json(error ? { error: error.message } : data);
}
export async function POST(req) {
  const { message, link, when, gap = 15, page_ids = [], groups = '' } = await req.json();
  if (!message?.trim()) return Response.json({ error: 'Isi caption dulu' });
  const base = when ? new Date(when) : new Date();
  // jeda antar Page (menit) supaya tidak posting serempak
  const rows = page_ids.map((id, i) => ({ target_type: 'page', page_id: id, message, link: link || null,
    scheduled_at: new Date(base.getTime() + i * gap * 60000).toISOString() }));
  groups.split('\n').map((s) => s.trim()).filter(Boolean).forEach((u) =>
    rows.push({ target_type: 'group', group_url: u, message, link: link || null, status: 'manual_todo', scheduled_at: base.toISOString() }));
  if (!rows.length) return Response.json({ error: 'Pilih minimal 1 Page atau isi link grup' });
  const { error } = await db.from('posts').insert(rows);
  return Response.json(error ? { error: error.message } : { ok: `${rows.length} item masuk antrean` });
}
export async function PATCH(req) {
  const { id, action } = await req.json();
  const patch = action === 'done' ? { status: 'done' } : { status: 'scheduled', error: null, scheduled_at: new Date().toISOString() };
  const { error } = await db.from('posts').update(patch).eq('id', id);
  return Response.json(error ? { error: error.message } : { ok: 'Diperbarui' });
}
