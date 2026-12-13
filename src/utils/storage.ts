import type { AppPreferences, CapturedPhoto, CaptureSettings } from '../types/studio';

const PHOTOS_KEY = 'aerocam_studio_photos_v2';
const SETTINGS_KEY = 'aerocam_studio_settings_v2';
const PREFS_KEY = 'aerocam_studio_prefs_v2';

export const DEFAULT_CAPTURE_SETTINGS: CaptureSettings = {
  aspectRatio: '4:3',
  timerSeconds: 0,
  flashEnabled: false,
  mirror: true,
  zoom: 1,
  dateStamp: true,
  showGrid: false,
};

export const DEFAULT_PREFERENCES: AppPreferences = {
  shutterSound: true,
  shutterStyle: 'aero-chime',
  countdownBeep: true,
  showWallpaperBubbles: true,
  defaultExportFormat: 'png',
  jpegQuality: 0.92,
};

export function loadSavedPhotos(): CapturedPhoto[] {
  try {
    const raw = localStorage.getItem(PHOTOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePhotosToStorage(photos: CapturedPhoto[]): boolean {
  try {
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos));
    return true;
  } catch {
    try {
      const trimmed = photos.slice(0, Math.max(1, photos.length - 3));
      localStorage.setItem(PHOTOS_KEY, JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  }
}

export function loadCaptureSettings(): CaptureSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_CAPTURE_SETTINGS;
    return { ...DEFAULT_CAPTURE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CAPTURE_SETTINGS;
  }
}

export function saveCaptureSettings(settings: CaptureSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function loadAppPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function saveAppPreferences(prefs: AppPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}
