import prisma from '@/lib/prisma';
import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import Ornament from '@/components/site/Ornament';
import { getContent, pick, fixName } from '@/lib/site';

export const revalidate = 60;
export const metadata = { title: 'About — Geo-Strategic Studies Organisation', description: 'The Geo-Strategic Studies Organisation is an independent research institution and publisher of the GSSO Journal of International Security Studies.', alternates: { canonical: '/about' } };

export default async function AboutPage() {
  const content = await getContent(prisma);
  const bio = fixName(content.ceo_bio) || 'Ph.D. in International Relations. Founding director of GSSO, with published research on nuclear deterrence, geopolitics, and South Asian security. Author of several independently published books on strategic affairs.';
  return (
    <PageShell address={content.address}>
      <PageIntro eyebrow="About GSSO" title="Independent scholarship on strategy and security">
        {pick(content, 'about_mission')}
      </PageIntro>

      <section className="wrap pb-20">
        <div className="grid md:grid-cols-3 gap-x-12">
          {[
            ['I', 'Research', fixName(content.about_research) || 'We produce independent research and peer-reviewed papers across international relations, nuclear strategy, regional security, and emerging threats.', '/research', 'Browse research'],
            ['II', 'Policy analysis', 'Strategic briefs and analyses for decision-makers navigating great-power competition, alliance dynamics, arms control, and regional instability.', '/#policy-briefs', 'Policy briefs'],
            ['III', 'The journal', fixName(content.about_journal) || 'The GSSO Journal of International Security Studies publishes original, peer-reviewed research papers, policy briefs and strategic commentaries.', '/journal', 'Visit the journal'],
          ].map(([n, t, d, h, l]) => (
            <div key={n} className="py-8 border-t-2 border-gold">
              <div className="display italic text-[22px]" style={{ color: '#7E6029', fontWeight: 400 }}>{n}</div>
              <h2 className="display text-[28px] mt-2 mb-3">{t}</h2>
              <p className="text-muted">{d}</p>
              <a href={h} className="inline-block mt-4 link-gold text-[14px]">{l} →</a>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-parchment border-y border-gold">
        <div className="wrap py-20 flex flex-wrap gap-12 items-center">
          <div className="flex-[0_0_auto] mx-auto">
            <div className="w-[220px] h-[220px] rounded-full overflow-hidden border-[3px] border-gold" style={{ outline: '1px solid #C5A059', outlineOffset: 6 }}>
              <img src="/ceo-photo.png" alt={pick(content, 'ceo_name')} className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="flex-[1_1_480px] min-w-0">
            <div className="eyebrow text-burgundy mb-3">Leadership</div>
            <h2 className="display" style={{ fontSize: 'clamp(32px, 3.4vw, 46px)' }}>{pick(content, 'ceo_name')}</h2>
            <div className="eyebrow text-bronze mt-2">{pick(content, 'ceo_role')}, Geo-Strategic Studies Organisation</div>
            <p className="text-[18px] mt-5 max-w-[720px]">{bio}</p>
            <blockquote className="display italic text-[24px] leading-[1.4] mt-7 pl-6 border-l-2 border-gold max-w-[720px]" style={{ fontWeight: 400 }}>“{pick(content, 'ceo_quote')}”</blockquote>
          </div>
        </div>
      </section>

      <section className="wrap py-20">
        <div className="text-center mb-12">
          <div className="eyebrow text-bronze mb-3">Governance & standards</div>
          <h2 className="display" style={{ fontSize: 'clamp(32px, 3.6vw, 50px)' }}>How we work</h2>
          <Ornament w={56} className="mt-5" />
        </div>
        <div className="grid gap-x-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
          {[
            ['Editorial Board', 'Board members, open positions and the reviewer pool.', '/editorial-board'],
            ['Masthead', 'Founding Director, governance and journal information.', '/masthead'],
            ['Peer Review Policy', 'Double-blind review: how manuscripts are assessed.', '/peer-review-policy'],
            ['Publication Ethics', 'Authorship, originality, conflicts of interest and AI disclosure.', '/ethics'],
            ['Support Us', 'Ways to support independent research at GSSO.', '/support'],
            ['Careers', 'Editorial positions and other opportunities.', '/careers'],
          ].map(([t, d, h]) => (
            <a key={t} href={h} className="group flex flex-col gap-2 py-7 border-t border-gold">
              <span className="display text-[24px] group-hover:text-burgundy">{t}</span>
              <span className="text-muted text-[16px]">{d}</span>
            </a>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
