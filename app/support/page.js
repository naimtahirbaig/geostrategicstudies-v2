import prisma from '@/lib/prisma';
import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import ContactForm from '@/components/site/ContactForm';
import { getContent, EMAILS } from '@/lib/site';

export const revalidate = 60;
export const metadata = { title: 'Support Us — Geo-Strategic Studies Organisation', description: 'Ways to support independent research and open-access publishing at the Geo-Strategic Studies Organisation.', alternates: { canonical: '/support' } };

const WAYS = [
  ['Contribute research', 'Submit an article, policy brief, commentary or book review to the journal. Publication is free for authors.', '/submit', 'Submit research'],
  ['Review manuscripts', 'Join the peer reviewer pool and lend your expertise to double-blind review in your field.', '/editorial-board#reviewers', 'Register as a reviewer'],
  ['Join the editorial board', 'Applications are open for the Editor-in-Chief, Associate Editor and Advisory Board roles.', '/careers', 'See open positions'],
  ['Partner with GSSO', 'Universities, institutes and organisations can co-host events, co-publish research or support a programme.', '#partner', 'Start a conversation'],
  ['Share our work', 'Every article is open access under CC BY 4.0. Cite it, teach with it and share it with colleagues.', '/journal', 'Read the journal'],
  ['Stay in touch', 'Sign up to the GSSO Dispatch for new research, journal issues and events.', '/#newsletter', 'Sign up'],
];

export default async function SupportPage() {
  const content = await getContent(prisma);
  return (
    <PageShell address={content.address}>
      <PageIntro eyebrow="Support us" title="Support independent research">
        GSSO keeps its journal free to read and free to publish in. These are the ways you can help that work grow.
      </PageIntro>
      <section className="wrap pb-20">
        <div className="grid gap-x-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          {WAYS.map(([t, d, h, l]) => (
            <div key={t} className="py-8 border-t border-gold">
              <h2 className="display text-[26px]">{t}</h2>
              <p className="text-muted mt-2">{d}</p>
              <a href={h} className="inline-block mt-4 link-gold text-[14px]">{l} →</a>
            </div>
          ))}
        </div>
      </section>
      <section id="partner" className="bg-parchment border-y border-gold scroll-mt-4">
        <div className="wrap py-20 grid md:grid-cols-2 gap-14">
          <div>
            <div className="eyebrow text-burgundy mb-3">Partnerships & institutional support</div>
            <h2 className="display" style={{ fontSize: 'clamp(32px, 3.4vw, 46px)', lineHeight: 1.1 }}>Talk to us</h2>
            <p className="text-[18px] mt-5">To discuss a partnership, institutional support or a contribution to GSSO’s work, write to us and the Founding Director will reply personally.</p>
            <p className="mt-5"><a href={`mailto:${EMAILS.info}`} className="display text-[22px] hover:text-burgundy">{EMAILS.info}</a></p>
          </div>
          <ContactForm defaultSubject="Support & Partnerships" />
        </div>
      </section>
    </PageShell>
  );
}
