'use client';

import { useState } from 'react';
import { DEFAULT_PRESETS } from '@/lib/color/palettes';

type PayloadComposer = {
  name: string;
  icon: string;
  template: () => string;
  fields: { label: string; key: string; placeholder: string; required?: boolean }[];
};

const PAYLOAD_COMPOSERS: PayloadComposer[] = [
  {
    name: 'Wi-Fi',
    icon: '📶',
    template: () => 'WIFI:T:WPA;S:{ssid};P:{password};H:{hidden};;',
    fields: [
      { label: 'Network Name (SSID)', key: 'ssid', placeholder: 'MyNetwork', required: true },
      { label: 'Password', key: 'password', placeholder: 'password123', required: true },
      { label: 'Hidden', key: 'hidden', placeholder: 'false' }
    ]
  },
  {
    name: 'vCard',
    icon: '👤',
    template: () => 'BEGIN:VCARD\nVERSION:3.0\nFN:{name}\nORG:{org}\nTEL:{phone}\nEMAIL:{email}\nURL:{url}\nEND:VCARD',
    fields: [
      { label: 'Full Name', key: 'name', placeholder: 'John Doe', required: true },
      { label: 'Organization', key: 'org', placeholder: 'Company Inc.' },
      { label: 'Phone', key: 'phone', placeholder: '+1234567890' },
      { label: 'Email', key: 'email', placeholder: 'john@example.com' },
      { label: 'Website', key: 'url', placeholder: 'https://example.com' }
    ]
  },
  {
    name: 'Event',
    icon: '📅',
    template: () => 'BEGIN:VEVENT\nSUMMARY:{title}\nDTSTART:{start}\nDTEND:{end}\nLOCATION:{location}\nDESCRIPTION:{desc}\nEND:VEVENT',
    fields: [
      { label: 'Event Title', key: 'title', placeholder: 'Meeting', required: true },
      { label: 'Start (YYYYMMDDTHHMMSS)', key: 'start', placeholder: '20240101T120000', required: true },
      { label: 'End (YYYYMMDDTHHMMSS)', key: 'end', placeholder: '20240101T130000', required: true },
      { label: 'Location', key: 'location', placeholder: 'Conference Room A' },
      { label: 'Description', key: 'desc', placeholder: 'Team meeting' }
    ]
  },
  {
    name: 'Geo',
    icon: '📍',
    template: () => 'geo:{lat},{lng}?q={lat},{lng}({label})',
    fields: [
      { label: 'Latitude', key: 'lat', placeholder: '40.7128', required: true },
      { label: 'Longitude', key: 'lng', placeholder: '-74.0060', required: true },
      { label: 'Label', key: 'label', placeholder: 'New York City' }
    ]
  },
  {
    name: 'SMS',
    icon: '💬',
    template: () => 'sms:{phone}?body={message}',
    fields: [
      { label: 'Phone Number', key: 'phone', placeholder: '+1234567890', required: true },
      { label: 'Message', key: 'message', placeholder: 'Hello!' }
    ]
  },
  {
    name: 'Email',
    icon: '✉️',
    template: () => 'mailto:{email}?subject={subject}&body={body}',
    fields: [
      { label: 'Email', key: 'email', placeholder: 'contact@example.com', required: true },
      { label: 'Subject', key: 'subject', placeholder: 'Hello' },
      { label: 'Body', key: 'body', placeholder: 'Message content' }
    ]
  },
  {
    name: 'Phone',
    icon: '📞',
    template: () => 'tel:{phone}',
    fields: [
      { label: 'Phone Number', key: 'phone', placeholder: '+1234567890', required: true }
    ]
  },
  {
    name: 'URL',
    icon: '🔗',
    template: () => '{url}',
    fields: [
      { label: 'URL', key: 'url', placeholder: 'https://example.com', required: true }
    ]
  }
];

export default function PresetsMenu({ onPick, onPayloadGenerate }: { 
  onPick: (dark: string, light: string) => void; 
  onPayloadGenerate?: (payload: string) => void;
}) {
  const [showComposer, setShowComposer] = useState(false);
  const [activeComposer, setActiveComposer] = useState<PayloadComposer | null>(null);
  const [composerData, setComposerData] = useState<Record<string, string>>({});

  function generatePayload() {
    if (!activeComposer) return;
    let payload = activeComposer.template();
    Object.entries(composerData).forEach(([key, value]) => {
      payload = payload.replace(new RegExp(`{${key}}`, 'g'), value || '');
    });
    onPayloadGenerate?.(payload);
    setShowComposer(false);
    setActiveComposer(null);
    setComposerData({});
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
      {/* Color Presets */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4 4 4 0 004-4V5z" />
          </svg>
          Color Presets
        </h3>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_PRESETS.map(p => (
            <button 
              key={p.name} 
              onClick={() => onPick(p.darkHex, p.lightHex)} 
              className="btn btn-outline btn-sm hover:scale-105 transition-transform"
              title={`${p.darkHex} / ${p.lightHex}`}
            >
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div 
                    className="w-3 h-3 rounded-sm border border-slate-300" 
                    style={{ backgroundColor: p.darkHex }}
                  />
                  <div 
                    className="w-3 h-3 rounded-sm border border-slate-300" 
                    style={{ backgroundColor: p.lightHex }}
                  />
                </div>
                <span className="text-xs font-medium">{p.name}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
      
      {/* Payload Composers */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
          Quick Payload Composers
        </h3>
        <div className="flex flex-wrap gap-2">
          {PAYLOAD_COMPOSERS.map(c => (
            <button 
              key={c.name} 
              onClick={() => { setActiveComposer(c); setShowComposer(true); }} 
              className="btn btn-outline btn-sm hover:scale-105 transition-all hover:bg-blue-50"
              title={`Generate ${c.name} payload`}
            >
              <span className="mr-1">{c.icon}</span>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Composer Modal */}
      {showComposer && activeComposer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                  <span className="mr-2 text-2xl">{activeComposer.icon}</span>
                  {activeComposer.name} Composer
                </h3>
                <button 
                  onClick={() => { setShowComposer(false); setActiveComposer(null); setComposerData({}); }}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                {activeComposer.fields.map(field => (
                  <div key={field.key} className="form-group">
                    <label className="form-label">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      value={composerData[field.key] || ''}
                      onChange={e => setComposerData({ ...composerData, [field.key]: e.target.value })}
                      placeholder={field.placeholder}
                      className="form-input"
                      required={field.required}
                    />
                  </div>
                ))}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  onClick={() => { setShowComposer(false); setActiveComposer(null); setComposerData({}); }}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button 
                  onClick={generatePayload} 
                  className="btn btn-secondary"
                  disabled={activeComposer.fields.some(f => f.required && !composerData[f.key])}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Generate Payload
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

