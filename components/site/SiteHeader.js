'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { NAV, DEFAULTS, fixName } from '@/lib/site';

function Ornament({ w = 40 }) {
  return <span aria-hidden="true" style={{ width: w, height: 1, background: '#C5A059', display: 'inline-block' }} />;
}

export default function SiteHeader({ variant = 'compact', announcement = {}, tagline }) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState('');
  useEffect(() => {
    try {
      setToday(new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()));
    } catch (e) { /* ignore */ }
  }, []);

  const text = fixName(announcement.text || DEFAULTS.announcement_text);
  const linkText = announcement.linkText || DEFAULTS.announcement_link_text;
  const link = announcement.link || DEFAULTS.announcement_link;
  const full = variant === 'full';

  const isActive = (href) => {
    if (href.includes('#')) return false;
    const base = href;
    if (!base || base === '/') return false;
    return pathname === base || pathname.startsWith(base + '/');
  };

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:bg-ink focus:text-cream focus:px-4 focus:py-2 ui">Skip to content</a>

      {/* Announcement bar */}
      <div className="ui text-[13px] tracking-[0.06em] text-cream" style={{ background: '#7A1F2B', borderBottom: '2px solid #C5A059' }}>
        <div className="wrap py-2.5 flex flex-wrap justify-between gap-x-6 gap-y-1">
          <span><span className="text-gold-light" aria-hidden="true">✦</span>&nbsp; {text}</span>
          {link && <a href={link} className="text-gold-light underline underline-offset-[3px] hover:text-white">{linkText}</a>}
        </div>
      </div>

      <header className={`wrap ${full ? 'pt-8' : 'pt-5'}`}>
        {/* Date, sign in, subscribe */}
        <div className="ui flex flex-wrap justify-between items-center gap-3 text-[13px] tracking-[0.14em] uppercase text-muted">
          <span suppressHydrationWarning className="min-h-[1em]">{today}</span>
          <div className="flex gap-5 flex-wrap items-center">
            <a href="/admin/login" className="text-ink hover:text-burgundy">Sign in</a>
            <a href="/#newsletter" className="px-5 py-2.5 border border-gold bg-ink text-gold-light hover:bg-burgundy">Subscribe</a>
          </div>
        </div>

        {/* Masthead */}
        <div className={`text-center border-b border-gold ${full ? 'pt-9 pb-7' : 'pt-6 pb-5'}`}>
          {full && (
            <div className="ui flex items-center justify-center gap-3.5 text-[12px] font-semibold tracking-[0.5em] text-bronze mb-3">
              <Ornament />GSSO<Ornament />
            </div>
          )}
          <a href="/" className="display block text-ink hover:text-burgundy" style={{ fontSize: full ? 'clamp(32px, 4.4vw, 66px)' : 'clamp(26px, 3vw, 42px)', letterSpacing: '0.01em', lineHeight: 1.08 }}>
            Geo-Strategic Studies Organisation
          </a>
          <div className={`flex items-center justify-center gap-4 ${full ? 'mt-4' : 'mt-2'}`}>
            <span className="hidden sm:inline-block"><Ornament w={64} /></span>
            <span className="italic text-muted" style={{ fontSize: full ? 18 : 16 }}>{fixName(tagline || DEFAULTS.tagline)}</span>
            <span className="hidden sm:inline-block"><Ornament w={64} /></span>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Main" className="ui border-b-[3px] border-double border-gold">
          <div className="hidden lg:flex flex-wrap justify-center gap-x-8 gap-y-2 py-[18px] text-[14px] font-semibold tracking-[0.12em] uppercase">
            {NAV.map(([label, href]) => (
              <a key={label} href={href} aria-current={isActive(href) ? 'page' : undefined}
                className={`py-1 border-b-2 ${isActive(href) ? 'border-burgundy text-burgundy' : 'border-transparent text-ink hover:text-burgundy'}`}>{label}</a>
            ))}
          </div>
          <div className="lg:hidden flex justify-center py-2">
            <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="mobile-nav"
              className="flex items-center gap-2.5 px-4 min-h-[44px] text-[14px] font-semibold tracking-[0.16em] uppercase text-ink">
              {open
                ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>}
              Menu
            </button>
          </div>
          {open && (
            <div id="mobile-nav" className="lg:hidden grid grid-cols-2 gap-x-6 pb-4 text-[14px] font-semibold tracking-[0.1em] uppercase">
              {NAV.map(([label, href]) => (
                <a key={label} href={href} onClick={() => setOpen(false)} className="py-3 border-t border-gold/40 text-ink hover:text-burgundy">{label}</a>
              ))}
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
