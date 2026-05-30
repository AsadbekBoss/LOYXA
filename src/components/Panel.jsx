'use client';
import { useState, useRef, useEffect } from 'react';
import { Icons } from './icons';

export default function Panel({ title, icon, children, defaultOpen = false, accentColor = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyRef = useRef(null);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    if (open) {
      el.style.height = el.scrollHeight + 'px';
      const t = setTimeout(() => { el.style.height = 'auto'; }, 220);
      return () => clearTimeout(t);
    } else {
      el.style.height = el.scrollHeight + 'px';
      requestAnimationFrame(() => { el.style.height = '0px'; });
    }
  }, [open]);

  const color = accentColor ? 'var(--color-accent)' : 'var(--color-dim)';

  return (
    <div style={{ borderBottom: '1px solid var(--color-line)' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2.5 px-4 py-3 cursor-pointer text-left transition-all duration-150"
        style={{ color, background: 'none', border: 'none' }}
        onMouseEnter={e => { if (!accentColor) e.currentTarget.style.color = 'var(--color-fg)'; }}
        onMouseLeave={e => { if (!accentColor) e.currentTarget.style.color = color; }}
      >
        <span style={{ opacity: 0.75, flexShrink: 0 }}>{icon}</span>
        <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {title}
        </span>
        <span
          className="ml-auto shrink-0"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.22s ease',
            opacity: 0.45,
          }}
        >
          {Icons.chevron}
        </span>
      </button>

      <div
        ref={bodyRef}
        style={{
          height: defaultOpen ? 'auto' : '0px',
          overflow: 'hidden',
          transition: 'height 0.22s ease',
        }}
      >
        <div style={{ padding: '2px 16px 16px' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
