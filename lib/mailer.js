// Sends email through the organisation's own mailbox (Hostinger SMTP).
// Configure in Vercel → Settings → Environment Variables:
//   SMTP_USER  e.g. info@geostrategicstudies.org   (the mailbox that sends)
//   SMTP_PASS  that mailbox's password
//   SMTP_FROM  optional, the address shown as sender (e.g. an alias such as info@...); default SMTP_USER
//   Note: SMTP_USER must be a real mailbox, not an alias, or the login is refused.
//   SMTP_HOST  optional, default smtp.hostinger.com
//   SMTP_PORT  optional, default 465 (use 587 if 465 is refused)
// Without SMTP_USER / SMTP_PASS, emails are skipped and submissions are still saved.
import nodemailer from 'nodemailer';

let transporter = null;

function getTransport() {
  const { SMTP_USER, SMTP_PASS, SMTP_HOST = 'smtp.hostinger.com', SMTP_PORT = '465' } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return null;
  if (!transporter) {
    const port = Number(SMTP_PORT);
    transporter = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  }
  return transporter;
}

export async function sendMail({ to, subject, text, replyTo }) {
  const t = getTransport();
  if (!t) { console.warn('[mail] SMTP not configured, skipped:', subject); return false; }
  try {
    await t.sendMail({ from: `"GSSO Journal" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`, to, subject, text, replyTo });
    return true;
  } catch (e) {
    console.error('[mail] failed:', subject, e.message);
    return false;
  }
}
