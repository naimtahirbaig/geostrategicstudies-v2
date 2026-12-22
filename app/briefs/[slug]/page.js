import { notFound } from 'next/navigation';
import PageShell from '@/components/site/PageShell';
import BriefVideo from '@/components/site/BriefVideo';
import BriefBody from '@/components/site/BriefBody';
import { listBriefs, getBrief, formatDate } from '@/lib/briefs';

export const dynamicParams = false;
const SITE = 'https://www.geostrategicstudies.org';

export function generateStaticParams() {
  return listBriefs().map(b => ({ slug: b.slug }));
}

export function generateMetadata({ params }) {
  const b = getBrief(params.slug);
  if (!b) return { title: 'Brief not found' };
  const path = `/briefs/${b.slug}`;
  // Shared links show the day's thumbnail when there is one (public/brief-videos/YYYY-MM-DD.jpg).
  const image = b.image ? { url: `${SITE}${b.image}`, width: 1280, height: 720, alt: b.title } : { url: '/og-image.png', width: 1200, height: 630 };
  return {
    title: `${b.title} — Daily Brief, Geo-Strategic Studies Organisation`,
    description: b.summary,
    alternates: { canonical: path },
    openGraph: { title: b.title, description: b.summary, type: 'article', url: path, siteName: 'Geo-Strategic Studies Organisation', publishedTime: b.date, images: [image] },
    twitter: { card: 'summary_large_image', title: b.title, description: b.summary, images: [image.url] },
  };
}

export default function BriefPage({ params }) {
  const b = getBrief(params.slug);
  if (!b) notFound();
  return (
    <PageShell>
      <article className="wrap pt-14 pb-24 max-w-[760px]">
        <a href="/briefs" className="eyebrow text-bronze hover:text-burgundy">← All daily briefs</a>
        <div className="eyebrow text-burgundy mt-8">{formatDate(b.date)}</div>
        <h1 className="display mt-4" style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1.12 }}>{b.title}</h1>
        {b.summary && <p className="italic text-[20px] text-muted mt-5">{b.summary}</p>}
        {(b.youtube || b.video || b.rumble) && <BriefVideo youtube={b.youtube} rumble={b.rumble} video={b.video} title={b.title} />}
        <div className="mt-10"><BriefBody body={b.body} /></div>
        <p className="ui text-[13px] text-muted mt-12 pt-6 border-t hair">Daily Briefs are prepared by the Geo-Strategic Studies Organisation from the public sources listed above. They summarise reporting in our own words and are not legal, financial or investment advice. Cite as: Geo-Strategic Studies Organisation ({b.date.slice(0, 4)}), Daily Brief, {formatDate(b.date)}, {SITE}/briefs/{b.slug}.</p>
      </article>
    </PageShell>
  );
}
