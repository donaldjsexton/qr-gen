export const runtime = 'edge';

export default function Offline() {
  return (
    <main style={{ maxWidth: 600, margin: '10vh auto', textAlign: 'center', padding: 16 }}>
      <h1>Offline</h1>
      <p>The app is offline. Cached UI still allows QR generation.</p>
      <a href="/" style={{ color: '#0E1726', textDecoration: 'underline' }}>Back to Generator</a>
    </main>
  );
}

