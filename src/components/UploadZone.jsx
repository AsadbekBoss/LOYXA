'use client';
import { useRef, useState } from 'react';
import { Icons } from './icons';

export default function UploadZone({ file, onFile }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) onFile(f);
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      style={{
        position:'relative', borderRadius:16, textAlign:'center',
        cursor:'pointer', userSelect:'none', transition:'all 0.22s ease',
        padding:'20px 14px',
        border:`2px dashed ${dragging ? 'var(--color-primary)' : 'var(--color-line-2)'}`,
        background: dragging
          ? 'linear-gradient(135deg,rgba(139,92,246,0.08),rgba(139,92,246,0.04))'
          : 'var(--color-surface-3)',
        boxShadow: dragging ? '0 0 0 4px rgba(139,92,246,0.15), inset 0 0 30px rgba(139,92,246,0.05)' : 'none',
      }}
    >
      <input ref={inputRef} type="file" accept="image/*" style={{ display:'none' }}
        onChange={e => { if (e.target.files[0]) onFile(e.target.files[0]); }} />

      {/* Icon */}
      <div style={{
        display:'flex', justifyContent:'center', marginBottom:10,
        color: dragging ? 'var(--color-primary-soft)' : 'var(--color-dim)',
        animation: dragging ? 'float 1.2s ease-in-out infinite' : 'none',
        transition:'color 0.2s',
      }}>
        {Icons.upload}
      </div>

      {file ? (
        <div style={{
          display:'flex', alignItems:'center', gap:8, justifyContent:'center',
          padding:'6px 10px', borderRadius:9,
          background:'rgba(6,214,160,0.08)',
          border:'1px solid rgba(6,214,160,0.2)',
          color:'var(--color-accent-soft)',
          fontSize:11, fontWeight:600,
          overflow:'hidden', maxWidth:'100%',
        }}>
          <span style={{ opacity:0.7 }}>✓</span>
          <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{file.name}</span>
        </div>
      ) : (
        <>
          <p style={{ fontSize:12, fontWeight:700, color:'var(--color-fg)', marginBottom:4 }}>
            Rasmni shu yerga tashlang
          </p>
          <p style={{ fontSize:11, color:'var(--color-dim)', marginBottom:10 }}>
            yoki ko'rish uchun bosing
          </p>
          <div style={{ display:'flex', gap:4, justifyContent:'center', flexWrap:'wrap' }}>
            {['JPEG','PNG','WEBP','TIFF','AVIF'].map(f => (
              <span key={f} style={{
                fontSize:9, fontWeight:700, letterSpacing:'0.05em',
                padding:'2px 7px', borderRadius:5,
                background:'var(--color-surface-4)',
                border:'1px solid var(--color-line-2)',
                color:'var(--color-muted)',
              }}>{f}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
