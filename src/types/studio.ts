export type AspectRatio = '4:3' | '16:9' | '1:1' | '3:2';

export type EffectPresetId =
  | 'natural-ccd'
  | 'aero-bloom'
  | 'aqua-gloss'
  | 'y2k-cyber'
  | 'vista-horizon'
  | 'webcam-2003'
  | 'dreamy-bubble'
  | 'emerald-meadow'
  | 'frutiger-prism'
  | 'crt-halftone';

export type FrameStyleId =
  | 'none'
  | 'viewfinder-2004'
  | 'aero-glass'
  | 'y2k-pixel'
  | 'ms-paint-98'
  | 'notepad-y2k'
  | 'polaroid-2005';

export interface ColorAdjustments {
  brightness: number; // -50 to +50 (default 0)
  contrast: number;   // -50 to +50 (default 0)
  saturation: number; // -80 to +80 (default 0)
  warmth: number;     // -50 to +50 (default 0)
  bloom: number;      // 0 to 100 (default 15)
  vignette: number;   // 0 to 100 (default 10)
  scanlines: number;  // 0 to 100 (default 0)
}

export type StickerId =
  | 'goldfish-3d'
  | 'goldfish-bubble'
  | 'aero-globe'
  | 'aero-start-btn'
  | 'y2k-cool'
  | 'y2k-bang'
  | 'pixel-star'
  | 'halftone-star'
  | 'win-error-x'
  | 'paint-toolbar'
  | 'aero-bubble'
  | 'aqua-star'
  | 'y2k-butterfly'
  | 'aero-leaf'
  | 'chrome-heart'
  | 'cd-disc'
  | 'sparkle-burst'
  | 'pixel-cam'
  | 'rainbow-arc'
  | 'sunburst-orb';

export type TextFontStyle = 'pixel' | 'lcd' | 'classic' | 'bold-y2k';

export interface OverlayLayer {
  id: string;
  kind: 'sticker' | 'text';
  x: number; // normalized 0..1 relative to frame width
  y: number; // normalized 0..1 relative to frame height
  scale: number; // 0.3..3.0
  rotation: number; // degrees -180..180
  opacity: number; // 0.2..1
  stickerId?: StickerId;
  text?: string;
  textColor?: string;
  textStroke?: string;
  fontStyle?: TextFontStyle;
}

export type WebcamStatus = 'requesting' | 'active' | 'denied' | 'unavailable';

export type CameraQualityPreset = 'standard' | 'hd' | 'fullhd';

export interface CameraSource {
  facingMode: 'user' | 'environment';
  deviceId?: string;
  label: string;
  quality: CameraQualityPreset;
}

export interface CaptureSettings {
  aspectRatio: AspectRatio;
  timerSeconds: 0 | 3 | 10;
  flashEnabled: boolean;
  mirror: boolean;
  zoom: number; // 1.0 to 3.0
  dateStamp: boolean;
  showGrid: boolean;
}

export type ShutterSoundStyle = 'aero-chime' | 'dslr-crisp' | 'cybershot-04';

export interface AppPreferences {
  shutterSound: boolean;
  shutterStyle: ShutterSoundStyle;
  countdownBeep: boolean;
  showWallpaperBubbles: boolean;
  defaultExportFormat: 'png' | 'jpeg';
  jpegQuality: number; // 0.6..1.0
}

export interface CapturedPhoto {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: number;
  width: number;
  height: number;
  aspectRatio: AspectRatio;
  presetId: EffectPresetId;
  sourceLabel: string;
}

export type DialogId =
  | 'camera-permission'
  | 'webcam-select'
  | 'image-import'
  | 'save-export'
  | 'effect-picker'
  | 'app-settings'
  | 'gallery'
  | 'credits'
  | 'about'
  | null;

export type RightTabId = 'presets' | 'color' | 'stickers' | 'layers';
export type MobileTabId = 'cam' | 'fx' | 'roll';
