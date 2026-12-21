import { NextResponse } from 'next/server';
import { COOKIE, verifyToken } from '@/lib/subscriber';

// Paper PDFs on this site are for confirmed subscribers only (the Zenodo and ResearchGate copies stay open).
export async function middleware(req) {
  const token = req.cookies.get(COOKIE)?.value;
  if (token && (await verifyToken(token, 'a'))) {
    const res = NextResponse.next();
    res.headers.set('Cache-Control', 'private, no-store');
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = '/subscribe';
  url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/papers-pdf/:path*'] };
