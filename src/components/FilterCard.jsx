import { Icons } from './icons';

export default function FilterCard({ filter, selected, previewUrl, onSelect }) {
  return (
    <div
      className={`fcard ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(filter.id)}
      title={filter.desc}
    >
      <div style={{ position: 'relative', height: 76, overflow: 'hidden' }}>
        {/* Image or gradient preview */}
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={filter.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: filter.css }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: filter.grad, filter: filter.css }} />
        )}

        {/* Bottom label overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)',
          display: 'flex', alignItems: 'flex-end',
          padding: '6px 8px',
        }}>
          <span style={{
            fontSize: 10, fontWeight: 700, color: '#fff',
            letterSpacing: '0.03em', lineHeight: 1,
            textShadow: '0 1px 4px rgba(0,0,0,0.6)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            maxWidth: '100%',
          }}>
            {filter.name}
          </span>
        </div>

        {/* Selected check */}
        {selected && (
          <div style={{
            position: 'absolute', top: 5, right: 5,
            width: 18, height: 18, borderRadius: '50%',
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 10px rgba(139,92,246,0.7)',
          }}>
            {Icons.check}
          </div>
        )}
      </div>
    </div>
  );
}
