// Cover artwork for the current issue (pure SVG, no images).
export default function IssueCover({ className = '', vol = 1, issue = 1, year = 2026 }) {
  return (
    <svg viewBox="0 0 300 400" className={className} role="img" aria-label={`GSSO Journal of International Security Studies, Vol. ${vol}, Issue ${issue}, ${year}`}>
      <rect width="300" height="400" fill="#0c1220"/>
      <rect x="12" y="12" width="276" height="376" fill="none" stroke="#a67c37" strokeWidth="1"/>
      <text x="32" y="52" fill="#a67c37" fontFamily="'Courier New', monospace" fontSize="11" letterSpacing="4">GSSO</text>
      <text x="32" y="90" fill="#ffffff" fontFamily="Georgia, serif" fontSize="24" fontWeight="700">Journal of</text>
      <text x="32" y="118" fill="#ffffff" fontFamily="Georgia, serif" fontSize="24" fontWeight="700">International</text>
      <text x="32" y="146" fill="#ffffff" fontFamily="Georgia, serif" fontSize="24" fontWeight="700">Security Studies</text>
      <g fill="none" stroke="#a67c37" strokeWidth="0.8" opacity="0.85"><circle cx="150" cy="248" r="66"/><ellipse cx="150" cy="248" rx="57.16" ry="66" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="248" rx="33.0" ry="66" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="248" rx="0.0" ry="66" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="248" rx="33.0" ry="66" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="248" rx="57.16" ry="66" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="190.84" rx="33.0" ry="7.26" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="215.0" rx="57.16" ry="12.58" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="248.0" rx="66.0" ry="14.52" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="281.0" rx="57.16" ry="12.58" transform="rotate(-20 150 248)"/><ellipse cx="150" cy="305.15999999999997" rx="33.0" ry="7.26" transform="rotate(-20 150 248)"/></g>
      <circle cx="178" cy="226" r="3.5" fill="#b91c1c"/>
      <line x1="32" y1="338" x2="268" y2="338" stroke="#a67c37" strokeWidth="0.6"/>
      <text x="32" y="362" fill="#ffffff" fontFamily="Georgia, serif" fontSize="14">{`Vol. ${vol} · Issue ${issue} · ${year}`}</text>
      <text x="32" y="380" fill="#a67c37" fontFamily="'Courier New', monospace" fontSize="8" letterSpacing="2">GEO-STRATEGIC STUDIES ORGANISATION</text>
    </svg>
  );
}
