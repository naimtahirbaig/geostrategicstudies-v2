// Burgundy issue cover, in the style of the Meridian design. Pure HTML/CSS, no images.
export default function JournalCover({ lines = [], tilt = true, width = 360 }) {
  return (
    <div role="img" aria-label="Cover of the GSSO Journal of International Security Studies, Vol. 1, Issue 1, 2026"
      style={{ width, maxWidth: '100%', aspectRatio: '3 / 4', background: '#7A1F2B', color: '#F3DFAE', padding: 14, boxSizing: 'border-box', boxShadow: '0 36px 70px -30px rgba(60,20,25,0.6)', transform: tilt ? 'rotate(-1.5deg)' : 'none' }}>
      <div style={{ height: '100%', border: '1px solid #C5A059', outline: '1px solid #C5A059', outlineOffset: 4, padding: '24px 20px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div className="ui" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, letterSpacing: '0.2em' }}><span>VOL. 1 · ISSUE 1</span><span>2026</span></div>
        <div>
          <div className="display" style={{ color: '#F3DFAE', fontWeight: 500, fontSize: width < 300 ? 13 : 17, letterSpacing: '0.16em', lineHeight: 1.45, textAlign: 'center', borderTop: '1px solid #C5A059', borderBottom: '1px solid #C5A059', padding: '10px 0' }}>
            THE GSSO JOURNAL OF<br />INTERNATIONAL SECURITY STUDIES
          </div>
          <div aria-hidden="true" style={{ textAlign: 'center', color: '#C5A059', fontSize: 20, marginTop: 18 }}>❦</div>
          <div className="display" style={{ color: '#F3DFAE', fontWeight: 500, fontSize: width < 300 ? 26 : 38, fontStyle: 'italic', lineHeight: 1.05, textAlign: 'center', marginTop: 10 }}>Inaugural Issue</div>
        </div>
        <div style={{ fontSize: width < 300 ? 11 : 13, lineHeight: 1.5, fontStyle: 'italic', textAlign: 'center', color: '#F7F3EC', opacity: 0.92 }}>
          {lines.length ? lines.join(' · ') : 'Geo-Strategic Studies Organisation'}
        </div>
      </div>
    </div>
  );
}
