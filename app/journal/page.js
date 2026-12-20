import prisma from '@/lib/prisma';
import IssueCover from '@/components/IssueCover';

export const revalidate = 60;

export const metadata = {
  title: 'GSSO Journal of International Security Studies',
  description: 'An open-access, peer-reviewed journal in international relations, strategic studies, security studies and geopolitics, published by the Geo-Strategic Studies Organisation.',
  alternates: { canonical: '/journal' },
  openGraph: {
    title: 'GSSO Journal of International Security Studies',
    description: 'Open-access, peer-reviewed journal in international relations, strategic studies and geopolitics. Vol. 1, Issue 1 (2026).',
    url: '/journal',
    type: 'website',
    siteName: 'Geo-Strategic Studies Organisation',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'GSSO Journal of International Security Studies' }],
  },
};

const info = [
  ['Title', 'GSSO Journal of International Security Studies'],
  ['Publisher', 'Geo-Strategic Studies Organisation (GSSO), Pakistan'],
  ['Medium', 'Online'],
  ['ISSN', 'To be assigned'],
  ['First published', '2026 (Vol. 1, Issue 1)'],
  ['Frequency', 'Quarterly (4 issues per year)'],
  ['Language', 'English'],
  ['Access', 'Open access, free to read'],
  ['Licence', 'CC BY 4.0 (Creative Commons Attribution)'],
  ['Author fees', 'None. No submission or publication charges.'],
  ['Peer review', 'Double-blind'],
  ['DOIs', 'Assigned via Zenodo (10.5281/zenodo)'],
  ['Contact', 'editor@geostrategicstudies.org'],
];

const links = [
  ['Editorial Board', '/editorial-board'],
  ['Masthead', '/masthead'],
  ['Peer Review Policy', '/peer-review-policy'],
  ['Publication Ethics', '/ethics'],
  ['Call for Papers & Author Guidelines', '/submit'],
  ['Join the Reviewer Pool', '/editorial-board#reviewers'],
  ['Terms of Use', '/terms'],
];

export default async function JournalPage() {
  const papers = await prisma.paper.findMany({ where: { published: true, type: 'working' }, orderBy: { createdAt: 'asc' } });
  return (
    <div className="min-h-screen" style={{ fontFamily: "'Libre Franklin', sans-serif", background: '#faf9f6', color: '#3a3a3a' }}>
      <nav className="sticky top-0 z-50 bg-white border-b border-[#d5d0c8]"><div className="max-w-[860px] mx-auto px-8 py-3 flex justify-between items-center"><a href="/" className="flex items-center gap-3"><svg width="36" height="36" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="20" stroke="#0c1220" strokeWidth="1.5"/><ellipse cx="22" cy="22" rx="12" ry="20" stroke="#0c1220" strokeWidth="1" transform="rotate(25 22 22)"/><circle cx="22" cy="22" r="2.5" fill="#b91c1c"/></svg><div><strong className="font-serif text-base text-[#1a1a1a]">Geo-Strategic Studies</strong></div></a><a href="/" className="text-[13px] text-[#3a3a3a] hover:text-[#b91c1c]">&larr; Back to GSSO</a></div></nav>

      <div className="max-w-[860px] mx-auto px-8 py-16">
        <div className="flex flex-col sm:flex-row gap-8 items-start mb-12">
          <IssueCover className="w-40 h-[213px] shrink-0 shadow-lg"/>
          <div>
            <div className="font-mono text-[11px] tracking-[.2em] text-[#b91c1c] uppercase">Published by the Geo-Strategic Studies Organisation</div>
            <h1 className="font-serif text-4xl font-bold text-[#1a1a1a] mt-2 mb-3">GSSO Journal of International Security Studies</h1>
            <p className="text-[#6b6b6b] text-sm mb-5">Online · Open Access · Peer Reviewed · Quarterly</p>
            <div className="flex gap-3 flex-wrap">
              <a href="#current-issue" className="bg-[#b91c1c] hover:bg-[#8b1515] text-white px-5 py-2.5 rounded text-sm font-semibold transition">Current Issue</a>
              <a href="/submit" className="border border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white text-[#1a1a1a] px-5 py-2.5 rounded text-sm font-semibold transition">Submit a Manuscript</a>
            </div>
          </div>
        </div>

        <section className="mb-12">
          <h2 className="font-serif text-2xl font-bold text-[#1a1a1a] border-b-2 border-[#1a1a1a] pb-2 mb-4">Aims &amp; Scope</h2>
          <p className="text-[15px] leading-relaxed">The GSSO Journal of International Security Studies publishes original, peer-reviewed research, policy briefs and strategic commentaries in international relations, strategic studies, nuclear deterrence and arms control, geopolitics, regional security, emerging technologies, and peace and conflict. It aims to connect rigorous scholarship with policy-relevant analysis, and welcomes submissions from scholars and practitioners worldwide.</p>
        </section>

        <section id="current-issue" className="mb-12 scroll-mt-20">
          <h2 className="font-serif text-2xl font-bold text-[#1a1a1a] border-b-2 border-[#1a1a1a] pb-2 mb-2">Current Issue</h2>
          <p className="font-mono text-[12px] text-[#6f6f6f] mb-6">Vol. 1, Issue 1 (2026) · {papers.length} papers</p>
          <ol className="space-y-6">
            {papers.map((p, i) => (
              <li key={p.id} className="bg-white border border-[#d5d0c8] rounded p-5">
                <div className="font-mono text-[11px] text-[#6f6f6f] uppercase tracking-wider mb-1">Article {i + 1}</div>
                <a href={`/papers/${p.id}`} className="font-serif text-lg font-semibold text-[#1a1a1a] hover:text-[#b91c1c] leading-tight block">{p.title}</a>
                <div className="text-[13px] text-[#b91c1c] mt-1">{p.authors}</div>
                <div className="flex flex-wrap gap-4 mt-3 text-[12px] font-mono">
                  <a href={`/papers/${p.id}`} className="text-[#1a1a1a] hover:text-[#b91c1c]">Abstract &amp; full text →</a>
                  {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="text-[#1a1a1a] hover:text-[#b91c1c]">PDF</a>}
                  {p.doi && <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="text-[#6f6f6f] hover:text-[#b91c1c]">DOI: {p.doi}</a>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-12">
          <h2 className="font-serif text-2xl font-bold text-[#1a1a1a] border-b-2 border-[#1a1a1a] pb-2 mb-6">Journal Information</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {info.map(([l, v]) => (
              <div key={l} className="bg-white border border-[#d5d0c8] rounded p-4">
                <div className="font-mono text-[11px] text-[#6f6f6f] uppercase tracking-wider">{l}</div>
                <div className="text-sm text-[#1a1a1a] mt-1">{v}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-4">
          <h2 className="font-serif text-2xl font-bold text-[#1a1a1a] border-b-2 border-[#1a1a1a] pb-2 mb-6">For Authors, Reviewers &amp; Readers</h2>
          <div className="grid md:grid-cols-2 gap-3">
            {links.map(([l, h]) => (
              <a key={l} href={h} className="bg-white border border-[#d5d0c8] rounded p-4 text-sm font-semibold text-[#1a1a1a] hover:border-[#b91c1c] hover:text-[#b91c1c] transition">{l} →</a>
            ))}
          </div>
        </section>
      </div>

      <footer className="bg-[#080d18] text-white/30 py-8 border-t-[3px] border-[#b91c1c]"><div className="max-w-[860px] mx-auto px-8 text-[11px] text-center">&copy; 2026 Geo-Strategic Studies Organisation.</div></footer>
    </div>
  );
}
