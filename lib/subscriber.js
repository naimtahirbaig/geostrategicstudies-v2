// Signed tokens for newsletter subscribers. Works in both the Edge runtime (middleware) and Node.
// No database column is needed: a token is "<kind>.<email>.<expiry>.<signature>", signed with NEXTAUTH_SECRET.
//   kind "v" = confirmation link sent by email (valid 48 hours)
//   kind "a" = access cookie set after the link is clicked (valid 1 year)
export const COOKIE = 'gsso_sub';
export const SITE = 'https://www.geostrategicstudies.org';
const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64u(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64u(str) {
  const s = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(s);
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}
async function sign(msg) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) return null;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toB64u(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(msg))));
}

export async function makeToken(kind, email, ttlMs) {
  const body = `${kind}.${toB64u(enc.encode(email.toLowerCase()))}.${Date.now() + ttlMs}`;
  const sig = await sign(body);
  return sig ? `${body}.${sig}` : null;
}

// Returns the email address if the token is genuine, of the right kind and not expired; otherwise null.
export async function verifyToken(token, kind) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 4 || parts[0] !== kind) return null;
    const expected = await sign(parts.slice(0, 3).join('.'));
    if (!expected || expected.length !== parts[3].length) return null;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ parts[3].charCodeAt(i);
    if (diff !== 0) return null;
    if (Number(parts[2]) < Date.now()) return null;
    return dec.decode(fromB64u(parts[1]));
  } catch { return null; }
}

// Only allow redirects to paths on this site.
export function safeNext(n) {
  return typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') && !n.includes('\\') ? n.slice(0, 300) : '';
}

export const HOUR = 3600 * 1000;
export const YEAR = 365 * 24 * HOUR;
