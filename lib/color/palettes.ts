export type ColorPreset = {
  name: string;
  darkHex: string;
  lightHex: string;
};

export const DEFAULT_PRESETS: ColorPreset[] = [
  { name: 'Midnight Air', darkHex: '#0E1726', lightHex: '#F3F5F9' },
  { name: 'Indigo Plum', darkHex: '#4A185B', lightHex: '#FAFAFC' },
  { name: 'Teal Pine', darkHex: '#0F4D4F', lightHex: '#F1FBFB' }
];

export function getInitialPreset(): ColorPreset {
  return DEFAULT_PRESETS[0];
}

