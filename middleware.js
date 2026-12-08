import { NextResponse } from 'next/server';
export function middleware(req) {
  if (req.nextUrl.pathname === '/api/cron') return NextResponse.next();
  const h = req.headers.get('authorization') || '';
  const s = h.startsWith('Basic ') ? atob(h.slice(6)) : '';
  const i = s.indexOf(':');
  if (i > 0 && s.slice(0, i) === process.env.ADMIN_USER && s.slice(i + 1) === process.env.ADMIN_PASS)
    return NextResponse.next();
  return new NextResponse('Login diperlukan', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="admin"' } });
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
