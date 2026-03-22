export default function Loader({ text = 'Loading…', fullPage = false }) {
  if (fullPage) return (
    <div style={{ position:'fixed',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:'var(--bg-base)',gap:'1rem',zIndex:9999 }}>
      <div className="spinner" style={{ width:48,height:48 }} />
      <p style={{ color:'var(--text-muted)',fontFamily:'var(--font-display)',fontStyle:'italic' }}>{text}</p>
    </div>
  );
  return (
    <div className="loader">
      <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:'.75rem' }}>
        <div className="spinner" /><p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{text}</p>
      </div>
    </div>
  );
}
