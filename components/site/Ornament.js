// Gold rule with a diamond, as in the Meridian design.
export default function Ornament({ fleuron = false, w = 100, className = '' }) {
  return (
    <div className={`flex justify-center items-center gap-4 ${className}`} aria-hidden="true">
      <span style={{ width: w, height: 1, background: '#C5A059' }} />
      <span style={{ width: 8, height: 8, background: '#C5A059', transform: 'rotate(45deg)' }} />
      {fleuron && <span className="display" style={{ fontSize: 26, color: '#C5A059', fontWeight: 400 }}>❦</span>}
      {fleuron && <span style={{ width: 8, height: 8, background: '#C5A059', transform: 'rotate(45deg)' }} />}
      <span style={{ width: w, height: 1, background: '#C5A059' }} />
    </div>
  );
}
