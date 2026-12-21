import prisma from '@/lib/prisma';
import PageShell from '@/components/site/PageShell';
import Ornament from '@/components/site/Ornament';
import NewsletterBox from '@/components/site/NewsletterBox';
import JournalCover from '@/components/JournalCover';
import { getContent, primaryArea, lede } from '@/lib/site';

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
  ['Research by Area & Region', '/research'],
  ['Terms of Use', '/terms'],
];

export default async function JournalPage() {
  const [papers, content] = await Promise.all([
    prisma.paper.findMany({ where: { published: true, type: 'working' }, orderBy: { createdAt: 'asc' } }),
    getContent(prisma),
  ]);
  return (
    <PageShell address={content.address}>
      {/* Title block with cover */}
      <section className="wrap pt-14 pb-20 flex flex-wrap gap-14 items-center">
        <div className="flex-[1_1_520px] min-w-0">
          <div className="eyebrow text-burgundy mb-4">Published by the Geo-Strategic Studies Organisation</div>
          <h1 className="display" style={{ fontSize: 'clamp(38px, 4.6vw, 64px)', lineHeight: 1.06 }}>GSSO Journal of International Security Studies</h1>
          <p className="eyebrow text-bronze mt-5">Online · Open access · Peer reviewed · Quarterly</p>
          <p className="text-[19px] mt-6 max-w-[640px]">The GSSO Journal of International Security Studies publishes original, peer-reviewed research, policy briefs and strategic commentaries in international relations, strategic studies, nuclear deterrence and arms control, geopolitics, regional security, emerging technologies, and peace and conflict. It aims to connect rigorous scholarship with policy-relevant analysis, and welcomes submissions from scholars and practitioners worldwide.</p>
          <div className="flex gap-4 flex-wrap mt-8">
            <a href="#current-issue" className="btn btn-burgundy">Current issue</a>
            <a href="/submit" className="btn btn-outline">Submit a manuscript</a>
          </div>
        </div>
        <div className="flex-[0_1_380px] flex justify-center mx-auto">
          <JournalCover lines={papers.slice(0, 3).map(p => p.title.split(':')[0])} />
        </div>
      </section>

      {/* Current issue */}
      <section id="current-issue" className="bg-parchment border-y border-gold scroll-mt-4">
        <div className="wrap py-20">
          <div className="text-center mb-12">
            <div className="eyebrow text-bronze mb-3">Current issue</div>
            <h2 className="display" style={{ fontSize: 'clamp(34px, 3.8vw, 52px)' }}>Vol. 1, Issue 1 (2026)</h2>
            <p className="ui text-[14px] text-muted mt-2">{papers.length} articles · Inaugural issue</p>
            <Ornament w={56} className="mt-5" />
          </div>
          <ol className="border-b hair">
            {papers.map((p, i) => (
              <li key={p.id} className="flex flex-wrap gap-x-8 gap-y-2 py-8 border-t hair">
                <span className="display italic text-[30px] leading-none w-12 shrink-0" style={{ color: '#7E6029', fontWeight: 400 }}>{String(i + 1).padStart(2, '0')}</span>
                <div className="flex-1 min-w-[260px]">
                  <div className="eyebrow text-burgundy" style={{ letterSpacing: '0.16em' }}>Article {i + 1} · {primaryArea(p)}</div>
                  <a href={`/papers/${p.id}`} className="display block text-[25px] leading-[1.25] mt-1.5 hover:text-burgundy">{p.title}</a>
                  <div className="italic text-muted mt-1">{p.authors}</div>
                  {p.abstract && <p className="text-[16px] mt-3 max-w-[860px]">{lede(p.abstract, 260)}</p>}
                  <div className="ui flex flex-wrap gap-x-5 gap-y-1 mt-3 text-[14px]">
                    <a href={`/papers/${p.id}`} className="link-gold">Abstract & full text →</a>
                    {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="link-gold">PDF</a>}
                    {p.doi && <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="text-muted hover:text-burgundy">doi:{p.doi}</a>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Journal information */}
      <section className="wrap py-20 flex flex-wrap gap-14 items-start">
        <div className="flex-[1.5_1_520px] min-w-0">
          <div className="eyebrow text-ink pb-3 border-b-2 border-gold">Journal information</div>
          <dl className="grid sm:grid-cols-2 gap-x-10">
            {info.map(([l, v]) => (
              <div key={l} className="py-4 border-b hair">
                <dt className="eyebrow text-bronze">{l}</dt>
                <dd className="text-[17px] text-ink mt-1">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="eyebrow text-ink pb-3 border-b-2 border-gold mt-14">For authors, reviewers & readers</div>
          <div className="grid sm:grid-cols-2 gap-x-10">
            {links.map(([l, h]) => (
              <a key={l} href={h} className="display text-[19px] py-4 border-b hair hover:text-burgundy">{l} <span className="text-gold" aria-hidden="true">→</span></a>
            ))}
          </div>
        </div>
        <div className="flex-[1_1_340px] min-w-0"><NewsletterBox /></div>
      </section>
    </PageShell>
  );
}
