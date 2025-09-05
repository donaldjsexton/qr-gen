'use client';

export type ControlsProps = {
  payload: string; onPayload(v: string): void;
  dark: string; onDark(v: string): void;
  light: string; onLight(v: string): void;
  size: number; onSize(v: number): void;
  margin: number; onMargin(v: number): void;
  ecc: 'L'|'M'|'Q'|'H'; onEcc(v: 'L'|'M'|'Q'|'H'): void;
  rounding: number; onRounding(v: number): void;
  logo: string; onLogo(v: string): void;
};

export default function Controls(p: ControlsProps) {
  return (
    <div className="space-y-6">
      {/* Payload Input */}
      <div className="form-group">
        <label className="form-label">
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Content
        </label>
        <textarea 
          value={p.payload} 
          onChange={e => p.onPayload(e.target.value)} 
          className="form-input min-h-[80px] resize-none"
          placeholder="Enter URL, text, or use payload composers above..."
          rows={3}
        />
        <p className="text-xs text-slate-500 mt-1">{p.payload.length} characters</p>
      </div>

      {/* Color Inputs */}
      <div className="form-group">
        <label className="form-label">
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4 4 4 0 004-4V5z" />
          </svg>
          Colors
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-3">
            <input 
              type="color" 
              value={p.dark} 
              onChange={e => p.onDark(e.target.value)} 
              className="w-12 h-12 rounded-lg border-2 border-slate-300 cursor-pointer"
            />
            <div>
              <p className="text-sm font-medium">Dark</p>
              <p className="text-xs text-slate-500 font-mono">{p.dark}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <input 
              type="color" 
              value={p.light} 
              onChange={e => p.onLight(e.target.value)} 
              className="w-12 h-12 rounded-lg border-2 border-slate-300 cursor-pointer"
            />
            <div>
              <p className="text-sm font-medium">Light</p>
              <p className="text-xs text-slate-500 font-mono">{p.light}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Size & Margin */}
      <div className="grid grid-cols-2 gap-4">
        <div className="form-group">
          <label className="form-label">
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
            Size
          </label>
          <div className="relative">
            <input 
              type="number" 
              value={p.size} 
              min={128} 
              max={2048} 
              step={32}
              onChange={e => p.onSize(Number(e.target.value))} 
              className="form-input pr-12"
            />
            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">px</span>
          </div>
          <input 
            type="range" 
            min={128} 
            max={1024} 
            step={32}
            value={p.size} 
            onChange={e => p.onSize(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            Margin
          </label>
          <div className="relative">
            <input 
              type="number" 
              value={p.margin} 
              min={4} 
              max={32} 
              onChange={e => p.onMargin(Number(e.target.value))} 
              className="form-input pr-20"
            />
            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">modules</span>
          </div>
          <input 
            type="range" 
            min={4} 
            max={16} 
            value={p.margin} 
            onChange={e => p.onMargin(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>
      </div>

      {/* ECC & Rounding */}
      <div className="grid grid-cols-2 gap-4">
        <div className="form-group">
          <label className="form-label">
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Error Correction
          </label>
          <select value={p.ecc} onChange={e => p.onEcc(e.target.value as any)} className="form-select">
            <option value="L">L (Low ~7%)</option>
            <option value="M">M (Medium ~15%)</option>
            <option value="Q">Q (Quartile ~25%)</option>
            <option value="H">H (High ~30%)</option>
          </select>
        </div>
        
        <div className="form-group">
          <label className="form-label">
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            Rounding
          </label>
          <div className="space-y-2">
            <input 
              type="range" 
              min={0} 
              max={1} 
              step={0.01} 
              value={p.rounding} 
              onChange={e => p.onRounding(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>Square</span>
              <span>{Math.round(p.rounding * 100)}%</span>
              <span>Round</span>
            </div>
          </div>
        </div>
      </div>

      {/* Logo Selection */}
      <div className="form-group">
        <label className="form-label">
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Center Logo (Lucide Icons)
        </label>
        <select value={p.logo} onChange={e => p.onLogo(e.target.value)} className="form-select">
          <option value="none">🚫 None</option>
          <option value="link">🔗 Link</option>
          <option value="phone">📞 Phone</option>
          <option value="mail">✉️ Email</option>
          <option value="camera">📷 Camera</option>
        </select>
        {p.logo !== 'none' && (
          <p className="text-xs text-slate-500 mt-1">Logo will auto-add halo ring and bump ECC level</p>
        )}
      </div>
    </div>
  );
}

