import prisma from '@/lib/prisma';
import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import ResearchBrowser from '@/components/site/ResearchBrowser';
import { AREAS, REGIONS, classify, kindLabel, lede, getContent } from '@/lib/site';

export const revalidate = 60;

export const metadata = {
  title: 'Research by Area and Region — Geo-Strategic Studies Organisation',
  description: 'Browse journal articles, policy briefs and research by GSSO scholars, by area of research and by region.',
  alternates: { canonical: '/research' },
};

export default async function ResearchPage() {
  const [papers, content] = await Promise.all([
    prisma.paper.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' } }),
    getContent(prisma),
  ]);
  // Journal articles first, in issue order; then everything else, newest first.
  const journal = papers.filter(p => p.type === 'working').reverse();
  const rest = papers.filter(p => p.type !== 'working');
  const items = [...journal, ...rest].map(p => ({
    id: p.id, title: p.title, authors: p.authors, journal: p.journal, year: p.year, type: p.type, doi: p.doi, url: p.url, tags: p.tags,
    kind: kindLabel(p), summary: lede(p.abstract, 240), ...classify(p),
  }));
  const areas = AREAS.map(({ slug, name }) => ({ slug, name }));
  const regions = REGIONS.map(({ slug, name }) => ({ slug, name }));
  const count = (slug) => items.filter(i => i.regions.includes(slug)).length;

  return (
    <PageShell address={content.address}>
      <PageIntro eyebrow="Research" title="Research by area and region">
        Every journal article, policy brief and paper by GSSO researchers in one place. Filter by area of research, by region or by type, or search by title, author and keyword.
      </PageIntro>

      <section className="wrap pb-20">
        <ResearchBrowser items={items} areas={areas} regions={regions} />
      </section>

      <section id="regions" className="bg-parchment border-y border-gold scroll-mt-4">
        <div className="wrap py-20">
          <div className="text-center mb-12">
            <div className="eyebrow text-bronze mb-3">Regions</div>
            <h2 className="display" style={{ fontSize: 'clamp(34px, 3.8vw, 52px)', lineHeight: 1.1 }}>Research by region</h2>
          </div>
          <div className="grid gap-x-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
            {REGIONS.map(r => (
              <a key={r.slug} href={`/research?region=${r.slug}#browse`} className="group flex flex-col gap-2 py-7 border-t border-gold">
                <span className="display text-[25px] group-hover:text-burgundy">{r.name}</span>
                <span className="text-[16px] text-muted">{r.desc}</span>
                <span className="link-gold text-[14px]">{count(r.slug) ? `${count(r.slug)} ${count(r.slug) === 1 ? 'publication' : 'publications'} →` : 'Coming soon'}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
