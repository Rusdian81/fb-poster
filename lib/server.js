import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
export const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const key = () => Buffer.from(process.env.ENC_KEY, 'hex');
export const enc = (t) => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const d = Buffer.concat([c.update(t, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), d].map((b) => b.toString('base64')).join('.');
};
export const dec = (s) => {
  const [iv, tag, d] = s.split('.').map((x) => Buffer.from(x, 'base64'));
  const c = crypto.createDecipheriv('aes-256-gcm', key(), iv); c.setAuthTag(tag);
  return Buffer.concat([c.update(d), c.final()]).toString('utf8');
};
// Posting resmi ke Facebook Page lewat Graph API (butuh izin pages_manage_posts)
export async function publishToPage(page, { message, link }) {
  const v = process.env.FB_API_VERSION || 'v23.0';
  const body = new URLSearchParams({ message, access_token: dec(page.token_enc) });
  if (link) body.set('link', link);
  const r = await fetch(`https://graph.facebook.com/${v}/${page.fb_page_id}/feed`, { method: 'POST', body });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || 'Facebook error');
  return j.id;
}
