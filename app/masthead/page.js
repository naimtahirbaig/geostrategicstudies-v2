import PageShell from '@/components/site/PageShell';
export const metadata = { title: 'Masthead — GSSO', description: 'GSSO editorial board, governance, and team.' };

export default function MastheadPage() {
  const openRoles = [
    { title: 'Editor-in-Chief', status: 'Open — Accepting Applications', link: '/apply/editor-in-chief', desc: 'Senior editorial leadership. Oversees peer review, editorial policy, and publication decisions.' },
    { title: 'Associate Editor: Nuclear Strategy & Arms Control', status: 'Open — Accepting Applications', link: '/apply/associate-editor', desc: 'Manages peer review for submissions in deterrence, non-proliferation, and arms control.' },
    { title: 'Associate Editor: Geopolitics & Regional Security', status: 'Open — Accepting Applications', link: '/apply/associate-editor', desc: 'Manages peer review for submissions in great-power competition and regional security.' },
    { title: 'Associate Editor: Technology, Climate & Emerging Threats', status: 'Open — Accepting Applications', link: '/apply/associate-editor', desc: 'Manages peer review for submissions in AI, cyber, climate-security, and critical minerals.' },
    { title: 'Advisory Board Member (4–6 positions)', status: 'Open — Expressions of Interest', link: '/apply/advisory-board', desc: 'Strategic advisory role. Provides counsel on journal direction and scholarly network development.' },
  ];

  return (
    <PageShell>
<div className="max-w-[860px] mx-auto px-8 py-16">
        <div className="font-mono text-[11px] tracking-[.2em] text-[#7A1F2B] uppercase">Governance</div>
        <h1 className="font-serif text-4xl font-bold text-[#1B1A17] mt-2 mb-2">Masthead</h1>
        <p className="text-[#5E5A52] text-sm mb-12">GSSO Journal of International Security Studies</p>

        <section className="mb-12">
          <h2 className="font-serif text-2xl font-bold text-[#1B1A17] border-b-2 border-[#1B1A17] pb-2 mb-6">Founding Director</h2>
          <div className="flex items-start gap-4 bg-[#FFFDF8] border border-[#D9CCB0] rounded p-6">
            <div className="w-16 h-16 rounded-full border-2 border-[#C5A059] overflow-hidden shrink-0"><img src="/ceo-photo.png" alt="Dr. Naim Tahir Baig" className="w-full h-full object-cover"/></div>
            <div>
              <div className="font-serif text-lg font-bold text-[#1B1A17]">Dr. Naim Tahir Baig</div>
              <div className="font-mono text-[11px] text-[#7A1F2B] uppercase tracking-wider mt-0.5">Founding Director & Managing Editor</div>
              <p className="text-sm text-[#5E5A52]  mt-2">Ph.D. International Relations. Responsible for organisational strategy, operational management, and editorial coordination during the founding phase.</p>
              <p className="text-[12px] text-[#6A655C] mt-1">Contact: ceo@geostrategicstudies.org · Editorial: editor@geostrategicstudies.org</p>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="font-serif text-2xl font-bold text-[#1B1A17] border-b-2 border-[#1B1A17] pb-2 mb-6">Editorial Board</h2>
          <p className="text-sm text-[#5E5A52]  mb-6">GSSO is actively recruiting its inaugural editorial board. The following positions are open to qualified scholars at recognised institutions worldwide.</p>
          <div className="space-y-4">
            {openRoles.map(r=>(
              <div key={r.title} className="bg-[#FFFDF8] border border-[#D9CCB0] rounded p-5 hover:border-[#7A1F2B] transition">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <h3 className="font-serif text-[16px] font-bold text-[#1B1A17]">{r.title}</h3>
                    <p className="text-[12px] text-[#5E5A52]  mt-1">{r.desc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-[11px] text-amber-600 bg-amber-50 px-2 py-1 rounded">{r.status}</span>
                    <div className="mt-2"><a href={r.link} className="text-[#7A1F2B] text-[12px] font-semibold hover:underline">View Description & Apply &rarr;</a></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="font-serif text-2xl font-bold text-[#1B1A17] border-b-2 border-[#1B1A17] pb-2 mb-6">Peer Reviewer Pool</h2>
          <div className="bg-[#FFFDF8] border border-[#D9CCB0] rounded p-6">
            <p className="text-sm text-[#5E5A52]  mb-3">GSSO maintains a register of qualified scholars available for double-blind peer review. Reviewers are matched to manuscripts based on subject expertise.</p>
            <p className="text-sm text-[#5E5A52]  mb-3"><strong className="text-[#1B1A17]">Registered reviewers:</strong> Building — <a href="/#peer-reviewer-pool" className="text-[#7A1F2B] hover:underline">register here</a></p>
            <p className="text-[12px] text-[#6A655C]">Reviewer statistics will be published annually once the first peer-reviewed issue is released.</p>
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold text-[#1B1A17] border-b-2 border-[#1B1A17] pb-2 mb-6">Publication Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[['ISSN','To be assigned'],['Publisher','Geo-Strategic Studies Organisation'],['Frequency','Quarterly (4 issues per year)'],['APCs','None. No submission fees.'],['License','CC BY 4.0 (Creative Commons Attribution)'],['DOIs','Assigned via Zenodo (10.5281/zenodo)'],['Review Type','Double-blind peer review'],['Current Issue','Vol. 1, Issue 1 (2026)']].map(([l,v])=>(
              <div key={l} className="bg-[#EFE8DC] border border-[#D9CCB0] rounded p-4">
                <div className="font-mono text-[11px] text-[#6A655C] uppercase tracking-wider">{l}</div>
                <div className="text-[14px] text-[#1B1A17] mt-0.5">{v}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
