import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendMail } from '@/lib/mailer';
import { COOKIE, YEAR, makeToken, verifyToken, safeNext } from '@/lib/subscriber';

// Opened from the confirmation email. Proves the address is real, records the subscriber and grants access.
export async function GET(req) {
  const url = new URL(req.url);
  const email = await verifyToken(url.searchParams.get('t'), 'v');
  if (!email) return NextResponse.redirect(new URL('/subscribe?error=1', req.url));

  try {
    const already = await prisma.contactSubmission.findFirst({ where: { email, subject: 'Newsletter verified' } });
    if (!already) {
      const sub = await prisma.contactSubmission.create({ data: { name: 'Newsletter subscriber', email, subject: 'Newsletter verified', message: 'Confirmed the email address through the confirmation link.' } });
      await Promise.allSettled([
        sendMail({ to: 'info@geostrategicstudies.org', subject: `New confirmed subscriber: ${email}`, text: `${email} confirmed their email address and can now read the papers.\n\nReference: ${sub.id}` }),
      ]);
    }
  } catch (e) { console.error('[subscribe] record failed', e.message); }

  const next = safeNext(url.searchParams.get('next'));
  const dest = next || '/journal?subscribed=1';
  const res = NextResponse.redirect(new URL(dest, req.url));
  const access = await makeToken('a', email, YEAR);
  if (access) res.cookies.set(COOKIE, access, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: YEAR / 1000 });
  return res;
}
