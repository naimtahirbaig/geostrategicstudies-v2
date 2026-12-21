import Ornament from './Ornament';

// Centred page title block used at the top of inner pages.
export default function PageIntro({ eyebrow, title, children }) {
  return (
    <section className="wrap pt-14 pb-10 text-center">
      {eyebrow && <div className="eyebrow text-bronze mb-3">{eyebrow}</div>}
      <h1 className="display" style={{ fontSize: 'clamp(36px, 4.4vw, 60px)', lineHeight: 1.08 }}>{title}</h1>
      <Ornament w={56} className="mt-5" />
      {children && <div className="mt-5 text-[19px] text-body max-w-[720px] mx-auto">{children}</div>}
    </section>
  );
}
