'use client';
import { useState } from 'react';

export default function EditorialBoardContent() {
  const [reviewerForm, setReviewerForm] = useState({ name: '', email: '', institution: '', expertise: '', scholar_url: '' });
  const [reviewerSent, setReviewerSent] = useState(false);
  const submitReviewer = async (e) => { e.preventDefault(); const r = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...reviewerForm, type: 'reviewer-registration' }) }); if (!r.ok) { const j = await r.json().catch(() => ({})); alert((j.error || 'Sorry, your submission could not be sent.') + ' You can also email us at info@geostrategicstudies.org.'); return; } setReviewerSent(true); };
  return (
    <>
      {/* EDITORIAL BOARD & GOVERNANCE */}
      <section id="editorial-board" className="py-20 border-b border-[#d5d0c8]">
        <div className="max-w-[1200px] mx-auto px-8">
          <div className="font-mono text-[11px] tracking-[.2em] text-[#b91c1c] uppercase">Governance</div>
          <h2 className="font-serif text-3xl font-bold text-[#1a1a1a] mt-2 mb-2">Editorial Board</h2>
          <p className="text-[#6b6b6b] max-w-2xl font-light mb-8">The GSSO Journal is governed by an independent editorial board of scholars and practitioners committed to the highest standards of scholarly research.</p>

          {/* Editor-in-Chief */}
          <h3 className="font-serif text-lg text-[#1a1a1a] font-semibold mb-4 pb-2 border-b-2 border-[#1a1a1a]">Editor-in-Chief</h3>
          <div className="bg-white border border-[#d5d0c8] rounded p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-[#f2f0eb] border border-[#d5d0c8] flex items-center justify-center font-serif text-lg text-[#6f6f6f] shrink-0">EiC</div>
              <div>
                <div className="font-serif text-lg font-bold text-[#1a1a1a]">Position Open — Call for Applications</div>
                <div className="font-mono text-[11px] text-[#b91c1c] uppercase tracking-wider mt-0.5">Editor-in-Chief, GSSO Journal</div>
                <p className="text-sm text-[#6b6b6b] font-light mt-2 leading-relaxed">We seek an established scholar (Associate Professor or above) with a distinguished publication record in international relations, strategic studies, or a cognate field. The Editor-in-Chief oversees editorial policy, manages the peer review process, and ensures the scholarly integrity of the journal.</p>
                <a href="/apply/editor-in-chief" className="inline-block mt-3 bg-[#b91c1c] hover:bg-[#8b1515] text-white px-4 py-2 rounded text-sm font-semibold transition">View Full Description & Apply →</a>
              </div>
            </div>
          </div>

          {/* Associate Editors */}
          <h3 className="font-serif text-lg text-[#1a1a1a] font-semibold mb-4 pb-2 border-b-2 border-[#1a1a1a]">Associate Editors (2–3 Positions)</h3>
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {[
              ['Nuclear Strategy & Arms Control','Deterrence theory, non-proliferation, arms control treaties, nuclear governance, and space security.'],
              ['Geopolitics & Regional Security','Great-power competition, alliance dynamics, Middle East security, South Asian stability, and Indo-Pacific strategy.'],
              ['Technology, Climate & Emerging Threats','AI and warfare, cyber operations, climate-security nexus, critical minerals, and disinformation.'],
            ].map(([title,desc])=>(
              <div key={title} className="bg-white border border-[#d5d0c8] rounded p-5 hover:border-[#b91c1c] transition">
                <div className="font-mono text-[11px] text-[#b91c1c] uppercase tracking-wider mb-2">Open Position</div>
                <h4 className="font-serif text-[15px] text-[#1a1a1a] font-semibold mb-2">{title}</h4>
                <p className="text-[12px] text-[#6b6b6b] font-light leading-relaxed mb-3">{desc}</p>
                <p className="text-[11px] text-[#6f6f6f] mb-2">Seeking: Assistant/Associate Professor or Senior Postdoc with relevant peer-reviewed publications.</p><a href="/apply/associate-editor" className="text-[#b91c1c] text-[12px] font-semibold hover:underline">View Full Description & Apply →</a>
              </div>
            ))}
          </div>

          {/* International Advisory Board */}
          <h3 className="font-serif text-lg text-[#1a1a1a] font-semibold mb-4 pb-2 border-b-2 border-[#1a1a1a]">International Advisory Board (4–6 Positions)</h3>
          <div className="bg-white border border-[#d5d0c8] rounded p-6 mb-8">
            <p className="text-sm text-[#6b6b6b] font-light leading-relaxed mb-4">GSSO is establishing an International Advisory Board comprising mid-career and senior scholars from diverse institutions and geographies. Board members provide strategic guidance, participate in annual reviews, and lend institutional credibility to the journal.</p>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              {['International Relations & Diplomacy','Strategic Studies & Defence','Political Economy & Development','Regional Specialisation (South Asia, Middle East, Indo-Pacific, Africa)'].map(area=>(
                <div key={area} className="flex items-center gap-2"><div className="w-2 h-2 bg-[#b91c1c] rounded-full shrink-0"/><span className="text-sm text-[#3a3a3a]">{area}</span></div>
              ))}
            </div>
            <p className="text-[11px] text-[#6f6f6f] mb-3">Seeking: Assistant Professor, Associate Professor, Senior Postdoc, or Policy Researcher at a recognised institution.</p>
            <a href="/apply/advisory-board" className="inline-block bg-[#1a1a1a] hover:bg-[#333] text-white px-4 py-2 rounded text-sm font-semibold transition">View Description & Apply →</a>
          </div>

          {/* Founding Director */}
          <h3 className="font-serif text-lg text-[#1a1a1a] font-semibold mb-4 pb-2 border-b-2 border-[#1a1a1a]">Founding Director</h3>
          <div className="bg-white border border-[#d5d0c8] rounded p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full border-2 border-[#a67c37] overflow-hidden shrink-0">
                <img src="/ceo-photo.png" alt="Dr. Naim Tahir Baig" className="w-full h-full object-cover"/>
              </div>
              <div>
                <div className="font-serif text-lg font-bold text-[#1a1a1a]">Dr. Naim Tahir Baig</div>
                <div className="font-mono text-[11px] text-[#b91c1c] uppercase tracking-wider mt-0.5">Founding Director, GSSO</div>
                <p className="text-sm text-[#6b6b6b] font-light mt-2 leading-relaxed">Ph.D. in International Relations. Founding director of GSSO, with published research on nuclear deterrence, geopolitics, and South Asian security. Author of several independently published books on strategic affairs.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PEER REVIEWER POOL */}
      <section id="reviewers" className="py-20 bg-[#f2f0eb] border-b border-[#d5d0c8]">
        <div className="max-w-[1200px] mx-auto px-8">
          <div className="font-mono text-[11px] tracking-[.2em] text-[#b91c1c] uppercase">Open Registration</div>
          <h2 className="font-serif text-3xl font-bold text-[#1a1a1a] mt-2 mb-2">Join Our Peer Reviewer Pool</h2>
          <p className="text-[#6b6b6b] max-w-2xl font-light mb-8">GSSO maintains a register of qualified scholars available for double-blind peer review. Registered reviewers are invited to evaluate manuscripts matching their expertise on a per-submission basis. Active reviewers may be considered for future Advisory Board appointments.</p>
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1a1a1a] mb-4">What Reviewers Do</h3>
              <div className="space-y-3 text-sm text-[#6b6b6b] font-light leading-relaxed">
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">—</span><span>Evaluate 1–3 manuscripts per year (by invitation, not obligation)</span></div>
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">—</span><span>Provide structured, constructive feedback within 3–4 weeks</span></div>
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">—</span><span>Maintain confidentiality throughout the review process</span></div>
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">—</span><span>Decline assignments where a conflict of interest exists</span></div>
              </div>
              <h3 className="font-serif text-lg font-bold text-[#1a1a1a] mt-8 mb-4">Who Can Register</h3>
              <div className="space-y-3 text-sm text-[#6b6b6b] font-light leading-relaxed">
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">•</span><span>Ph.D. holders or advanced doctoral candidates in a relevant discipline</span></div>
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">•</span><span>Active researchers at recognised universities, think-tanks, or policy institutions</span></div>
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">•</span><span>At least 2 peer-reviewed publications in your area of expertise</span></div>
                <div className="flex gap-3"><span className="text-[#b91c1c] shrink-0 mt-0.5">•</span><span>Willingness to complete reviews within the agreed timeframe</span></div>
              </div>
              <div className="bg-white border border-[#d5d0c8] rounded p-4 mt-6">
                <p className="text-[12px] text-[#6b6b6b] font-light"><strong className="text-[#1a1a1a]">Note:</strong> Registration does not guarantee assignment. Reviewers are matched to manuscripts based on subject expertise. All review work is voluntary and conducted in accordance with our <a href="/peer-review-policy" className="text-[#b91c1c] hover:underline">Peer Review Policy</a>.</p>
              </div>
            </div>
            <div className="bg-white border border-[#d5d0c8] rounded p-6">
              {reviewerSent?(
                <div className="text-center py-8"><div className="text-3xl mb-3">✓</div><h3 className="font-serif text-xl font-bold text-[#1a1a1a]">Registration Received</h3><p className="text-sm text-[#6b6b6b] mt-2">You have been added to our reviewer pool. We will contact you when a manuscript matching your expertise is received.</p></div>
              ):(
                <><h3 className="font-serif text-lg font-bold text-[#1a1a1a] mb-1">Reviewer Registration</h3><p className="text-[11px] text-[#6f6f6f] mb-4">Register your interest and expertise. We will contact you when a relevant manuscript is received.</p>
                <form onSubmit={submitReviewer} className="space-y-3">
                  <div><label className="block text-[11px] font-mono uppercase tracking-wider text-[#6f6f6f] mb-1">Full Name & Title *</label><input required placeholder="e.g. Dr. Jane Smith" value={reviewerForm.name} onChange={e=>setReviewerForm({...reviewerForm,name:e.target.value})} className="w-full border border-[#d5d0c8] rounded px-3 py-2 text-sm focus:border-[#b91c1c] outline-none"/></div>
                  <div><label className="block text-[11px] font-mono uppercase tracking-wider text-[#6f6f6f] mb-1">Institutional Email *</label><input required type="email" placeholder="jane.smith@university.edu" value={reviewerForm.email} onChange={e=>setReviewerForm({...reviewerForm,email:e.target.value})} className="w-full border border-[#d5d0c8] rounded px-3 py-2 text-sm focus:border-[#b91c1c] outline-none"/></div>
                  <div><label className="block text-[11px] font-mono uppercase tracking-wider text-[#6f6f6f] mb-1">Institution & Position *</label><input required placeholder="e.g. Postdoc, University of X" value={reviewerForm.institution} onChange={e=>setReviewerForm({...reviewerForm,institution:e.target.value})} className="w-full border border-[#d5d0c8] rounded px-3 py-2 text-sm focus:border-[#b91c1c] outline-none"/></div>
                  <div><label className="block text-[11px] font-mono uppercase tracking-wider text-[#6f6f6f] mb-1">Areas of Expertise *</label><textarea required rows={3} placeholder="List your research areas, e.g. nuclear deterrence, South Asian security, arms control theory..." value={reviewerForm.expertise} onChange={e=>setReviewerForm({...reviewerForm,expertise:e.target.value})} className="w-full border border-[#d5d0c8] rounded px-3 py-2 text-sm focus:border-[#b91c1c] outline-none"/></div>
                  <div><label className="block text-[11px] font-mono uppercase tracking-wider text-[#6f6f6f] mb-1">Google Scholar / ORCID / Profile URL</label><input placeholder="https://scholar.google.com/..." value={reviewerForm.scholar_url} onChange={e=>setReviewerForm({...reviewerForm,scholar_url:e.target.value})} className="w-full border border-[#d5d0c8] rounded px-3 py-2 text-sm focus:border-[#b91c1c] outline-none"/></div>
                  <button type="submit" className="w-full bg-[#b91c1c] hover:bg-[#8b1515] text-white py-3 rounded text-sm font-semibold transition">Register as Reviewer →</button>
                </form></>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
