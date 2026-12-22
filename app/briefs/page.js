import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import BriefVideo from '@/components/site/BriefVideo';
import NewsletterBox from '@/components/site/NewsletterBox';
import { listBriefs, formatDate } from '@/lib/briefs';

export const metadata = {
  title: 'Daily Briefs — Geo-Strategic Studies Organisation',
  description: 'A short daily brief on international security, geopolitics and strategy, with sources, from the Geo-Strategic Studies Organisation.',
  alternates: { canonical: '/briefs' },
};

export default function BriefsPage() {
  const briefs = listBriefs();
  const latest = briefs.find(b => b.youtube || b.video || b.rumble);
  return (
    <PageShell>
      <PageIntro eyebrow="Daily Briefs" title="The day in strategy">
        A short daily brief on international security, geopolitics and strategy, with the sources behind it.
      </PageIntro>
      <section className="wrap pb-16 max-w-[860px]">
        {latest && <BriefVideo youtube={latest.youtube} rumble={latest.rumble} video={latest.video} title={latest.title} />}
        {briefs.length ? briefs.map(b => (
          <article key={b.slug} className="py-8 border-b hair">
            <div className="eyebrow text-bronze">{formatDate(b.date)}</div>
            <h2 className="display text-[28px] mt-2"><a href={`/briefs/${b.slug}`} className="hover:text-burgundy">{b.title}</a></h2>
            {b.summary && <p className="text-muted mt-2 text-[18px]">{b.summary}</p>}
            <a href={`/briefs/${b.slug}`} className="link-gold text-[14px] mt-3 inline-block">Read the brief →</a>
          </article>
        )) : (
          <p className="text-center text-muted py-16 text-[18px]">The first daily brief will be published here shortly.</p>
        )}
      </section>
      <section className="wrap pb-24 max-w-[640px]"><NewsletterBox /></section>
    </PageShell>
  );
}
