import EditorialBoardContent from '@/components/EditorialBoardContent';

export const metadata = { title: 'Editorial Board — GSSO Journal of International Security Studies', description: 'Editorial board, open positions and the peer reviewer pool of the GSSO Journal of International Security Studies.' };

export default function Page() {
  return (
    <div className="min-h-screen" style={{ fontFamily: "'Libre Franklin', sans-serif", background: '#faf9f6', color: '#3a3a3a' }}>
      <nav className="sticky top-0 z-50 bg-white border-b border-[#d5d0c8]"><div className="max-w-[1200px] mx-auto px-8 py-3 flex justify-between items-center"><a href="/" className="flex items-center gap-3"><svg width="36" height="36" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="20" stroke="#0c1220" strokeWidth="1.5"/><ellipse cx="22" cy="22" rx="12" ry="20" stroke="#0c1220" strokeWidth="1" transform="rotate(25 22 22)"/><circle cx="22" cy="22" r="2.5" fill="#b91c1c"/></svg><div><strong className="font-serif text-base text-[#1a1a1a]">Geo-Strategic Studies</strong></div></a><a href="/" className="text-[13px] text-[#3a3a3a] hover:text-[#b91c1c]">&larr; Back to GSSO</a></div></nav>
      <div className="bg-white border-b border-[#d5d0c8]"><div className="max-w-[1200px] mx-auto px-8 py-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px]">{[['Journal','/journal'],['Editorial Board','/editorial-board'],['Submit','/submit'],['Peer Review Policy','/peer-review-policy'],['Ethics','/ethics'],['Contact','/#contact']].map(([l,h])=>(<a key={h} href={h} className="py-1 text-[#3a3a3a] hover:text-[#b91c1c]">{l}</a>))}</div></div>
      <EditorialBoardContent />
      <footer className="bg-[#080d18] text-white/30 py-8 border-t-[3px] border-[#b91c1c]"><div className="max-w-[1200px] mx-auto px-8 text-[11px] text-center">&copy; 2026 Geo-Strategic Studies Organisation.</div></footer>
    </div>
  );
}
