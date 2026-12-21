import prisma from '@/lib/prisma';
import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import NewsletterBox from '@/components/site/NewsletterBox';
import { getContent, parseLines } from '@/lib/site';

export const revalidate = 60;
export const metadata = { title: 'Events — Geo-Strategic Studies Organisation', description: 'Lectures, seminars and book launches from the Geo-Strategic Studies Organisation.', alternates: { canonical: '/events' } };

export default async function EventsPage() {
  const content = await getContent(prisma);
  const events = parseLines(content.events, ['date', 'title', 'details', 'link']);
  const past = parseLines(content.events_past, ['date', 'title', 'details', 'link']);
  return (
    <PageShell address={content.address}>
      <PageIntro eyebrow="Events" title="Lectures, seminars & launches">
        GSSO convenes scholars, practitioners and students to debate questions of strategy and security.
      </PageIntro>
      <section className="wrap pb-24 flex flex-wrap gap-14 items-start">
        <div className="flex-[1.4_1_480px] min-w-0">
          <div className="eyebrow text-ink pb-3 border-b-2 border-gold">Forthcoming events</div>
          {events.length ? events.map((e, i) => (
            <div key={i} className="flex flex-wrap gap-x-6 gap-y-1 py-7 border-b hair">
              <span className="display italic text-[20px] w-28 shrink-0" style={{ color: '#7A1F2B', fontWeight: 400 }}>{e.date}</span>
              <span className="flex-1 min-w-[220px] flex flex-col">
                <span className="display text-[24px]">{e.title}</span>
                {e.details && <span className="text-muted text-[16px] mt-1">{e.details}</span>}
                {e.link && <a href={e.link} className="link-gold text-[14px] mt-2">Details & registration →</a>}
              </span>
            </div>
          )) : (
            <div className="py-10 border-b hair">
              <p className="display text-[26px]">No events are scheduled yet.</p>
              <p className="text-muted mt-3 text-[18px]">Forthcoming lectures, seminars and book launches will be listed here. Sign up to the GSSO Dispatch to hear about them first.</p>
            </div>
          )}

          {past.length > 0 && (
            <>
              <div className="eyebrow text-ink pb-3 border-b-2 border-gold mt-16">Past events</div>
              {past.map((e, i) => (
                <div key={i} className="flex flex-wrap gap-x-6 py-5 border-b hair">
                  <span className="display italic text-[18px] w-28 shrink-0 text-muted" style={{ fontWeight: 400 }}>{e.date}</span>
                  <span className="flex-1 min-w-[220px]"><span className="display text-[20px]">{e.title}</span>{e.details && <span className="block text-muted text-[15px]">{e.details}</span>}</span>
                </div>
              ))}
            </>
          )}

          <div className="mt-14 p-8 border border-gold bg-parchment">
            <h2 className="display text-[26px]">Invite GSSO or propose an event</h2>
            <p className="text-muted mt-2">To invite a GSSO speaker, co-host a seminar or propose a book launch, write to us with the topic, format and date you have in mind.</p>
            <a href="/#contact" className="btn btn-burgundy mt-5">Get in touch</a>
          </div>
        </div>
        <div className="flex-[1_1_340px] min-w-0"><NewsletterBox /></div>
      </section>
    </PageShell>
  );
}
