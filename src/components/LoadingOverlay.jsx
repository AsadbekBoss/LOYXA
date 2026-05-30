export default function LoadingOverlay({ visible, title, subtitle, isAi }) {
  if (!visible) return null;

  const accent = isAi ? 'var(--color-accent)' : 'var(--color-primary)';
  const glow   = isAi ? 'rgba(6,214,160,0.4)'  : 'rgba(139,92,246,0.4)';

  return (
    <div style={{
      position:'fixed', inset:0,
      display:'flex', alignItems:'center', justifyContent:'center',
      zIndex:50,
      background:'rgba(8,8,10,0.82)',
      backdropFilter:'blur(20px)',
      WebkitBackdropFilter:'blur(20px)',
      animation:'fadeIn 0.2s ease',
    }}>
      <div style={{
        textAlign:'center',
        borderRadius:28,
        padding:'44px 52px',
        minWidth:300,
        background:'rgba(22,22,28,0.96)',
        border:'1px solid rgba(255,255,255,0.06)',
        boxShadow:`0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03), inset 0 1px 0 rgba(255,255,255,0.04)`,
      }}>
        {/* Spinner */}
        <div style={{ position:'relative', width:56, height:56, margin:'0 auto 28px' }}>
          <div className={`spinner ${isAi ? 'spinner-accent' : ''}`} style={{ width:56, height:56 }} />
          <div style={{
            position:'absolute', inset:0,
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <div style={{
              width:12, height:12, borderRadius:'50%',
              background: accent,
              boxShadow:`0 0 16px ${glow}`,
            }} />
          </div>
        </div>

        <p style={{ fontSize:16, fontWeight:800, color:'var(--color-fg)', marginBottom:8, letterSpacing:'-0.01em' }}>
          {title}
        </p>
        <p style={{ fontSize:12, color:'var(--color-dim)', lineHeight:1.6 }}>
          {subtitle}
        </p>

        {isAi && (
          <div style={{
            marginTop:22, padding:'8px 16px', borderRadius:12,
            background:'rgba(6,214,160,0.08)',
            border:'1px solid rgba(6,214,160,0.2)',
            fontSize:11, color:'var(--color-accent-soft)', fontWeight:600, letterSpacing:'0.02em',
          }}>
            ✦ LOYXA Pro texnologiyasi ishga tushirildi
          </div>
        )}
      </div>
    </div>
  );
}
