'use client';
import { useState } from 'react';

const SUBJECTS = ['Editorial Inquiry', 'Manuscript Submission', 'Board Application', 'Institutional Collaboration', 'Events & Speaking', 'Support & Partnerships', 'Media Inquiry', 'General'];

export default function ContactForm({ defaultSubject = 'Editorial Inquiry' }) {
  const [f, setF] = useState({ name: '', email: '', organisation: '', subject: defaultSubject, message: '' });
  const [state, setState] = useState('idle');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    const r = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, type: 'contact' }) });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      alert((j.error || 'Sorry, your message could not be sent.') + ' You can also email us at info@geostrategicstudies.org.');
      setState('idle');
      return;
    }
    setState('done');
  };
  if (state === 'done') {
    return (
      <div role="status" className="text-center py-12 border border-gold bg-[#FFFDF8]">
        <div className="text-gold text-3xl" aria-hidden="true">❦</div>
        <h3 className="display text-[26px] mt-2">Message sent</h3>
        <p className="text-muted mt-2">Thank you. A confirmation is on its way to your inbox, and we will reply as soon as possible.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="label" htmlFor="c-name">Full name *</label><input id="c-name" required autoComplete="name" value={f.name} onChange={set('name')} className="field" /></div>
        <div><label className="label" htmlFor="c-email">Email *</label><input id="c-email" required type="email" autoComplete="email" value={f.email} onChange={set('email')} className="field" /></div>
      </div>
      <div><label className="label" htmlFor="c-org">Organisation / institution</label><input id="c-org" autoComplete="organization" value={f.organisation} onChange={set('organisation')} className="field" /></div>
      <div><label className="label" htmlFor="c-subject">Subject</label>
        <select id="c-subject" value={f.subject} onChange={set('subject')} className="field">{SUBJECTS.map(o => <option key={o}>{o}</option>)}</select>
      </div>
      <div><label className="label" htmlFor="c-msg">Message *</label><textarea id="c-msg" required rows={5} value={f.message} onChange={set('message')} className="field" /></div>
      <button type="submit" disabled={state === 'sending'} className="btn btn-burgundy w-full disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
