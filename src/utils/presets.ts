import type {
  AspectRatio,
  ColorAdjustments,
  EffectPresetId,
  FrameStyleId,
  OverlayLayer,
} from '../types/studio';

export interface EffectPreset {
  id: EffectPresetId;
  name: string;
  shortName: string;
  description: string;
  swatchGradient: string;
  baseFilter: {
    brightness: number; // multiplier around 1.0
    contrast: number;
    saturate: number;
    sepia: number;
    hueRotate: number; // degrees
  };
  tintOverlay?: string; // CSS rgba
  defaultBloom: number;
  defaultVignette: number;
  defaultScanlines: number;
}

export const DEFAULT_ADJUSTMENTS: ColorAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
  bloom: 12,
  vignette: 8,
  scanlines: 0,
};

export const EFFECT_PRESETS: EffectPreset[] = [
  {
    id: 'natural-ccd',
    name: 'Natural CCD',
    shortName: 'CCD 04',
    description: 'Clean 2004 compact digital sensor color with gentle highlight roll-off.',
    swatchGradient: 'linear-gradient(135deg, #6ec3ff 0%, #c8e7ff 50%, #7cdba8 100%)',
    baseFilter: { brightness: 1.02, contrast: 1.04, saturate: 1.08, sepia: 0.04, hueRotate: 0 },
    defaultBloom: 10,
    defaultVignette: 8,
    defaultScanlines: 0,
  },
  {
    id: 'aero-bloom',
    name: 'Aero Bloom',
    shortName: 'Aero',
    description: 'Luminous sky-blue highlights, dreamy specular bloom, and vivid aqua clarity.',
    swatchGradient: 'linear-gradient(135deg, #0088ff 0%, #44d4ff 55%, #b8f5ff 100%)',
    baseFilter: { brightness: 1.06, contrast: 1.08, saturate: 1.24, sepia: 0, hueRotate: -4 },
    tintOverlay: 'rgba(65, 185, 255, 0.11)',
    defaultBloom: 45,
    defaultVignette: 6,
    defaultScanlines: 0,
  },
  {
    id: 'aqua-gloss',
    name: 'Aqua Gloss',
    shortName: 'Aqua',
    description: 'Cool glass-cyan cast with crisp midtones and water-reflection shimmer.',
    swatchGradient: 'linear-gradient(135deg, #0ea5e9 0%, #2dd4bf 60%, #e0f9ff 100%)',
    baseFilter: { brightness: 1.05, contrast: 1.12, saturate: 1.18, sepia: 0, hueRotate: 8 },
    tintOverlay: 'rgba(45, 212, 191, 0.14)',
    defaultBloom: 32,
    defaultVignette: 12,
    defaultScanlines: 0,
  },
  {
    id: 'y2k-cyber',
    name: 'Y2K Cyber',
    shortName: 'Y2K',
    description: 'High-contrast metallic cool tones with crisp digital sensor edge.',
    swatchGradient: 'linear-gradient(135deg, #2563eb 0%, #7dd3fc 50%, #e2e8f0 100%)',
    baseFilter: { brightness: 1.0, contrast: 1.22, saturate: 1.28, sepia: 0, hueRotate: -10 },
    tintOverlay: 'rgba(56, 132, 255, 0.14)',
    defaultBloom: 24,
    defaultVignette: 22,
    defaultScanlines: 18,
  },
  {
    id: 'vista-horizon',
    name: 'Vista Horizon',
    shortName: 'Vista',
    description: 'Bright afternoon sky saturation with warm sunlit meadow greens.',
    swatchGradient: 'linear-gradient(135deg, #1d9bf0 0%, #5ce1a2 65%, #fef08a 100%)',
    baseFilter: { brightness: 1.07, contrast: 1.08, saturate: 1.32, sepia: 0.06, hueRotate: 4 },
    tintOverlay: 'rgba(130, 225, 255, 0.08)',
    defaultBloom: 28,
    defaultVignette: 5,
    defaultScanlines: 0,
  },
  {
    id: 'webcam-2003',
    name: '2003 Webcam',
    shortName: 'Cam03',
    description: 'Nostalgic USB desktop cam texture with mild scanlines and cozy warmth.',
    swatchGradient: 'linear-gradient(135deg, #64748b 0%, #94a3b8 50%, #cbd5e1 100%)',
    baseFilter: { brightness: 0.98, contrast: 1.16, saturate: 0.88, sepia: 0.18, hueRotate: -3 },
    tintOverlay: 'rgba(180, 200, 225, 0.10)',
    defaultBloom: 18,
    defaultVignette: 34,
    defaultScanlines: 45,
  },
  {
    id: 'dreamy-bubble',
    name: 'Dreamy Bubble',
    shortName: 'Dream',
    description: 'Soft pearlescent glow with lifted shadows and pastel sky highlights.',
    swatchGradient: 'linear-gradient(135deg, #93c5fd 0%, #a5f3fc 50%, #fde68a 100%)',
    baseFilter: { brightness: 1.1, contrast: 0.95, saturate: 1.15, sepia: 0.08, hueRotate: 6 },
    tintOverlay: 'rgba(190, 235, 255, 0.16)',
    defaultBloom: 62,
    defaultVignette: 14,
    defaultScanlines: 0,
  },
  {
    id: 'emerald-meadow',
    name: 'Emerald Meadow',
    shortName: 'Meadow',
    description: 'Rich botanical greens and crisp cerulean sky contrast.',
    swatchGradient: 'linear-gradient(135deg, #10b981 0%, #34d399 45%, #38bdf8 100%)',
    baseFilter: { brightness: 1.03, contrast: 1.1, saturate: 1.26, sepia: 0.02, hueRotate: 10 },
    tintOverlay: 'rgba(16, 185, 129, 0.10)',
    defaultBloom: 22,
    defaultVignette: 10,
    defaultScanlines: 0,
  },
  {
    id: 'frutiger-prism',
    name: 'Frutiger Prism',
    shortName: 'Prism',
    description: 'Sunlit wide-angle rainbow lens flare with vivid 2005 aqua-green punch.',
    swatchGradient: 'linear-gradient(135deg, #2563eb 0%, #38bdf8 35%, #facc15 65%, #22c55e 100%)',
    baseFilter: { brightness: 1.08, contrast: 1.15, saturate: 1.38, sepia: 0, hueRotate: -2 },
    tintOverlay: 'rgba(56, 189, 248, 0.12)',
    defaultBloom: 56,
    defaultVignette: 12,
    defaultScanlines: 28,
  },
  {
    id: 'crt-halftone',
    name: 'CRT Monitor 04',
    shortName: 'CRT 04',
    description: 'Tactile LCD/CRT subpixel scanline texture with vibrant cool cyan cast.',
    swatchGradient: 'linear-gradient(135deg, #1e40af 0%, #0ea5e9 55%, #cbd5e1 100%)',
    baseFilter: { brightness: 1.01, contrast: 1.24, saturate: 1.2, sepia: 0, hueRotate: -6 },
    tintOverlay: 'rgba(37, 99, 235, 0.12)',
    defaultBloom: 26,
    defaultVignette: 26,
    defaultScanlines: 78,
  },
];

