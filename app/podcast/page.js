import prisma from '@/lib/prisma';
import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import NewsletterBox from '@/components/site/NewsletterBox';
import { getContent, parseLines, pick } from '@/lib/site';

export const revalidate = 60;
export const metadata = { title: 'Podcast — Geo-Strategic Studies Organisation', description: 'Conversations on strategy, security and world order from the Geo-Strategic Studies Organisation.', alternates: { canonical: '/podcast' } };

export default async function PodcastPage() {
  const content = await getContent(prisma);
  const episodes = parseLines(content.podcast_episodes, ['date', 'title', 'link', 'details']);
  return (
    <PageShell address={content.address}>
      <PageIntro eyebrow="Podcast" title="The GSSO Podcast">{pick(content, 'podcast_intro')}</PageIntro>
      <section className="wrap pb-24 flex flex-wrap gap-14 items-start">
        <div className="flex-[1.4_1_480px] min-w-0">
          <div className="eyebrow text-ink pb-3 border-b-2 border-gold">Episodes</div>
          {episodes.length ? episodes.map((e, i) => (
            <div key={i} className="py-7 border-b hair">
              <div className="eyebrow text-bronze">{e.date}</div>
              {e.link ? <a href={e.link} target="_blank" rel="noreferrer" className="display block text-[24px] mt-1 hover:text-burgundy">{e.title} <span className="text-gold text-[16px]" aria-hidden="true">↗</span></a> : <span className="display block text-[24px] mt-1">{e.title}</span>}
              {e.details && <p className="text-muted mt-2">{e.details}</p>}
            </div>
          )) : (
            <div className="py-10 border-b hair">
              <div className="display text-gold text-[40px] leading-none" aria-hidden="true">❦</div>
              <p className="display text-[26px] mt-3">Coming soon</p>
              <p className="text-muted mt-3 text-[18px]">The first episodes are in preparation. Sign up to the GSSO Dispatch and we will let you know when they are published.</p>
            </div>
          )}
          <div className="mt-14 p-8 border border-gold bg-parchment">
            <h2 className="display text-[26px]">Suggest a guest or topic</h2>
            <p className="text-muted mt-2">Scholars and practitioners who would like to discuss their research on the podcast are welcome to get in touch.</p>
            <a href="/#contact" className="btn btn-burgundy mt-5">Get in touch</a>
          </div>
        </div>
        <div className="flex-[1_1_340px] min-w-0"><NewsletterBox /></div>
      </section>
    </PageShell>
  );
}
