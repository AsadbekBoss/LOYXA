'use client';
import { useRef, useCallback, useEffect } from 'react';

export default function CompareView({ beforeUrl, afterUrl, pos, onPosChange, mode = 'slider' }) {
  const wrapRef  = useRef(null);
  const dragging = useRef(false);

  const updatePos = useCallback((clientX) => {
    if (!wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    onPosChange(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
  }, [onPosChange]);

  const onMouseDown  = (e) => { dragging.current = true; updatePos(e.clientX); };
  const onTouchStart = (e) => { dragging.current = true; updatePos(e.touches[0].clientX); };

  useEffect(() => {
    const onMove = (e) => { if (dragging.current) updatePos(e.touches ? e.touches[0].clientX : e.clientX); };
    const onUp   = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup',   onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend',  onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup',   onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend',  onUp);
    };
  }, [updatePos]);

  const hasAfter = !!afterUrl;
  const maxH     = 'calc(100dvh - 160px)';

  /* ── Yon-yon rejimi ────────────────────────────────────── */
  if (mode === 'sidebyside' && hasAfter) {
    return (
      <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: '100%', alignItems: 'flex-start' }}>
        {/* Asl rasm */}
        <div style={{ flex: 1, position: 'relative', borderRadius: 14, overflow: 'hidden', boxShadow: '0 16px 48px rgba(0,0,0,0.5)' }}>
          <img src={beforeUrl} alt="Oldin" draggable={false}
            style={{ width: '100%', maxHeight: maxH, objectFit: 'contain', display: 'block' }} />
          <span style={{
            position: 'absolute', bottom: 10, left: 10,
            padding: '4px 10px', borderRadius: 999, fontSize: 10, fontWeight: 700,
            background: 'rgba(0,0,0,0.65)', color: '#aaa', letterSpacing: '0.08em',
          }}>OLDIN</span>
        </div>
        {/* O'zgargan rasm */}
        <div style={{ flex: 1, position: 'relative', borderRadius: 14, overflow: 'hidden', boxShadow: '0 16px 48px rgba(139,92,246,0.25)' }}>
          <img src={afterUrl} alt="Keyin" draggable={false}
            style={{ width: '100%', maxHeight: maxH, objectFit: 'contain', display: 'block' }} />
          <span style={{
            position: 'absolute', bottom: 10, right: 10,
            padding: '4px 10px', borderRadius: 999, fontSize: 10, fontWeight: 700,
            background: 'rgba(139,92,246,0.8)', color: '#fff', letterSpacing: '0.08em',
          }}>KEYIN</span>
        </div>
      </div>
    );
  }

  /* ── Slayder rejimi ────────────────────────────────────── */
  return (
    <div
      ref={wrapRef}
      className="relative select-none rounded-xl overflow-hidden"
      style={{
        cursor: hasAfter ? 'col-resize' : 'default',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        maxWidth: '100%',
      }}
      onMouseDown={hasAfter ? onMouseDown : undefined}
      onTouchStart={hasAfter ? onTouchStart : undefined}
    >
      <img src={beforeUrl} alt="Oldin" draggable={false}
        className="block max-w-full object-contain"
        style={{ maxHeight: maxH }} />

      {hasAfter && (
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={afterUrl} alt="Keyin" draggable={false} className="w-full h-full object-cover" />
        </div>
      )}

      {hasAfter && (
        <div className="compare-handle-line" style={{ left: `${pos}%` }}>
          <div className="compare-handle-knob" />
          <span className="compare-handle-arrows">◀ ▶</span>
        </div>
      )}

      <span style={{
        position: 'absolute', bottom: 10, left: 10,
        padding: '4px 10px', borderRadius: 999, fontSize: 10, fontWeight: 700,
        background: 'rgba(0,0,0,0.65)', color: '#aaa', letterSpacing: '0.08em',
        pointerEvents: 'none',
      }}>OLDIN</span>

      {hasAfter && (
        <span style={{
          position: 'absolute', bottom: 10, right: 10,
          padding: '4px 10px', borderRadius: 999, fontSize: 10, fontWeight: 700,
          background: 'rgba(139,92,246,0.8)', color: '#fff', letterSpacing: '0.08em',
          pointerEvents: 'none',
        }}>KEYIN</span>
      )}
    </div>
  );
}