export const FRAME_STYLES: { id: FrameStyleId; name: string; description: string }[] = [
  { id: 'none', name: 'No Frame', description: 'Clean full-bleed digital capture' },
  { id: 'ms-paint-98', name: 'MS Paint 98', description: 'Classic Paint window, toolbox & swatch bar' },
  { id: 'notepad-y2k', name: 'Notepad Window', description: 'Retro Untitled - Notepad frame' },
  { id: 'viewfinder-2004', name: '2004 Viewfinder', description: 'LCD focus brackets & corner marks' },
  { id: 'aero-glass', name: 'Aero Glass', description: 'Translucent icy-blue bevel border' },
  { id: 'y2k-pixel', name: 'Y2K Pixel Win', description: 'Classic 98 window border around shot' },
  { id: 'polaroid-2005', name: 'Aero Snapshot', description: 'Glossy white snapshot card border' },
];

export function getPresetById(id: EffectPresetId): EffectPreset {
  return EFFECT_PRESETS.find((p) => p.id === id) ?? EFFECT_PRESETS[0];
}

export function clampAdjustment(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function buildCssFilterString(
  presetId: EffectPresetId,
  adjustments: ColorAdjustments
): string {
  const preset = getPresetById(presetId);
  const b = clampAdjustment(preset.baseFilter.brightness + adjustments.brightness / 100, 0.4, 1.8);
  const c = clampAdjustment(preset.baseFilter.contrast + adjustments.contrast / 100, 0.4, 2.0);
  const s = clampAdjustment(preset.baseFilter.saturate + adjustments.saturation / 100, 0, 2.5);
  const sepia = clampAdjustment(
    preset.baseFilter.sepia + (adjustments.warmth > 0 ? adjustments.warmth / 120 : 0),
    0,
    1
  );
  const hue = preset.baseFilter.hueRotate + (adjustments.warmth < 0 ? adjustments.warmth * 0.6 : 0);

  return [
    `brightness(${b.toFixed(2)})`,
    `contrast(${c.toFixed(2)})`,
    `saturate(${s.toFixed(2)})`,
    `sepia(${sepia.toFixed(2)})`,
    `hue-rotate(${hue.toFixed(1)}deg)`,
  ].join(' ');
}

export function computeTargetDimensions(
  aspectRatio: AspectRatio,
  scaleFactor = 1
): { width: number; height: number } {
  const baseMap: Record<AspectRatio, { width: number; height: number }> = {
    '4:3': { width: 800, height: 600 },
    '16:9': { width: 960, height: 540 },
    '1:1': { width: 720, height: 720 },
    '3:2': { width: 900, height: 600 },
  };
  const base = baseMap[aspectRatio] ?? baseMap['4:3'];
  const factor = clampAdjustment(scaleFactor, 0.5, 2.5);
  return {
    width: Math.round(base.width * factor),
    height: Math.round(base.height * factor),
  };
}

export function formatRetroDateStamp(timestamp: number): string {
  const d = new Date(timestamp);
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `'${yy} ${mm} ${dd}`;
}

export function formatRetroDateTimeStamp(timestamp: number): string {
  const d = new Date(timestamp);
  const datePart = formatRetroDateStamp(timestamp);
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${datePart} ${hh}:${min}:${ss}`;
}

export function moveLayerOrder(
  layers: OverlayLayer[],
  layerId: string,
  direction: 'up' | 'down'
): OverlayLayer[] {
  const idx = layers.findIndex((l) => l.id === layerId);
  if (idx === -1) return layers;
  const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
  if (targetIdx < 0 || targetIdx >= layers.length) return layers;
  const copy = [...layers];
  const [moved] = copy.splice(idx, 1);
  copy.splice(targetIdx, 0, moved);
  return copy;
}

export function buildExportFilename(title: string, format: 'png' | 'jpeg'): string {
  const safe = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const stem = safe || 'aerocam_photo';
  return `${stem}.${format === 'jpeg' ? 'jpg' : 'png'}`;
}

export function normalizeRotationDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  let wrapped = ((deg + 180) % 360 + 360) % 360 - 180;
  if (Object.is(wrapped, -0) || wrapped === -180) {
    wrapped = wrapped === -180 ? 180 : 0;
  }
  return Math.round(wrapped);
}

export function computeLayerRotationFromPointer(
  centerX: number,
  centerY: number,
  pointerX: number,
  pointerY: number
): number {
  const dx = pointerX - centerX;
  const dy = pointerY - centerY;
  if (Math.hypot(dx, dy) < 1) return 0;
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return normalizeRotationDeg(deg);
}

export function computeLayerScaleFromPointer(
  centerX: number,
  centerY: number,
  pointerX: number,
  pointerY: number,
  baseCornerDist: number,
  minScale = 0.3,
  maxScale = 3.0
): number {
  const safeBase = Math.max(12, baseCornerDist);
  const dist = Math.hypot(pointerX - centerX, pointerY - centerY);
  const raw = dist / safeBase;
  const clamped = clampAdjustment(raw, minScale, maxScale);
  return Math.round(clamped * 100) / 100;
}
