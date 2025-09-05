# QR Generator Pro

🚀 **Professional QR code generator** with advanced customization, built on Next.js 15 and deployed on Vercel.

![QR Generator Pro](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=flat-square&logo=typescript)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-black?style=flat-square&logo=vercel)

## ✨ Features

### 🎨 **Advanced Customization**
- **Color-safe palettes** - WCAG contrast compliance with auto-nudging
- **Vector customization** - Module morphing, silhouette frames, uploaded logos
- **Live threshold preview** - Real-time bitmap-to-vector conversion
- **Lucide icon overlays** - Auto-halo and ECC bump for scanability

### 🔗 **Dynamic Links & Analytics**
- **Short link generation** - `/api/r/[slug]` with KV hot-path redirects
- **Scan analytics** - Postgres logging with user agent, device, location
- **Dashboard** - View hits, last scan times, and link management

### 🏭 **Production Ready**
- **Batch export** - CSV → ZIP with SVG/PNG/WebP at 300 DPI
- **PWA support** - Offline QR generation with service worker caching  
- **Print preview** - Avery label layouts with quiet-zone guides
- **Server-side rendering** - Sharp-powered PNG/WebP with pixel-perfect alignment

### 🛡️ **Quality Guardrails**
- **Scheme allowlist** - https, mailto, tel, sms, wifi, geo, bitcoin
- **ECC auto-bump** - Logo presence, low contrast, high density triggers
- **Module size enforcement** - ≥0.9mm @ 300 DPI with blocking/suggestions
- **Quiet zone protection** - ≥4 modules, auto-expansion for silhouettes
- **Overlay budget** - 12% area limit with validation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Vercel account (for KV & Postgres)

### Environment Variables
```bash
# Vercel KV
KV_REST_API_URL=https://...
KV_REST_API_TOKEN=...
KV_URL=redis://...

# Vercel Postgres  
POSTGRES_URL=postgres://...
POSTGRES_PRISMA_URL=postgres://...

# App Config
APP_BASE_URL=https://qr.yourdomain.com
```

### Installation & Development
```bash
# Clone and install
git clone https://github.com/donaldjsexton/qr-gen.git
cd qr-gen
npm install

# Seed database (run once)
npm run seed

# Start development server
npm run dev
```

### Deployment
```bash
# Deploy to Vercel
vercel --prod
```

## 📊 API Reference

### `POST /api/shortlink`
Create or update a short link:
```json
{
  "slug": "my-link",
  "target": "https://example.com", 
  "enabled": true,
  "tags": ["campaign", "social"]
}
```

### `GET /api/r/[slug]`
Edge redirect with analytics:
- 302 redirect to target URL
- Increments KV hit counters
- Logs scan event to Postgres

### `POST /api/batch`  
Batch QR generation:
```json
{
  "rows": [
    {
      "payload": "https://example.com",
      "filename": "example-qr",
      "ecc": "M",
      "size": 512,
      "dark": "#0E1726",
      "light": "#F3F5F9"
    }
  ],
  "export": "svg|png|webp|both"
}
```

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 15 App Router, TypeScript, Tailwind CSS
- **Backend**: Edge runtime, Vercel KV, Vercel Postgres
- **QR Engine**: qrcode-generator with SVG-first rendering
- **Image Processing**: Sharp for server-side PNG/WebP conversion
- **Vectorization**: Custom contour tracing with WASM-ready architecture

### Data Flow
```
User Input → QR Generation → SVG Rendering → Export (SVG/PNG/WebP)
     ↓              ↓              ↓              ↓
Validation → Guardrail Checks → Logo Overlay → File Download
```

### Database Schema
```sql
-- Short links with analytics
short_links(id, slug, target, enabled, tags[], created_at, updated_at)
scan_events(id, slug, ts, ua_family, device_type, country, ip_hash, ref)

-- Customization presets  
brand_presets(id, name, dark_hex, light_hex, module_style, ...)
assets(id, kind, name, svg, created_at)

-- Batch processing
export_jobs(id, status, rows, result_url, created_at, finished_at)
```

## 🎯 Payload Composers

Built-in composers for common QR use cases:
- **📶 Wi-Fi** - Network credentials with WPA/WEP support
- **👤 vCard** - Contact information (name, phone, email, org)
- **📅 Event** - Calendar events with location and description  
- **📍 Geo** - GPS coordinates with optional labels
- **💬 SMS** - Pre-filled text messages
- **✉️ Email** - Mailto links with subject and body
- **📞 Phone** - Tel links for direct dialing
- **🔗 URL** - Standard web links

## 🔧 Advanced Features

### Vector Customization
- **Module morphing**: square, rounded, circle, custom SVG paths
- **Silhouette frames**: Custom outer clipPath shapes
- **Logo uploads**: PNG/JPG → SVG vectorization with live preview
- **Adaptive backoff**: Density-based complexity reduction

### Print Integration  
- **Avery label support**: 5160, 5161, 5163 formats
- **Quiet zone guides**: Visual spacing indicators
- **Scale preview**: 1:4 sheet layout with accurate positioning

### PWA Capabilities
- **Offline generation**: Cached UI and QR libs
- **Service worker**: Precaching with network-first fallback
- **Installable**: Full PWA manifest with icons

## 📈 Performance

- **Bundle size**: Lazy-loaded components, minimal initial JS
- **Edge computing**: Sub-100ms redirects via Vercel Edge Runtime
- **Caching**: KV hot-path with Postgres analytics
- **Image optimization**: Sharp with pixel-perfect 300 DPI output

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [qrcode-generator](https://github.com/davidshimjs/qrcodejs) - Core QR encoding
- [Sharp](https://sharp.pixelplumbing.com/) - High-performance image processing  
- [Vercel](https://vercel.com/) - Edge computing and database infrastructure
- [Lucide](https://lucide.dev/) - Beautiful icon library

---

**Built with ❤️ using Next.js 15, TypeScript, and Vercel**

