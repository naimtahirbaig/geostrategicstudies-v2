import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import { EMAILS } from '@/lib/site';

export const metadata = { title: 'Accessibility — Geo-Strategic Studies Organisation', description: 'Accessibility statement for geostrategicstudies.org.', alternates: { canonical: '/accessibility' } };

const H2 = 'display text-[28px] mt-12 mb-3 pb-2 border-b border-gold';

export default function AccessibilityPage() {
  return (
    <PageShell>
      <PageIntro eyebrow="Policy" title="Accessibility statement">
        We want everyone to be able to read and use geostrategicstudies.org.
      </PageIntro>
      <article className="wrap-narrow pb-24 text-[18px] leading-[1.75]">
        <h2 className={H2}>Our aim</h2>
        <p>We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA. The site is designed so that you can:</p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>navigate every page with a keyboard, using a “Skip to content” link and visible focus outlines;</li>
          <li>read text with strong colour contrast and zoom to 200% without losing content;</li>
          <li>use the site on a phone, tablet or desktop computer;</li>
          <li>turn off animation: the scrolling list of research areas stops when your device asks for reduced motion;</li>
          <li>use a screen reader, with labelled forms, buttons and landmarks.</li>
        </ul>
        <h2 className={H2}>Known limitations</h2>
        <p>Some older PDF articles may not be fully accessible to screen readers. Each article also has an HTML page with its abstract and details. If you need an article in another format, tell us and we will provide it.</p>
        <h2 className={H2}>Feedback and contact</h2>
        <p>If you find a problem or need information in a different format, write to <a href={`mailto:${EMAILS.info}`} className="link-gold">{EMAILS.info}</a>. We aim to reply within five working days.</p>
        <p className="mt-8 text-muted text-[15px]">This statement was prepared in December 2026 and will be reviewed regularly.</p>
      </article>
    </PageShell>
  );
}
