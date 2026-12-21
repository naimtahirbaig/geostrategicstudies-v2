import PageShell from '@/components/site/PageShell';
import PageIntro from '@/components/site/PageIntro';
import NewsletterBox from '@/components/site/NewsletterBox';
import { safeNext } from '@/lib/subscriber';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Subscribe to read the papers — Geo-Strategic Studies Organisation', robots: { index: false }, alternates: { canonical: '/subscribe' } };

export default function SubscribePage({ searchParams }) {
  const next = safeNext(searchParams?.next);
  const expired = !!searchParams?.error;
  return (
    <PageShell>
      <PageIntro eyebrow="Subscribers" title="Subscribe to read the full papers">
        {expired
          ? 'That confirmation link is not valid or has expired. Enter your email address below and we will send you a new one.'
          : 'The full papers on this website are free for subscribers. Enter your email address and we will send a link to confirm that it is yours.'}
      </PageIntro>
      <section className="wrap pb-24 max-w-[640px]">
        <NewsletterBox id="newsletter" next={next} />
        <p className="text-muted text-[15px] mt-6 text-center">Already subscribed? Enter the same address again and we will send a fresh access link for this device. Abstracts, titles and DOIs stay public, and the open-access copies on Zenodo are unchanged.</p>
      </section>
    </PageShell>
  );
}
