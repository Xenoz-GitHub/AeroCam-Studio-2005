import React, { useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Download,
  FolderOpen,
  Monitor,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import type {
  AppPreferences,
  CameraQualityPreset,
  CameraSource,
  CapturedPhoto,
  CaptureSettings,
  DialogId,
  EffectPresetId,
  ShutterSoundStyle,
  WebcamStatus,
} from '../types/studio';
import {
  EFFECT_PRESETS,
  buildExportFilename,
  computeTargetDimensions,
  formatRetroDateStamp,
} from '../utils/presets';
import { playRetroShutterSound } from '../utils/sound';
import { RetroDialog } from './RetroDialog';

interface DialogsProps {
  activeDialog: DialogId;
  onClose: () => void;
  // Camera / Source
  cameraSource: CameraSource;
  webcamStatus: WebcamStatus;
  availableDevices: MediaDeviceInfo[];
  webcamStatusMsg: string | null;
  onRequestWebcam: (opts?: {
    deviceId?: string;
    facingMode?: 'user' | 'environment';
    quality?: CameraQualityPreset;
  }) => Promise<void>;
  // Import
  onImportImage: (dataUrl: string, title: string) => void;
  // Export / Save
  captureSettings: CaptureSettings;
  onExportCurrent: (opts: {
    title: string;
    format: 'png' | 'jpeg';
    jpegQuality: number;
    scaleFactor: number;
    saveToRoll: boolean;
    downloadToDisk: boolean;
  }) => Promise<void>;
  // Presets
  activePresetId: EffectPresetId;
  onSelectPreset: (id: EffectPresetId) => void;
  // Preferences
  preferences: AppPreferences;
  onUpdatePreferences: (next: AppPreferences) => void;
  onClearRoll: () => void;
  // Gallery
  photos: CapturedPhoto[];
  onOpenPhotoInEditor: (photo: CapturedPhoto) => void;
  onDeletePhoto: (id: string) => void;
  onDownloadPhoto: (photo: CapturedPhoto) => void;
}

export const StudioDialogs: React.FC<DialogsProps> = ({
  activeDialog,
  onClose,
  cameraSource,
  webcamStatus,
  availableDevices,
  webcamStatusMsg,
  onRequestWebcam,
  onImportImage,
  captureSettings,
  onExportCurrent,
  activePresetId,
  onSelectPreset,
  preferences,
  onUpdatePreferences,
  onClearRoll,
  photos,
  onOpenPhotoInEditor,
  onDeletePhoto,
  onDownloadPhoto,
}) => {
  const [exportTitle, setExportTitle] = useState('AeroCam_Shot');
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>(preferences.defaultExportFormat);
  const [exportScale, setExportScale] = useState<number>(1);
  const [exportQuality, setExportQuality] = useState<number>(preferences.jpegQuality);
  const [exportBusy, setExportBusy] = useState(false);

  const [gallerySearch, setGallerySearch] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  if (!activeDialog) return null;

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImportError('Please select a valid PNG, JPEG, GIF, or WebP image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportError(null);
        onImportImage(reader.result, file.name.replace(/\.[^/.]+$/, ''));
        onClose();
      }
    };
    reader.onerror = () => setImportError('Unable to read the selected image file.');
    reader.readAsDataURL(file);
  };

  if (activeDialog === 'camera-permission' || activeDialog === 'webcam-select') {
    return (
      <RetroDialog
        title={activeDialog === 'camera-permission' ? 'Live Camera & Device Setup' : 'Select Video Capture Device'}
        icon={<Camera className="w-4 h-4 text-white" />}
        onClose={onClose}
      >
        <div className="space-y-3 text-xs">
          <div className="win-bevel-in p-3 bg-white flex items-start gap-3">
            <div className="aero-gloss-btn w-10 h-10 rounded-full flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-[13px] text-[#0f1c2e]">
                Real-Time Live Webcam Stream ({webcamStatus.toUpperCase()})
              </p>
              <p className="text-[#3f4b5b] mt-1 leading-relaxed">
                Select a connected webcam, toggle front/rear camera lens, or adjust live capture stream quality.
              </p>
            </div>
          </div>

          {webcamStatusMsg && (
            <div className="win-well p-2 text-[#8a2315] font-medium">
              {webcamStatusMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="font-bold text-[#143d78]">Camera Lens &amp; Refresh</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onRequestWebcam({ facingMode: 'user' })}
                className={`win-btn px-3 py-2 font-bold flex items-center gap-1.5 ${
                  cameraSource.facingMode === 'user' && webcamStatus === 'active' ? 'win-btn-active-blue' : ''
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                Front Camera
              </button>
              <button
                type="button"
                onClick={() => onRequestWebcam({ facingMode: 'environment' })}
                className={`win-btn px-3 py-2 font-bold flex items-center gap-1.5 ${
                  cameraSource.facingMode === 'environment' && webcamStatus === 'active' ? 'win-btn-active-blue' : ''
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Rear Camera
              </button>
              <button
                type="button"
                onClick={() => onRequestWebcam()}
                className="aero-gloss-btn px-3 py-2 font-bold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reconnect Stream
              </button>
            </div>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-[#b8c4d4]">
            <div className="font-bold text-[#143d78]">Stream Quality</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'standard', label: '480p Classic' },
                  { id: 'hd', label: '720p HD' },
                  { id: 'fullhd', label: '1080p Crisp' },
                ] as const
              ).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onRequestWebcam({ quality: q.id })}
                  className={`win-btn py-1.5 font-bold ${
                    cameraSource.quality === q.id ? 'win-btn-active-blue' : ''
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {availableDevices.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-[#b8c4d4]">
              <div className="font-bold text-[#143d78]">Detected Hardware Cameras</div>
              <div className="flex flex-wrap gap-1.5">
                {availableDevices.map((dev, i) => (
                  <button
                    key={dev.deviceId || i}
                    type="button"
                    onClick={() => onRequestWebcam({ deviceId: dev.deviceId })}
                    className={`win-btn px-3 py-1.5 font-medium ${
                      cameraSource.deviceId === dev.deviceId ? 'win-btn-active-blue' : ''
                    }`}
                  >
                    {dev.label || `Camera #${i + 1}`}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button type="button" onClick={onClose} className="win-btn px-4 py-1.5 font-bold">
              Done
            </button>
          </div>
        </div>
      </RetroDialog>
    );
  }

  if (activeDialog === 'image-import') {
    return (
      <RetroDialog
        title="Import Photograph into Studio"
        icon={<FolderOpen className="w-4 h-4 text-white" />}
        onClose={onClose}
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#2c3849]">
            Open any photo from your computer or phone to apply Frutiger Aero color presets, quality adjustments, Y2K stickers, text overlays, and retro frames.
          </p>
          <label
            className="win-bevel-in flex flex-col items-center justify-center gap-2 p-6 bg-white cursor-pointer hover:bg-[#f4f9ff]"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileUpload(e.dataTransfer.files?.[0]);
            }}
          >
            <Upload className="w-8 h-8 text-[#1a66c7]" />
            <span className="font-bold text-[13px] text-[#143d78]">
              Click to Browse Files or Drop Image Here
            </span>
            <span className="text-[11px] text-[#5c6b7e]">Supports PNG, JPG, GIF, WebP</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
          </label>
          {importError && <div className="win-well p-2 text-[#9b1c1c] font-bold">{importError}</div>}
          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="win-btn px-4 py-1.5 font-bold">
              Cancel
            </button>
          </div>
        </div>
      </RetroDialog>
    );
  }

  if (activeDialog === 'save-export') {
    const dims = computeTargetDimensions(captureSettings.aspectRatio, exportScale);
    return (
      <RetroDialog
        title="Save Photograph & Export Settings"
        icon={<Save className="w-4 h-4 text-white" />}
        onClose={onClose}
      >
        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label htmlFor="export-filename-input" className="font-bold block">
              File Name
            </label>
            <input
              id="export-filename-input"
              type="text"
              value={exportTitle}
              onChange={(e) => setExportTitle(e.target.value)}
              className="win-bevel-in w-full px-2.5 py-1.5 text-xs bg-white"
            />
            <div className="text-[11px] text-[#4d5a6b]">
              Output: <span className="font-bold">{buildExportFilename(exportTitle, exportFormat)}</span> ({dims.width}×{dims.height} px)
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="font-bold">File Format</div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setExportFormat('png')}
                  className={`win-btn flex-1 py-1.5 font-bold ${
                    exportFormat === 'png' ? 'win-btn-active-blue' : ''
                  }`}
                >
                  PNG Lossless
                </button>
                <button
                  type="button"
                  onClick={() => setExportFormat('jpeg')}
                  className={`win-btn flex-1 py-1.5 font-bold ${
                    exportFormat === 'jpeg' ? 'win-btn-active-blue' : ''
                  }`}
                >
                  JPEG Photo
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="font-bold">Resolution Scale</div>
              <div className="flex gap-1.5">
                {[1, 1.5, 2].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setExportScale(s)}
                    className={`win-btn flex-1 py-1.5 font-bold tabular-nums ${
                      exportScale === s ? 'win-btn-active-blue' : ''
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {exportFormat === 'jpeg' && (
            <div className="space-y-1">
              <div className="flex justify-between font-bold">
                <span>JPEG Compression Quality</span>
                <span className="tabular-nums">{Math.round(exportQuality * 100)}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                value={Math.round(exportQuality * 100)}
                onChange={(e) => setExportQuality(Number(e.target.value) / 100)}
                className="retro-slider"
              />
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#b8c4d4]">
            <button type="button" onClick={onClose} className="win-btn px-3 py-1.5 font-bold">
              Cancel
            </button>
            <button
              type="button"
              disabled={exportBusy}
              onClick={async () => {
                setExportBusy(true);
                try {
                  await onExportCurrent({
                    title: exportTitle,
                    format: exportFormat,
                    jpegQuality: exportQuality,
                    scaleFactor: exportScale,
                    saveToRoll: true,
                    downloadToDisk: false,
                  });
                  onClose();
                } finally {
                  setExportBusy(false);
                }
              }}
              className="win-btn px-3 py-1.5 font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              Save to Camera Roll
            </button>
            <button
              type="button"
              disabled={exportBusy}
              onClick={async () => {
                setExportBusy(true);
                try {
                  await onExportCurrent({
                    title: exportTitle,
                    format: exportFormat,
                    jpegQuality: exportQuality,
                    scaleFactor: exportScale,
                    saveToRoll: true,
                    downloadToDisk: true,
                  });
                  onClose();
                } finally {
                  setExportBusy(false);
                }
              }}
              className="aero-gloss-btn px-4 py-1.5 font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Save &amp; Download
            </button>
          </div>
        </div>
      </RetroDialog>
    );
  }

  if (activeDialog === 'effect-picker') {
    return (
      <RetroDialog
        title="AeroCam Effect Preset Browser"
        icon={<Sparkles className="w-4 h-4 text-white" />}
        onClose={onClose}
        widthClass="max-w-2xl"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          {EFFECT_PRESETS.map((preset) => {
            const active = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onSelectPreset(preset.id);
                  onClose();
                }}
                className={`win-btn p-2 text-left flex flex-col gap-1.5 ${
                  active ? 'win-btn-active-blue' : ''
                }`}
              >
                <div
                  className="w-full h-14 border border-[#4d5a6b] flex items-end justify-end p-1"
                  style={{ background: preset.swatchGradient }}
                >
                  {active && <Check className="w-4 h-4 text-white drop-shadow" />}
                </div>
                <span className="font-bold text-[12px]">{preset.name}</span>
                <span className={`text-[10px] leading-snug ${active ? 'text-[#e3f1ff]' : 'text-[#4d5a6b]'}`}>
                  {preset.description}
                </span>
              </button>
            );
          })}
        </div>
      </RetroDialog>
    );
  }

  if (activeDialog === 'app-settings') {
    return (
      <RetroDialog
        title="AeroCam Studio Settings"
        icon={<Settings className="w-4 h-4 text-white" />}
        onClose={onClose}
      >
        <div className="space-y-3 text-xs">
          <div className="win-bevel-in p-3 bg-white space-y-2.5">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold">Play Digital Shutter Click Sound</span>
              <input
                type="checkbox"
                checked={preferences.shutterSound}
                onChange={(e) =>
                  onUpdatePreferences({ ...preferences, shutterSound: e.target.checked })
                }
              />
            </label>
            <div className="space-y-1.5 pt-1 border-t border-[#dce3ec]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#143d78]">Capture Sound Profile</span>
                <button
                  type="button"
                  onClick={() => playRetroShutterSound(preferences.shutterStyle ?? 'aero-chime')}
                  className="win-btn px-2.5 py-1 text-[11px] font-bold flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#1a66c7]" />
                  Test Sound
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'aero-chime', label: 'Aero DSLR + Chime' },
                    { id: 'dslr-crisp', label: 'Crisp Mechanical' },
                    { id: 'cybershot-04', label: '2004 Cyber-Shot' },
                  ] as { id: ShutterSoundStyle; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onUpdatePreferences({ ...preferences, shutterStyle: s.id, shutterSound: true });
                      playRetroShutterSound(s.id);
                    }}
                    className={`win-btn py-1.5 px-1 text-[10px] font-bold ${
                      (preferences.shutterStyle ?? 'aero-chime') === s.id
                        ? 'win-btn-active-blue'
                        : ''
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold">Self-Timer Countdown Audio Beeps</span>
              <input
                type="checkbox"
                checked={preferences.countdownBeep}
                onChange={(e) =>
                  onUpdatePreferences({ ...preferences, countdownBeep: e.target.checked })
                }
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold">Show Floating Aero Desktop Bubbles</span>
              <input
                type="checkbox"
                checked={preferences.showWallpaperBubbles}
                onChange={(e) =>
                  onUpdatePreferences({ ...preferences, showWallpaperBubbles: e.target.checked })
                }
              />
            </label>
          </div>

          <div className="win-well p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-bold">Camera Roll Storage</div>
              <div className="text-[11px] text-[#4d5a6b]">
                {photos.length} saved photographs in local browser storage
              </div>
            </div>
            <button
              type="button"
              onClick={onClearRoll}
              className="win-btn px-3 py-1.5 font-bold text-[#9b1c1c] flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Roll
            </button>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="aero-gloss-btn px-4 py-1.5 font-bold">
              OK
            </button>
          </div>
        </div>
      </RetroDialog>
    );
  }

  if (activeDialog === 'gallery') {
    const filtered = photos.filter((p) => {
      if (gallerySearch.trim()) {
        const q = gallerySearch.trim().toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.sourceLabel.toLowerCase().includes(q) ||
          p.presetId.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return (
      <RetroDialog
        title={`My Pictures — Camera Roll (${photos.length})`}
        icon={<FolderOpen className="w-4 h-4 text-white" />}
        onClose={onClose}
        widthClass="max-w-3xl"
      >
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-[#143d78]">
              Captured &amp; Imported Photographs ({filtered.length})
            </div>
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-[#4d5a6b] absolute left-2 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search title or effect..."
                value={gallerySearch}
                onChange={(e) => setGallerySearch(e.target.value)}
                className="win-bevel-in w-full pl-7 pr-2 py-1 bg-white text-xs"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="win-bevel-in bg-white p-8 text-center text-[#4d5a6b]">
              No photographs saved yet. Capture a live shot or import an image to begin!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto p-1">
              {filtered.map((photo) => (
                <div key={photo.id} className="win-bevel-out p-2 flex flex-col gap-1.5">
                  <img
                    src={photo.dataUrl}
                    alt={photo.title}
                    className="w-full h-32 object-cover win-bevel-in bg-[#0b192c]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="font-bold truncate text-[12px]">{photo.title}</div>
                  <div className="text-[10px] text-[#4d5a6b] flex justify-between tabular-nums">
                    <span>{photo.aspectRatio} · {photo.presetId}</span>
                    <span>{formatRetroDateStamp(photo.createdAt)}</span>
                  </div>
                  <div className="flex gap-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenPhotoInEditor(photo);
                        onClose();
                      }}
                      className="win-btn flex-1 py-1 font-bold text-[11px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Download ${photo.title}`}
                      onClick={() => onDownloadPhoto(photo)}
                      className="win-btn px-2 py-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${photo.title}`}
                      onClick={() => onDeletePhoto(photo.id)}
                      className="win-btn px-2 py-1 text-[#9b1c1c]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </RetroDialog>
    );
  }

  if (activeDialog === 'credits') {
    return (
      <RetroDialog
        title="AeroCam Studio 2005 — Credits"
        icon={<Award className="w-4 h-4 text-white" />}
        onClose={onClose}
      >
        <div className="space-y-3 text-xs">
          <div className="win-bevel-in p-5 bg-gradient-to-br from-[#e7f5ff] via-white to-[#d9f7ef] flex flex-col items-center text-center gap-3">
            <div className="aero-gloss-btn w-16 h-16 rounded-full flex items-center justify-center">
              <Award className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold text-[#0f3f85]">AeroCam Studio 2005</div>
              <div className="text-sm font-bold text-[#1460c4] mt-1">
                Developed By Suarez J.
              </div>
              <p className="text-[11px] text-[#3f4b5b] mt-2 max-w-sm leading-relaxed">
                Real-time Frutiger Aero &amp; Y2K retro digital camera studio with live optical filters, color &amp; quality adjustments, custom frames, and layer tools.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="aero-gloss-btn px-5 py-1.5 font-bold">
              OK
            </button>
          </div>
        </div>
      </RetroDialog>
    );
  }

  // About dialog
  return (
    <RetroDialog
      title="About AeroCam Studio 2005"
      icon={<Monitor className="w-4 h-4 text-white" />}
      onClose={onClose}
    >
      <div className="space-y-3 text-xs">
        <div className="win-bevel-in p-4 bg-gradient-to-br from-[#eaf6ff] via-white to-[#dff8f2] flex items-center gap-4">
          <div className="aero-gloss-btn w-14 h-14 rounded-full flex items-center justify-center shrink-0">
            <Camera className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="text-base font-bold text-[#0f3f85]">AeroCam Studio 2005</div>
            <div className="text-[11px] text-[#2b548a] font-bold">
              Developed By Suarez J.
            </div>
            <div className="text-[11px] text-[#4d5a6b] mt-1">
              Real-Time Live Webcam &amp; Retro Effects Suite
            </div>
          </div>
        </div>

        <div className="win-well p-2.5 space-y-1 text-[11px]">
          <div className="font-bold text-[#143d78]">Keyboard Shortcuts (Desktop)</div>
          <div className="flex justify-between">
            <span>Capture Photograph</span>
            <span className="font-bold">Spacebar</span>
          </div>
          <div className="flex justify-between">
            <span>Toggle Mirror</span>
            <span className="font-bold">M</span>
          </div>
          <div className="flex justify-between">
            <span>Toggle Viewfinder Grid</span>
            <span className="font-bold">G</span>
          </div>
          <div className="flex justify-between">
            <span>Close Active Dialog</span>
            <span className="font-bold">Esc</span>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="aero-gloss-btn px-5 py-1.5 font-bold">
            OK
          </button>
        </div>
      </div>
    </RetroDialog>
  );
};
