'use client';

export default function GlobalError({ error, reset }) {
  return (
    <html>
      <body style={{ background: '#0d0d0f', color: '#e8e8f0', fontFamily: 'system-ui', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', margin: 0 }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '12px' }}>Something went wrong</h2>
          <button onClick={reset} style={{ padding: '8px 20px', background: '#7c5dff', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
