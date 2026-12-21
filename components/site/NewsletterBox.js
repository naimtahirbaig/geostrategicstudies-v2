import NewsletterForm from './NewsletterForm';

export default function NewsletterBox({ id = 'newsletter', next = '' }) {
  return (
    <div id={id} className="scroll-mt-8" style={{ background: '#1B1A17', color: '#F7F3EC', padding: 10 }}>
      <div style={{ border: '1px solid #C5A059', padding: 'clamp(24px, 3vw, 36px)' }}>
        <div className="eyebrow text-gold mb-3"><span aria-hidden="true">✦</span>&nbsp; The GSSO Dispatch</div>
        <h2 className="display" style={{ color: '#F7F3EC', fontSize: 'clamp(26px, 2.4vw, 32px)', lineHeight: 1.2 }}>New research and journal issues, chosen by our editors</h2>
        <p className="mt-3 mb-6 text-[16px]" style={{ color: '#E9E2D4' }}>Sent when there is something worth reading. Free. Subscribers can read and download the full papers once they confirm their email address. Unsubscribe at any time by replying to any email.</p>
        <NewsletterForm next={next} />
      </div>
    </div>
  );
}
