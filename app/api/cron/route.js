import { db, publishToPage } from '@/lib/server';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
export async function GET(req) {
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return new Response('no', { status: 401 });
  const { data: due } = await db.from('posts').select('*, fb_pages(*)').eq('target_type', 'page')
    .eq('status', 'scheduled').lte('scheduled_at', new Date().toISOString()).order('scheduled_at').limit(10);
  let ok = 0, fail = 0;
  for (const p of due || []) {
    // klaim atomik: cegah posting ganda kalau cron jalan tumpang tindih
    const { data: c } = await db.from('posts').update({ status: 'posting' }).eq('id', p.id).eq('status', 'scheduled').select('id');
    if (!c?.length) continue;
    try {
      const id = await publishToPage(p.fb_pages, p);
      await db.from('posts').update({ status: 'posted', fb_post_id: id, error: null }).eq('id', p.id); ok++;
    } catch (e) {
      await db.from('posts').update({ status: 'failed', error: String(e.message).slice(0, 300) }).eq('id', p.id); fail++;
    }
  }
  return Response.json({ ok, fail });
}
