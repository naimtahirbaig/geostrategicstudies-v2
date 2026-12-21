import prisma from '@/lib/prisma';
import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import { getContent, EMAILS } from '@/lib/site';

export const revalidate = 60;
export const metadata = { title: 'Careers & Opportunities — Geo-Strategic Studies Organisation', description: 'Open editorial positions and opportunities at the Geo-Strategic Studies Organisation.', alternates: { canonical: '/careers' } };

const ROLES = [
  ['Editor-in-Chief', '1 position', 'Senior editorial leadership. Oversees peer review, editorial policy and publication decisions.', '/apply/editor-in-chief'],
  ['Associate Editor', '2–3 positions', 'Manages peer review in one subject area: nuclear strategy and arms control; geopolitics and regional security; or technology, climate and emerging threats.', '/apply/associate-editor'],
  ['International Advisory Board', '4–6 positions', 'Strategic advisory role. Provides counsel on the journal’s direction and scholarly network.', '/apply/advisory-board'],
  ['Peer Reviewer', 'Open pool', 'Review manuscripts double-blind in your field, by invitation, one to three times a year.', '/editorial-board#reviewers'],
];

export default async function CareersPage() {
  const content = await getContent(prisma);
  return (
    <PageShell address={content.address}>
      <PageIntro eyebrow="Careers" title="Careers & opportunities">
        GSSO is building an international team of scholars and practitioners. All editorial positions are currently voluntary and honorary.
      </PageIntro>
      <section className="wrap pb-20">
        <div className="eyebrow text-ink pb-3 border-b-2 border-gold">Open positions</div>
        {ROLES.map(([t, n, d, h]) => (
          <div key={t} className="flex flex-wrap gap-x-10 gap-y-3 py-8 border-b hair items-start">
            <div className="flex-[1_1_260px]">
              <h2 className="display text-[28px]">{t}</h2>
              <div className="eyebrow text-burgundy mt-1">{n} · Open</div>
            </div>
            <p className="flex-[2_1_360px] text-muted text-[17px]">{d}</p>
            <a href={h} className="btn btn-outline shrink-0">Description & apply</a>
          </div>
        ))}
        <div className="mt-14 p-8 border border-gold bg-parchment">
          <h2 className="display text-[26px]">Other enquiries</h2>
          <p className="text-muted mt-2">There are no other vacancies at present. Scholars interested in future research or editorial roles are welcome to write to <a href={`mailto:${EMAILS.info}`} className="link-gold">{EMAILS.info}</a> with a CV and a short statement of interest.</p>
        </div>
      </section>
    </PageShell>
  );
}
