import type { StickerId, TextFontStyle } from '../types/studio';

export interface StickerDefinition {
  id: StickerId;
  name: string;
  category: 'Aero' | 'Y2K' | 'Retro';
}

export const STICKER_LIBRARY: StickerDefinition[] = [
  { id: 'goldfish-3d', name: 'Aero Goldfish', category: 'Aero' },
  { id: 'goldfish-bubble', name: 'Bubble Fish Orb', category: 'Aero' },
  { id: 'aero-globe', name: 'Aero Globe', category: 'Aero' },
  { id: 'aero-start-btn', name: 'Start Button', category: 'Aero' },
  { id: 'y2k-cool', name: 'COOL Sticker', category: 'Y2K' },
  { id: 'y2k-bang', name: '!!! Alert', category: 'Y2K' },
  { id: 'pixel-star', name: 'Pixel Stars', category: 'Retro' },
  { id: 'halftone-star', name: 'Halftone Star', category: 'Y2K' },
  { id: 'win-error-x', name: 'Red X Orb', category: 'Retro' },
  { id: 'paint-toolbar', name: 'Paint Tools', category: 'Retro' },
  { id: 'aero-bubble', name: 'Glossy Bubble', category: 'Aero' },
  { id: 'aqua-star', name: 'Aqua Star', category: 'Aero' },
  { id: 'y2k-butterfly', name: 'Sky Butterfly', category: 'Y2K' },
  { id: 'aero-leaf', name: 'Fresh Leaf', category: 'Aero' },
  { id: 'chrome-heart', name: 'Chrome Heart', category: 'Y2K' },
  { id: 'cd-disc', name: 'CD-ROM Disc', category: 'Retro' },
  { id: 'sparkle-burst', name: '4-Point Glint', category: 'Y2K' },
  { id: 'pixel-cam', name: 'Pixel Camera', category: 'Retro' },
  { id: 'rainbow-arc', name: 'Aero Rainbow', category: 'Aero' },
  { id: 'sunburst-orb', name: 'Sun Orb', category: 'Aero' },
];

export const TEXT_FONT_OPTIONS: { id: TextFontStyle; label: string; cssFamily: string }[] = [
  { id: 'bold-y2k', label: 'Y2K Rounded', cssFamily: 'Tahoma, Verdana, sans-serif' },
  { id: 'pixel', label: 'Pixel Display', cssFamily: '"Silkscreen", monospace' },
  { id: 'lcd', label: 'LCD Timestamp', cssFamily: '"VT323", monospace' },
  { id: 'classic', label: 'Classic Sans', cssFamily: 'Verdana, Arial, sans-serif' },
];

export const DESKTOP_WALLPAPER_URL = '/src/assets/images/desktop_aero_sky_1797198640676.jpg';
