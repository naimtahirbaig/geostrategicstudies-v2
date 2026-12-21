'use client';
import { useState } from 'react';

// "The GSSO Dispatch" sign-up. Saved as a submission (subject "Newsletter signup") in the admin panel.
export default function NewsletterForm({ dark = true, id = 'newsletter-email', next = '' }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');
  const [msg, setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      const r = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'newsletter', email, next }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Sorry, that did not work.');
      setState('done');
    } catch (err) { setMsg(err.message); setState('error'); }
  };
  if (state === 'done') {
    return <p role="status" className={`text-[17px] ${dark ? 'text-gold-pale' : 'text-burgundy'}`}>Almost done. We have sent a confirmation link to your inbox. Open it to confirm your email address and unlock the full papers. Check your spam folder if it does not arrive within a few minutes.</p>;
  }
  return (
    <form onSubmit={submit} className="ui">
      <label htmlFor={id} className={`block text-[13px] mb-2 ${dark ? 'text-cream' : 'text-muted'}`}>Email address</label>
      <input id={id} type="email" required autoComplete="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)}
        className="w-full px-3.5 py-3 text-[16px] bg-[#FFFDF8] text-ink border border-[#D6CFC3] outline-none focus:border-gold" />
      <button type="submit" disabled={state === 'sending'} className="mt-3 w-full btn btn-gold disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Subscribe and confirm by email'}</button>
      {state === 'error' && <p role="alert" className={`mt-2 text-[14px] ${dark ? 'text-gold-pale' : 'text-burgundy'}`}>{msg} You can also email info@geostrategicstudies.org.</p>}
    </form>
  );
}
