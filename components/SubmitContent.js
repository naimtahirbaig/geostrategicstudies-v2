'use client';
import { useState } from 'react';

export default function SubmitContent() {
  const [paperForm, setPaperForm] = useState({ authorName: '', authorEmail: '', institution: '', type: 'paper', title: '', abstract: '', keywords: '' });
  const [paperSent, setPaperSent] = useState(false);
  const submitPaper = async (e) => { e.preventDefault(); const r = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...paperForm, manuscriptType: paperForm.type, type: 'paper' }) }); if (!r.ok) { const j = await r.json().catch(() => ({})); alert((j.error || 'Sorry, your submission could not be sent.') + ' You can also email us at info@geostrategicstudies.org.'); return; } setPaperSent(true); };
  return (
    <>
      {/* CALL FOR PAPERS */}
      <section id="call-for-papers" className="py-20 bg-[#1B1A17] text-white">
        <div className="max-w-[1200px] mx-auto px-8">
          <div className="font-mono text-[11px] tracking-[.2em] text-[#C5A059] uppercase">Open Call</div>
          <h2 className="font-serif text-3xl font-bold text-white mt-2 mb-2">Call for Papers</h2>
          <p className="text-white/50 max-w-2xl  mb-10">The GSSO Journal of International Security Studies invites original submissions from scholars, analysts, and practitioners worldwide for its upcoming issues.</p>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-serif text-xl font-bold text-white mb-4">Submission Guidelines</h3>
              <div className="space-y-4 text-sm text-white/50  leading-relaxed">
                <p><strong className="text-white">Research Papers:</strong> 5,000–12,000 words including references. Must include abstract (200–300 words), keywords, and complete bibliography.</p>
                <p><strong className="text-white">Policy Briefs:</strong> 2,000–4,000 words. Executive summary, policy context, evidence-based analysis, and concrete recommendations.</p>
                <p><strong className="text-white">Strategic Commentaries:</strong> 1,500–3,000 words. Timely analysis of emerging strategic developments.</p>
                <p><strong className="text-white">Book Reviews:</strong> 1,000–2,000 words. Critical assessments of recently published works in our subject domains.</p>
                <p><strong className="text-white">Citation Style:</strong> Chicago Manual of Style (Author-Date system).</p>
                <p><strong className="text-white">Review Process:</strong> All research papers and policy briefs undergo double-blind peer review. Initial editorial screening: 7–10 days. Full peer review: 6–8 weeks.</p>
                <p><strong className="text-white">Open Access:</strong> Accepted papers are published open-access on geostrategicstudies.org.</p>
                <p className="mt-4"><a href="/peer-review-policy" className="text-[#C5A059] hover:underline font-medium">Read our full Peer Review Policy →</a></p>
              </div>

              <h3 className="font-serif text-xl font-bold text-white mt-8 mb-4">Topics of Interest</h3>
              <div className="grid grid-cols-2 gap-2">
                {['International Relations Theory','Nuclear Deterrence & Arms Control','Great-Power Competition','Geopolitics & Grand Strategy','Regional Security Architectures','AI & Emerging Technology in Warfare','Climate-Security Nexus','Maritime & Space Security','Political Economy of Defence','Conflict Resolution & Peace Studies','Disinformation & Epistemic Security','Global South & Non-Alignment'].map(t=>(
                  <div key={t} className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#C5A059] rounded-full shrink-0"/><span className="text-[12px] text-white/50">{t}</span></div>
                ))}
              </div>
            </div>

            <div className="bg-[#FFFDF8]/[.04] border border-white/[.08] rounded p-6">
              {paperSent?(
                <div className="text-center py-8"><div className="text-3xl mb-3">✓</div><h3 className="font-serif text-xl font-bold">Submission Received</h3><p className="text-white/50 text-sm mt-2">Our editorial team will respond within 7–10 days.</p></div>
              ):(
                <>
                  <h3 className="font-serif text-lg font-bold text-white mb-4">Submit Your Manuscript</h3>
                  <form onSubmit={submitPaper} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input required placeholder="Full Name / Title" value={paperForm.authorName} onChange={e=>setPaperForm({...paperForm,authorName:e.target.value})} className="bg-[#FFFDF8]/[.05] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-[#C5A059] outline-none"/>
                      <input required type="email" placeholder="Institutional Email" value={paperForm.authorEmail} onChange={e=>setPaperForm({...paperForm,authorEmail:e.target.value})} className="bg-[#FFFDF8]/[.05] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-[#C5A059] outline-none"/>
                    </div>
                    <input placeholder="Institution / Affiliation" value={paperForm.institution} onChange={e=>setPaperForm({...paperForm,institution:e.target.value})} className="w-full bg-[#FFFDF8]/[.05] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-[#C5A059] outline-none"/>
                    <select value={paperForm.type} onChange={e=>setPaperForm({...paperForm,type:e.target.value})} className="w-full bg-[#FFFDF8]/[.05] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-[#C5A059] outline-none">
                      <option value="paper" className="bg-[#1B1A17]">Research Paper</option>
                      <option value="brief" className="bg-[#1B1A17]">Policy Brief</option>
                      <option value="commentary" className="bg-[#1B1A17]">Strategic Commentary</option>
                      <option value="review" className="bg-[#1B1A17]">Book Review</option>
                    </select>
                    <input required placeholder="Paper Title" value={paperForm.title} onChange={e=>setPaperForm({...paperForm,title:e.target.value})} className="w-full bg-[#FFFDF8]/[.05] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-[#C5A059] outline-none"/>
                    <textarea required rows={4} placeholder="Abstract (200–300 words)" value={paperForm.abstract} onChange={e=>setPaperForm({...paperForm,abstract:e.target.value})} className="w-full bg-[#FFFDF8]/[.05] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-[#C5A059] outline-none"/>
                    <input placeholder="Keywords (comma separated)" value={paperForm.keywords} onChange={e=>setPaperForm({...paperForm,keywords:e.target.value})} className="w-full bg-[#FFFDF8]/[.05] border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-[#C5A059] outline-none"/>
                    <button type="submit" className="w-full bg-[#7A1F2B] hover:bg-[#5E1520] text-white py-3 rounded text-sm font-semibold transition">Submit for Review →</button>
                    <p className="text-[11px] text-white/60 text-center">By submitting, you confirm this manuscript is original and not under review elsewhere.</p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
