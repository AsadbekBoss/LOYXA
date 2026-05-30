export default function Slider({ label, min, max, step = 1, value, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: 'var(--color-dim)', fontWeight: 500 }}>{label}</span>
        <span style={{
          fontSize: 11, fontWeight: 700, color: 'var(--color-primary-soft)',
          fontVariantNumeric: 'tabular-nums',
          background: 'var(--color-primary-dim)',
          padding: '1px 7px', borderRadius: 6,
        }}>
          {value}
        </span>
      </div>
      <input
        type="range"
        className="styled-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${pct}%, var(--color-surface-4) ${pct}%, var(--color-surface-4) 100%)`,
        }}
      />
    </div>
  );
}
