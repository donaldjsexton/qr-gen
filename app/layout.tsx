import './globals.css';

export const metadata = {
  title: 'QR Generator Pro',
  description: 'Professional QR code generator with color customization, logo overlays, and dynamic links. Perfect for businesses and developers.',
  manifest: '/manifest.webmanifest',
  keywords: ['QR code', 'generator', 'logo', 'color', 'dynamic links', 'professional'],
  authors: [{ name: 'QR Generator Pro' }],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0E1726',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' }}>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
          {children}
        </div>
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(()=>{})})}` }} />
      </body>
    </html>
  );
}

