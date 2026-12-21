import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendMail } from '@/lib/mailer';
import { makeToken, safeNext, SITE, HOUR } from '@/lib/subscriber';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// Contact submissions
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'contact';
  
  if (type === 'paper') {
    const subs = await prisma.paperSubmission.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(subs);
  }
  const subs = await prisma.contactSubmission.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(subs);
}

const JOURNAL = 'GSSO Journal of International Security Studies';
const INBOX = {
  paper: 'submissions@geostrategicstudies.org',
  'board-application': 'editor@geostrategicstudies.org',
  'reviewer-registration': 'editor@geostrategicstudies.org',
  contact: 'info@geostrategicstudies.org',
};
const ROLES = { 'editor-in-chief': 'Editor-in-Chief', 'associate-editor': 'Associate Editor', 'advisory-board': 'International Advisory Board' };
const MS_TYPES = { paper: 'Research Paper', brief: 'Policy Brief', commentary: 'Strategic Commentary', review: 'Book Review' };
const FOOTER = '\n\n—\nGSSO Editorial Office\nGeo-Strategic Studies Organisation\nhttps://www.geostrategicstudies.org\n\nThis is an automated confirmation. You can reply to this email to reach the editorial office.';

const str = (v, max = 20000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const lines = (pairs) => pairs.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');

export async function POST(req) {
  let data;
  try { data = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const type = data.type || 'contact';
  const mails = [];

  try {
    if (type === 'paper') {
      const d = {
        authorName: str(data.authorName, 200), authorEmail: str(data.authorEmail, 200), institution: str(data.institution, 300) || null,
        type: MS_TYPES[data.manuscriptType] ? data.manuscriptType : 'paper',
        title: str(data.title, 500), abstract: str(data.abstract), keywords: str(data.keywords, 500) || null,
      };
      if (!d.authorName || !isEmail(d.authorEmail) || !d.title || !d.abstract) return NextResponse.json({ error: 'Please fill in name, a valid email, title and abstract.' }, { status: 400 });
      const sub = await prisma.paperSubmission.create({ data: d });
      const kind = MS_TYPES[d.type];
      mails.push(sendMail({ to: INBOX.paper, replyTo: d.authorEmail, subject: `New ${kind} submission: ${d.title}`,
        text: lines([['Reference', sub.id], ['Type', kind], ['Title', d.title], ['Author', d.authorName], ['Email', d.authorEmail], ['Institution', d.institution], ['Keywords', d.keywords]]) + `\n\nAbstract:\n${d.abstract}\n\nManage in the admin panel: https://www.geostrategicstudies.org/admin` }));
      mails.push(sendMail({ to: d.authorEmail, replyTo: INBOX.paper, subject: `Submission received: ${d.title}`,
        text: `Dear ${d.authorName},\n\nThank you for submitting your ${kind.toLowerCase()}, "${d.title}", to the ${JOURNAL}.\n\nYour reference number is ${sub.id}. Please quote it in any correspondence.\n\nWhat happens next: the editors carry out an initial screening, normally within 7–10 days. Manuscripts that pass screening are sent for double-blind peer review. We will email you at each stage.\n\nIf we need the full manuscript file, we will ask you to send it to ${INBOX.paper}.` + FOOTER }));
      await Promise.allSettled(mails);
      return NextResponse.json({ ok: true, id: sub.id });
    }

    // Newsletter sign-ups ("The GSSO Dispatch") with email confirmation (double opt-in).
    // The address is stored as "Newsletter signup"; clicking the link in the email proves it is real,
    // records "Newsletter verified" and unlocks the paper PDFs (see app/api/subscribe/verify).
    if (type === 'newsletter') {
      const email = str(data.email, 200).toLowerCase();
      if (!isEmail(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      // Best-effort limit: one email per address per minute, so the form cannot be used to flood an inbox.
      globalThis.__nlSent = globalThis.__nlSent || new Map();
      const last = globalThis.__nlSent.get(email) || 0;
      if (Date.now() - last < 60000) return NextResponse.json({ ok: true });
      globalThis.__nlSent.set(email, Date.now());

      const verified = await prisma.contactSubmission.findFirst({ where: { email, subject: 'Newsletter verified' } });
      const existing = await prisma.contactSubmission.findFirst({ where: { email, subject: 'Newsletter signup' } });
      let sub = existing;
      if (!existing && !verified) {
        sub = await prisma.contactSubmission.create({ data: { name: str(data.name, 200) || 'Newsletter subscriber', email, subject: 'Newsletter signup', message: 'Signed up for the GSSO Dispatch on the website. Awaiting email confirmation.' } });
        mails.push(sendMail({ to: INBOX.contact, subject: `New newsletter sign-up (awaiting confirmation): ${email}`, text: `${email} signed up for the GSSO Dispatch and has been sent a confirmation link.\n\nReference: ${sub.id}` }));
      }
      const token = await makeToken('v', email, 48 * HOUR);
      if (token) {
        const next = safeNext(data.next);
        const link = `${SITE}/api/subscribe/verify?t=${encodeURIComponent(token)}${next ? `&next=${encodeURIComponent(next)}` : ''}`;
        mails.push(sendMail({
          to: email, replyTo: INBOX.contact,
          subject: verified ? 'Your access link: Geo-Strategic Studies Organisation' : 'Please confirm your email address: GSSO Dispatch',
          text: verified
            ? `Here is your link to read the papers on the Geo-Strategic Studies Organisation website on this device:\n\n${link}\n\nThe link works for 48 hours. If you did not ask for it, you can ignore this email.` + FOOTER
            : `Thank you for signing up to the GSSO Dispatch from the Geo-Strategic Studies Organisation.\n\nPlease confirm that this is your email address by opening the link below. Once confirmed, you can read and download the full papers on our website, and we will write to you when there is new research, a new journal issue or an event worth your time.\n\n${link}\n\nThe link works for 48 hours. If you did not sign up, you can ignore this email and nothing will happen. To unsubscribe at any time, reply to any of our emails and ask.` + FOOTER,
        }));
      }
      await Promise.allSettled(mails);
      return NextResponse.json({ ok: true });
    }

    // Contact, reviewer registration and board applications are stored as contact submissions
    let rec, notify, confirm;
    if (type === 'reviewer-registration') {
      rec = { name: str(data.name, 200), email: str(data.email, 200), organisation: str(data.institution, 300) || null, subject: 'Reviewer registration',
        message: lines([['Institution & position', str(data.institution, 300)], ['Areas of expertise', str(data.expertise, 3000)], ['Profile (Scholar / ORCID)', str(data.scholar_url, 500)]]) };
      notify = { to: INBOX['reviewer-registration'], subject: `New reviewer registration: ${rec.name}` };
      confirm = { subject: 'Reviewer registration received', text: `Dear ${rec.name},\n\nThank you for registering for the peer reviewer pool of the ${JOURNAL}. We have recorded your areas of expertise and will contact you when a manuscript in your field is received.\n\nRegistration does not guarantee an assignment, and all review work is voluntary.` };
    } else if (type === 'board-application') {
      const role = ROLES[data.role] || str(data.role, 100) || 'Editorial Board';
      rec = { name: str(data.name, 200), email: str(data.email, 200), organisation: str(data.institution, 300) || null, subject: `Board application: ${role}`,
        message: lines([['Position applied for', role], ['Current position', str(data.position, 300)], ['Institution', str(data.institution, 300)], ['Subject area', str(data.area, 300)], ['CV / profile link', str(data.cv_url, 500)]]) + `\n\nStatement:\n${str(data.statement)}` };
      notify = { to: INBOX['board-application'], subject: `New application (${role}): ${rec.name}` };
      confirm = { subject: `Application received: ${role}`, text: `Dear ${rec.name},\n\nThank you for applying for the position of ${role} with the ${JOURNAL}. We aim to respond to all applicants within 2–3 weeks.` };
    } else {
      rec = { name: str(data.name, 200), email: str(data.email, 200), organisation: str(data.organisation, 300) || null, subject: str(data.subject, 200) || 'General', message: str(data.message) };
      notify = { to: INBOX.contact, subject: `Website message (${rec.subject}): ${rec.name}` };
      confirm = { subject: 'We have received your message', text: `Dear ${rec.name},\n\nThank you for contacting the Geo-Strategic Studies Organisation. We have received your message and will reply as soon as possible.` };
    }
    if (!rec.name || !isEmail(rec.email) || !rec.message) return NextResponse.json({ error: 'Please fill in your name, a valid email and the required fields.' }, { status: 400 });
    const sub = await prisma.contactSubmission.create({ data: rec });
    mails.push(sendMail({ to: notify.to, replyTo: rec.email, subject: notify.subject, text: lines([['Name', rec.name], ['Email', rec.email], ['Organisation', rec.organisation]]) + `\n\n${rec.message}\n\nReference: ${sub.id}` }));
    mails.push(sendMail({ to: rec.email, replyTo: notify.to, subject: confirm.subject, text: confirm.text + FOOTER }));
    await Promise.allSettled(mails);
    return NextResponse.json({ ok: true, id: sub.id });
  } catch (e) {
    console.error('[submissions] save failed:', e.message);
    return NextResponse.json({ error: 'Could not save your submission.' }, { status: 500 });
  }
}

export async function PUT(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, type, ...data } = await req.json();
  
  if (type === 'paper') {
    const sub = await prisma.paperSubmission.update({ where: { id }, data });
    return NextResponse.json(sub);
  }
  const sub = await prisma.contactSubmission.update({ where: { id }, data });
  return NextResponse.json(sub);
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, type } = await req.json();
  
  if (type === 'paper') {
    await prisma.paperSubmission.delete({ where: { id } });
  } else {
    await prisma.contactSubmission.delete({ where: { id } });
  }
  return NextResponse.json({ success: true });
}
