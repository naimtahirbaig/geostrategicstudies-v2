import BackToTop from './BackToTop';
import { DEFAULTS, EMAILS, fixName } from '@/lib/site';

const PRIMARY = [
  ['About', '/about'], ['Scholars', '/editorial-board'], ['The Journal', '/journal'], ['For Authors', '/submit'],
  ['Support Us', '/support'], ['Careers', '/careers'], ['Contact', '/#contact'],
];
const SECONDARY = [
  ['Research', '/research'], ['Regions', '/research#regions'], ['Policy Briefs', '/#policy-briefs'], ['Events', '/events'], ['Podcast', '/podcast'],
  ['Peer Review Policy', '/peer-review-policy'], ['Publication Ethics', '/ethics'], ['Masthead', '/masthead'],
  ['Reviewer Pool', '/editorial-board#reviewers'], ['Resources', '/#resources'],
];

export default function SiteFooter({ address }) {
  return (
    <footer className="ui text-cream" style={{ background: '#7A1F2B', borderTop: '3px double #C5A059' }}>
      <div className="wrap pt-16 pb-8 text-center">
        <div className="text-gold text-[22px]" aria-hidden="true">❦</div>
        <a href="/" className="display block mt-3 text-gold-pale hover:text-white" style={{ fontSize: 'clamp(26px, 3vw, 40px)', color: '#F3DFAE' }}>Geo-Strategic Studies Organisation</a>
        <p className="font-sans italic text-[16px] mt-2" style={{ color: '#F3DFAE', opacity: 0.9 }}>{fixName(address || DEFAULTS.address)}</p>
        <p className="text-[14px] mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1">
          {[EMAILS.info, EMAILS.submissions, EMAILS.editor].map(e => <a key={e} href={`mailto:${e}`} className="hover:underline underline-offset-2" style={{ color: '#F7F3EC' }}>{e}</a>)}
        </p>

        <nav aria-label="Footer" className="mt-10 pt-7 border-t border-gold/60">
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-[13px] font-semibold tracking-[0.12em] uppercase">
            {PRIMARY.map(([l, h]) => <a key={l} href={h} className="hover:underline underline-offset-4" style={{ color: '#F7F3EC' }}>{l}</a>)}
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-5 text-[13px]">
            {SECONDARY.map(([l, h]) => <a key={l} href={h} className="hover:underline underline-offset-4" style={{ color: '#F3DFAE' }}>{l}</a>)}
          </div>
        </nav>

        <div className="mt-10 pt-6 border-t border-gold/40 flex flex-wrap justify-between gap-3 text-[13px] text-left" style={{ color: '#F7F3EC' }}>
          <span>© 2026 Geo-Strategic Studies Organisation. Independent think-tank and publisher of the GSSO Journal of International Security Studies.</span>
          <span><a href="/privacy" className="hover:underline" style={{ color: '#F7F3EC' }}>Privacy</a> · <a href="/terms" className="hover:underline" style={{ color: '#F7F3EC' }}>Terms</a> · <a href="/accessibility" className="hover:underline" style={{ color: '#F7F3EC' }}>Accessibility</a></span>
        </div>
      </div>
      <BackToTop />
    </footer>
  );
}
