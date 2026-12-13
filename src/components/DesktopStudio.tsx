import React, { useEffect, useState } from 'react';
import {
  Award,
  Camera,
  Download,
  Eraser,
  FlipHorizontal2,
  FolderOpen,
  Grid3X3,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RefreshCw,
  Save,
  Settings,
  Sliders,
  Sparkles,
  Square,
  Timer,
  Trash2,
  Undo2,
  Video,
  Zap,
} from 'lucide-react';
import type {
  AspectRatio,
  CameraQualityPreset,
  CameraSource,
  CapturedPhoto,
  CaptureSettings,
  ColorAdjustments,
  DialogId,
  EffectPresetId,
  FrameStyleId,
  OverlayLayer,
  RightTabId,
  StickerId,
  TextFontStyle,
  WebcamStatus,
} from '../types/studio';
import { computeTargetDimensions, formatRetroDateTimeStamp, getPresetById } from '../utils/presets';
import { DESKTOP_WALLPAPER_URL } from '../utils/stickers';
import { RightToolbox } from './RightToolbox';
import { ViewfinderCanvas, type ViewfinderHandle } from './ViewfinderCanvas';

interface DesktopStudioProps {
  viewfinderRef: React.RefObject<ViewfinderHandle | null>;
  mode: 'live' | 'editor';
  editingPhotoTitle: string | null;
  editingImageUrl: string | null;
  onReturnToLive: () => void;
  cameraSource: CameraSource;
  videoStream: MediaStream | null;
  webcamStatus: WebcamStatus;
  webcamError: string | null;
  onRequestWebcam: (opts?: {
    deviceId?: string;
    facingMode?: 'user' | 'environment';
    quality?: CameraQualityPreset;
  }) => Promise<void>;
  captureSettings: CaptureSettings;
  onUpdateSettings: (next: CaptureSettings) => void;
  presetId: EffectPresetId;
  onSelectPreset: (id: EffectPresetId) => void;
  frameStyle: FrameStyleId;
  onSelectFrame: (id: FrameStyleId) => void;
  adjustments: ColorAdjustments;
  onChangeAdjustments: (next: ColorAdjustments) => void;
  onResetAdjustments: () => void;
  layers: OverlayLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onMoveLayer: (id: string, x: number, y: number) => void;
  onAddSticker: (id: StickerId) => void;
  onAddText: (payload: {
    text: string;
    color: string;
    stroke: string;
    fontStyle: TextFontStyle;
  }) => void;
  onUpdateLayer: (id: string, patch: Partial<OverlayLayer>) => void;
  onMoveLayerOrder: (id: string, dir: 'up' | 'down') => void;
  onDeleteLayer: (id: string) => void;
  onUndoLayer: () => void;
  onClearLayers: () => void;
  rightTab: RightTabId;
  onChangeRightTab: (tab: RightTabId) => void;
  countdownValue: number | null;
  flashActive: boolean;
  onTriggerCapture: () => void;
  photos: CapturedPhoto[];
  onOpenPhotoInEditor: (photo: CapturedPhoto) => void;
  onDeletePhoto: (id: string) => void;
  onDownloadPhoto: (photo: CapturedPhoto) => void;
  onOpenDialog: (dialog: DialogId) => void;
  showWallpaperBubbles: boolean;
  statusBanner: string | null;
}

type TopMenuKey = 'File' | 'Edit' | 'View' | 'Camera' | 'Effects' | 'Tools' | 'Help';

export const DesktopStudio: React.FC<DesktopStudioProps> = ({
  viewfinderRef,
  mode,
  editingPhotoTitle,
  editingImageUrl,
  onReturnToLive,
  cameraSource,
  videoStream,
  webcamStatus,
  webcamError,
  onRequestWebcam,
  captureSettings,
  onUpdateSettings,
  presetId,
  onSelectPreset,
  frameStyle,
  onSelectFrame,
  adjustments,
  onChangeAdjustments,
  onResetAdjustments,
  layers,
  selectedLayerId,
  onSelectLayer,
  onMoveLayer,
  onAddSticker,
  onAddText,
  onUpdateLayer,
  onMoveLayerOrder,
  onDeleteLayer,
  onUndoLayer,
  onClearLayers,
  rightTab,
  onChangeRightTab,
  countdownValue,
  flashActive,
  onTriggerCapture,
  photos,
  onOpenPhotoInEditor,
  onDeletePhoto,
  onDownloadPhoto,
  onOpenDialog,
  showWallpaperBubbles,
  statusBanner,
}) => {
  const [openMenu, setOpenMenu] = useState<TopMenuKey | null>(null);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showFilmstrip, setShowFilmstrip] = useState(true);
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const clockText = new Date(nowTs).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  useEffect(() => {
    const t = setInterval(() => {
      setNowTs(Date.now());
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const closeMenus = () => {
      setOpenMenu(null);
      setStartMenuOpen(false);
    };
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  const dims = computeTargetDimensions(captureSettings.aspectRatio, 1);
  const activePreset = getPresetById(presetId);

  const menuActions: Record<TopMenuKey, { label: string; shortcut?: string; action: () => void }[]> = {
    File: [
      { label: 'New Live Camera Session', action: onReturnToLive },
      { label: 'Import Image...', shortcut: 'Ctrl+O', action: () => onOpenDialog('image-import') },
      { label: 'Save Photograph...', shortcut: 'Ctrl+S', action: () => onOpenDialog('save-export') },
      { label: 'Open Camera Roll...', action: () => onOpenDialog('gallery') },
    ],
    Edit: [
      { label: 'Undo Last Sticker/Text', shortcut: 'Ctrl+Z', action: onUndoLayer },
      { label: 'Reset Color Adjustments', action: onResetAdjustments },
      { label: 'Clear All Layers', action: onClearLayers },
    ],
    View: [
      {
        label: showFilmstrip ? 'Hide Camera Roll Filmstrip' : 'Show Camera Roll Filmstrip',
        action: () => setShowFilmstrip((v) => !v),
      },
      {
        label: captureSettings.showGrid ? 'Hide Composition Grid' : 'Show Composition Grid',
        shortcut: 'G',
        action: () => onUpdateSettings({ ...captureSettings, showGrid: !captureSettings.showGrid }),
      },
      {
        label: captureSettings.dateStamp ? 'Hide Retro Date Stamp' : 'Show Retro Date Stamp',
        action: () => onUpdateSettings({ ...captureSettings, dateStamp: !captureSettings.dateStamp }),
      },
      {
        label: isMaximized ? 'Restore Studio Window' : 'Maximize Studio Window',
        action: () => setIsMaximized((v) => !v),
      },
    ],
    Camera: [
      { label: 'Reconnect Live Webcam', action: () => void onRequestWebcam() },
      { label: 'Select Video Device...', action: () => onOpenDialog('webcam-select') },
      {
        label: 'Flip Front / Rear Lens',
        action: () =>
          void onRequestWebcam({
            facingMode: cameraSource.facingMode === 'user' ? 'environment' : 'user',
          }),
      },
      {
        label: 'Toggle Mirror Flip',
        shortcut: 'M',
        action: () => onUpdateSettings({ ...captureSettings, mirror: !captureSettings.mirror }),
      },
      {
        label: 'Capture Photo Now',
        shortcut: 'Space',
        action: onTriggerCapture,
      },
    ],
    Effects: [
      { label: 'Open Preset Browser...', action: () => onOpenDialog('effect-picker') },
      { label: 'Aero Bloom', action: () => onSelectPreset('aero-bloom') },
      { label: 'Frutiger Prism', action: () => onSelectPreset('frutiger-prism') },
      { label: 'Aqua Gloss', action: () => onSelectPreset('aqua-gloss') },
      { label: 'CRT Monitor 04', action: () => onSelectPreset('crt-halftone') },
    ],
    Tools: [
      { label: 'Color Adjustments Tab', action: () => onChangeRightTab('color') },
      { label: 'Retro Sticker Palette', action: () => onChangeRightTab('stickers') },
      { label: 'Text & Layers Manager', action: () => onChangeRightTab('layers') },
      { label: 'Studio Preferences...', action: () => onOpenDialog('app-settings') },
    ],
    Help: [
      { label: 'Credits (Developed By Suarez J.)', action: () => onOpenDialog('credits') },
      { label: 'Keyboard Shortcuts & About...', action: () => onOpenDialog('about') },
    ],
  };

  return (
    <div
      className="hidden md:flex flex-col h-screen w-full relative overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: `url(${DESKTOP_WALLPAPER_URL})`,
      }}
    >
      {/* Subtle Frutiger Aero Atmospheric Bubbles */}
      {showWallpaperBubbles && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-12 right-16 w-44 h-44 rounded-full border border-white/50 bg-gradient-to-br from-white/35 via-sky-200/15 to-cyan-400/20 shadow-[inset_0_4px_12px_rgba(255,255,255,0.65)]" />
          <div className="absolute bottom-24 left-10 w-28 h-28 rounded-full border border-white/45 bg-gradient-to-br from-white/30 via-sky-100/10 to-teal-300/20 shadow-[inset_0_3px_8px_rgba(255,255,255,0.55)]" />
        </div>
      )}

      {/* Desktop Shortcuts Strip (when window minimized) */}
      {isMinimized && (
        <div className="p-6 flex flex-col gap-5 items-start z-10">
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex flex-col items-center gap-1 p-2 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] hover:bg-white/20 rounded"
          >
            <div className="aero-gloss-btn w-12 h-12 rounded-xl flex items-center justify-center">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-bold">AeroCam Studio</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDialog('gallery')}
            className="flex flex-col items-center gap-1 p-2 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] hover:bg-white/20 rounded"
          >
            <div className="win-bevel-out w-12 h-12 flex items-center justify-center">
              <FolderOpen className="w-6 h-6 text-[#1a66c7]" />
            </div>
            <span className="text-xs font-bold">My Pictures</span>
          </button>
        </div>
      )}

      {/* Main Retro Webcam Studio Window */}
      {!isMinimized && (
        <main
          className={`flex-1 flex items-stretch justify-center z-10 min-h-0 ${
            isMaximized ? 'p-0 pb-10' : 'p-2.5 pb-12'
          }`}
        >
          <div
            className={`win-bevel-out flex flex-col shadow-[0_18px_45px_rgba(6,32,74,0.48)] min-h-0 ${
              isMaximized ? 'w-full h-full' : 'w-full max-w-[1360px] h-full'
            }`}
          >
            {/* Title Bar */}
            <header className="aero-titlebar flex items-center justify-between px-3 py-1.5 select-none shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-5 h-5 rounded-full bg-gradient-to-b from-[#a9e8ff] to-[#0a54b8] border border-white/80 flex items-center justify-center shrink-0">
                  <Camera className="w-3 h-3 text-white" />
                </div>
                <h1 className="text-[13px] font-bold tracking-tight truncate">
                  AeroCam Studio 2005 —{' '}
                  {mode === 'editor' && editingPhotoTitle
                    ? `Editing [${editingPhotoTitle}]`
                    : webcamStatus === 'active'
                    ? `Live Camera (${cameraSource.label})`
                    : 'Live Camera Standby'}
                </h1>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsMinimized(true)}
                  aria-label="Minimize studio window"
                  className="win-btn w-6 h-6 flex items-center justify-center"
                >
                  <Minimize2 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsMaximized((v) => !v)}
                  aria-label={isMaximized ? 'Restore studio window' : 'Maximize studio window'}
                  className="win-btn w-6 h-6 flex items-center justify-center"
                >
                  {isMaximized ? <Square className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                </button>
              </div>
            </header>

            {/* Classic Top Application Menu Bar */}
            <nav
              aria-label="Application Menu"
              className="bg-[#e8edf4] border-b border-[#98a6b8] px-2 py-0.5 flex items-center gap-0.5 text-xs relative shrink-0"
            >
              {(Object.keys(menuActions) as TopMenuKey[]).map((menuKey) => {
                const isOpen = openMenu === menuKey;
                return (
                  <div key={menuKey} className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenu(isOpen ? null : menuKey);
                      }}
                      onMouseEnter={() => {
                        if (openMenu !== null) setOpenMenu(menuKey);
                      }}
                      className={`px-2.5 py-1 font-medium whitespace-nowrap ${
                        isOpen
                          ? 'bg-[#1863c7] text-white'
                          : 'text-[#0f1c2e] hover:bg-[#c8ddf6]'
                      }`}
                    >
                      {menuKey}
                    </button>
                    {isOpen && (
                      <div
                        className="win-bevel-out absolute left-0 top-full z-40 min-w-[235px] py-1 shadow-lg"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {menuActions[menuKey].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => {
                              setOpenMenu(null);
                              item.action();
                            }}
                            className="w-full px-3 py-1.5 text-left text-xs flex items-center justify-between gap-4 hover:bg-[#1863c7] hover:text-white"
                          >
                            <span>{item.label}</span>
                            {item.shortcut && (
                              <span className="text-[10px] opacity-75">{item.shortcut}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {statusBanner && (
                <div className="ml-auto px-2 py-0.5 bg-[#dff2ff] border border-[#6cb2f5] text-[#0c418a] text-[11px] font-bold">
                  {statusBanner}
                </div>
              )}
            </nav>

            {/* Compact Beveled Icon Toolbar */}
            <div className="bg-[#dce3ec] border-b border-[#8a98aa] px-2.5 py-1 flex flex-wrap items-center gap-1.5 text-[11px] shrink-0">
              <button
                type="button"
                title="Live Camera Viewfinder"
                onClick={onReturnToLive}
                className={`win-btn px-2.5 py-1 font-bold flex items-center gap-1.5 ${
                  mode === 'live' ? 'win-btn-active-blue' : ''
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                Live Cam
              </button>
              <button
                type="button"
                title="Import Photo from Disk"
                onClick={() => onOpenDialog('image-import')}
                className="win-btn px-2.5 py-1 font-bold flex items-center gap-1.5"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#1a66c7]" />
                Import
              </button>
              <button
                type="button"
                title="Save or Export Photograph"
                onClick={() => onOpenDialog('save-export')}
                className="win-btn px-2.5 py-1 font-bold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-[#157a4c]" />
                Save / Export
              </button>

              <span className="w-px h-5 bg-[#9aa7b8] mx-0.5" aria-hidden="true" />

              <button
                type="button"
                title="Undo Last Overlay Layer"
                onClick={onUndoLayer}
                disabled={layers.length === 0}
                className="win-btn px-2 py-1 flex items-center gap-1 disabled:opacity-50"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Undo
              </button>
              <button
                type="button"
                title={
                  selectedLayerId
                    ? 'Remove Selected Sticker (Del)'
                    : 'Clear All Stickers & Text Layers'
                }
                onClick={() => {
                  if (selectedLayerId) onDeleteLayer(selectedLayerId);
                  else onClearLayers();
                }}
                disabled={layers.length === 0}
                className="win-btn px-2 py-1 flex items-center gap-1 text-[#9b1c1c] font-bold disabled:opacity-50"
              >
                <Eraser className="w-3.5 h-3.5" />
                {selectedLayerId ? 'Remove Sticker' : 'Clear Stickers'}
              </button>
              <button
                type="button"
                title="Mirror Live Feed (M)"
                onClick={() =>
                  onUpdateSettings({ ...captureSettings, mirror: !captureSettings.mirror })
                }
                className={`win-btn px-2 py-1 flex items-center gap-1 ${
                  captureSettings.mirror ? 'win-btn-pressed font-bold text-[#144ea3]' : ''
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                Mirror
              </button>
              <button
                type="button"
                title="Toggle Rule-of-Thirds Grid (G)"
                onClick={() =>
                  onUpdateSettings({ ...captureSettings, showGrid: !captureSettings.showGrid })
                }
                className={`win-btn px-2 py-1 flex items-center gap-1 ${
                  captureSettings.showGrid ? 'win-btn-pressed font-bold text-[#144ea3]' : ''
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                Grid
              </button>

              <span className="w-px h-5 bg-[#9aa7b8] mx-0.5" aria-hidden="true" />

              <button
                type="button"
                title="Configure Live Hardware Webcam"
                onClick={() => onOpenDialog('camera-permission')}
                className="win-btn px-2.5 py-1 font-bold flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5 text-[#1a66c7]" />
                Webcam
              </button>
              <button
                type="button"
                title="Open Effect Preset Browser"
                onClick={() => onOpenDialog('effect-picker')}
                className="win-btn px-2.5 py-1 font-bold flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#0e7490]" />
                Effects
              </button>
              <button
                type="button"
                title="Open Full Camera Roll"
                onClick={() => onOpenDialog('gallery')}
                className="win-btn px-2.5 py-1 font-bold flex items-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#1a66c7]" />
                Roll ({photos.length})
              </button>

              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  title="Developer Credits"
                  onClick={() => onOpenDialog('credits')}
                  className="win-btn px-2.5 py-1 font-bold flex items-center gap-1 text-[#0f3f85]"
                >
                  <Award className="w-3.5 h-3.5 text-[#1a66c7]" />
                  Credits
                </button>
                <button
                  type="button"
                  title="Studio Preferences"
                  onClick={() => onOpenDialog('app-settings')}
                  className="win-btn px-2 py-1 flex items-center gap-1"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Settings
                </button>
              </div>
            </div>

            {/* 3-Column Studio Workspace */}
            <div className="flex-1 grid grid-cols-12 gap-2 p-2 bg-[#cfd8e4] min-h-0 overflow-hidden">
              {/* Left Toolbox */}
              <aside
                aria-label="Camera Controls Toolbox"
                className="col-span-3 xl:col-span-2 win-bevel-out p-2.5 flex flex-col gap-2.5 text-xs overflow-y-auto min-h-0"
              >
                <div className="aero-titlebar px-2 py-1 text-[11px] font-bold flex items-center gap-1.5 shrink-0">
                  <Sliders className="w-3.5 h-3.5" />
                  Live Camera
                </div>

                {/* Real Hardware Webcam Controls */}
                <div className="space-y-1.5">
                  <div className="font-bold text-[#143d78] text-[11px]">Hardware Stream</div>
                  <button
                    type="button"
                    onClick={() => void onRequestWebcam()}
                    className={`win-btn w-full px-2 py-1.5 text-left font-bold flex items-center gap-1.5 ${
                      webcamStatus === 'active' ? 'win-btn-active-blue' : ''
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {webcamStatus === 'active' ? 'Live Feed Active' : 'Connect Webcam'}
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        void onRequestWebcam({
                          facingMode: cameraSource.facingMode === 'user' ? 'environment' : 'user',
                        })
                      }
                      className="win-btn px-2 py-1 font-bold text-[11px] truncate"
                    >
                      Flip Lens
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDialog('webcam-select')}
                      className="win-btn px-2 py-1 font-bold text-[11px] truncate"
                    >
                      Devices...
                    </button>
                  </div>
                </div>

                {/* Live Stream Quality */}
                <div className="space-y-1 pt-2 border-t border-[#b4c1d2]">
                  <div className="font-bold text-[#143d78] text-[11px]">Stream Quality</div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'standard', label: '480p' },
                        { id: 'hd', label: '720p' },
                        { id: 'fullhd', label: '1080p' },
                      ] as const
                    ).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => void onRequestWebcam({ quality: q.id })}
                        className={`win-btn py-1 font-bold text-[11px] tabular-nums ${
                          cameraSource.quality === q.id ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Aspect Ratio */}
                <div className="space-y-1 pt-2 border-t border-[#b4c1d2]">
                  <div className="font-bold text-[#143d78] text-[11px]">Aspect Ratio</div>
                  <div className="grid grid-cols-2 gap-1">
                    {(['4:3', '16:9', '1:1', '3:2'] as AspectRatio[]).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ ...captureSettings, aspectRatio: ratio })
                        }
                        className={`win-btn py-1 font-bold text-[11px] tabular-nums ${
                          captureSettings.aspectRatio === ratio ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timer & Flash */}
                <div className="space-y-1.5 pt-2 border-t border-[#b4c1d2]">
                  <div className="font-bold text-[#143d78] text-[11px] flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5" />
                    Self-Timer
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {([0, 3, 10] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ ...captureSettings, timerSeconds: sec })
                        }
                        className={`win-btn py-1 font-bold text-[11px] tabular-nums ${
                          captureSettings.timerSeconds === sec ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        {sec === 0 ? 'Off' : `${sec}s`}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        ...captureSettings,
                        flashEnabled: !captureSettings.flashEnabled,
                      })
                    }
                    className={`win-btn w-full px-2 py-1.5 font-bold text-[11px] flex items-center justify-between ${
                      captureSettings.flashEnabled ? 'win-btn-active-blue' : ''
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      Soft Flash
                    </span>
                    <span>{captureSettings.flashEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                {/* Digital Zoom */}
                <div className="space-y-1 pt-2 border-t border-[#b4c1d2]">
                  <div className="flex justify-between font-bold text-[11px] text-[#143d78]">
                    <label htmlFor="desktop-zoom">Digital Zoom</label>
                    <span className="tabular-nums">{captureSettings.zoom.toFixed(1)}x</span>
                  </div>
                  <input
                    id="desktop-zoom"
                    type="range"
                    min={10}
                    max={30}
                    value={Math.round(captureSettings.zoom * 10)}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...captureSettings,
                        zoom: Number(e.target.value) / 10,
                      })
                    }
                    className="retro-slider"
                  />
                </div>

                {/* Date Stamp */}
                <label className="pt-2 border-t border-[#b4c1d2] flex items-center justify-between cursor-pointer font-bold text-[11px]">
                  <span>LCD Date Stamp</span>
                  <input
                    type="checkbox"
                    checked={captureSettings.dateStamp}
                    onChange={(e) =>
                      onUpdateSettings({ ...captureSettings, dateStamp: e.target.checked })
                    }
                  />
                </label>
              </aside>

              {/* Center Viewfinder & Filmstrip (zero-overlap responsive flex) */}
              <section className="col-span-6 xl:col-span-7 flex flex-col gap-2 min-w-0 min-h-0 overflow-hidden">
                <div className="win-bevel-out p-2.5 flex-1 flex flex-col gap-2 bg-gradient-to-b from-[#e9eff7] to-[#cfd9e8] min-h-0 overflow-hidden">
                  {/* Retro Camera Frame Bezel scales proportionally so Capture Bar never gets clipped */}
                  <div className="flex-1 min-h-0 flex items-center justify-center p-2 bg-gradient-to-b from-[#9bb8dc] via-[#dfe9f5] to-[#87a6cd] border-2 border-[#4d627d] shadow-inner overflow-hidden">
                    <ViewfinderCanvas
                      ref={viewfinderRef}
                      mode={mode}
                      editingImageUrl={editingImageUrl}
                      cameraSource={cameraSource}
                      videoStream={videoStream}
                      webcamStatus={webcamStatus}
                      webcamError={webcamError}
                      onRetryWebcam={() => void onRequestWebcam()}
                      onOpenImport={() => onOpenDialog('image-import')}
                      settings={captureSettings}
                      presetId={presetId}
                      adjustments={adjustments}
                      frameStyle={frameStyle}
                      layers={layers}
                      selectedLayerId={selectedLayerId}
                      onSelectLayer={onSelectLayer}
                      onMoveLayer={onMoveLayer}
                      onUpdateLayer={onUpdateLayer}
                      onDeleteLayer={onDeleteLayer}
                      countdownValue={countdownValue}
                      flashActive={flashActive}
                    />
                  </div>

                  {/* Primary Capture Bar (pinned cleanly below viewfinder, never overlapped) */}
                  <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-1 pt-0.5">
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={onReturnToLive}
                        className={`win-btn px-3 py-1.5 font-bold ${
                          mode === 'live' ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        Live Camera
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (photos[0]) onOpenPhotoInEditor(photos[0]);
                          else onOpenDialog('image-import');
                        }}
                        className={`win-btn px-3 py-1.5 font-bold ${
                          mode === 'editor' ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        Photo Editor
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (mode === 'live' && webcamStatus !== 'active') {
                          void onRequestWebcam();
                        } else {
                          onTriggerCapture();
                        }
                      }}
                      className="aero-gloss-btn px-6 py-2 rounded-full font-bold text-sm flex items-center gap-2 tracking-tight cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      {mode === 'editor'
                        ? 'Save Edited Photo'
                        : webcamStatus !== 'active'
                        ? 'Connect Live Cam'
                        : captureSettings.timerSeconds > 0
                        ? `Capture (${captureSettings.timerSeconds}s)`
                        : 'Capture Photo'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenDialog('save-export')}
                      className="win-btn px-3.5 py-2 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-[#1a66c7]" />
                      Export...
                    </button>
                  </div>
                </div>

                {/* Filmstrip Camera Roll */}
                {showFilmstrip && (
                  <div className="win-bevel-out p-1.5 shrink-0">
                    <div className="flex items-center justify-between mb-1 px-1 text-[11px]">
                      <span className="font-bold text-[#143d78]">
                        Camera Roll Filmstrip ({photos.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenDialog('gallery')}
                        className="text-[#1863c7] font-bold hover:underline"
                      >
                        Open Full Gallery
                      </button>
                    </div>
                    {photos.length === 0 ? (
                      <div className="win-bevel-in bg-white p-2.5 text-center text-xs text-[#5a687a]">
                        No photos yet. Connect your live webcam or import a photo to start shooting!
                      </div>
                    ) : (
                      <div className="win-bevel-in bg-[#0d1e33] p-1.5 flex items-center gap-2 overflow-x-auto">
                        {photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="shrink-0 w-24 bg-[#dce3ec] p-1 border border-[#7f8c9d] flex flex-col gap-1"
                          >
                            <button
                              type="button"
                              aria-label={`Edit ${photo.title}`}
                              onClick={() => onOpenPhotoInEditor(photo)}
                              className="block w-full h-12 overflow-hidden border border-[#3f4b5b]"
                              title={`Edit ${photo.title}`}
                            >
                              <img
                                src={photo.dataUrl}
                                alt={photo.title}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </button>
                            <div className="flex items-center justify-between gap-1 text-[10px]">
                              <span className="font-bold truncate">{photo.title}</span>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  aria-label={`Download ${photo.title}`}
                                  onClick={() => onDownloadPhoto(photo)}
                                  className="win-btn p-0.5"
                                >
                                  <Download className="w-2.5 h-2.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${photo.title}`}
                                  onClick={() => onDeletePhoto(photo.id)}
                                  className="win-btn p-0.5 text-[#9b1c1c]"
                                >
                                  <Trash2 className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Right Toolbox */}
              <aside
                aria-label="Effects and Layers Toolbox"
                className="col-span-3 win-bevel-out p-2.5 flex flex-col min-h-0 overflow-hidden"
              >
                <RightToolbox
                  activeTab={rightTab}
                  onChangeTab={onChangeRightTab}
                  presetId={presetId}
                  onSelectPreset={onSelectPreset}
                  frameStyle={frameStyle}
                  onSelectFrame={onSelectFrame}
                  adjustments={adjustments}
                  onChangeAdjustments={onChangeAdjustments}
                  onAddSticker={onAddSticker}
                  onAddText={onAddText}
                  layers={layers}
                  selectedLayerId={selectedLayerId}
                  onSelectLayer={onSelectLayer}
                  onUpdateLayer={onUpdateLayer}
                  onMoveLayerOrder={onMoveLayerOrder}
                  onDeleteLayer={onDeleteLayer}
                  onClearLayers={onClearLayers}
                />
              </aside>
            </div>

            {/* Bottom Classic Status Bar */}
            <footer className="bg-[#dce3ec] border-t border-[#8a98aa] px-2 py-1 grid grid-cols-5 gap-1.5 text-[11px] text-[#1d2e44] shrink-0">
              <div className="win-well px-2 py-0.5 truncate font-bold">
                {mode === 'editor'
                  ? 'MODE: PHOTO EDITOR'
                  : webcamStatus === 'active'
                  ? 'LIVE WEBCAM: ACTIVE'
                  : `CAMERA: ${webcamStatus.toUpperCase()}`}
              </div>
              <div className="win-well px-2 py-0.5 truncate tabular-nums">
                Res: {dims.width}×{dims.height}
              </div>
              <div className="win-well px-2 py-0.5 truncate tabular-nums">
                Aspect: {captureSettings.aspectRatio} · {captureSettings.zoom.toFixed(1)}x
              </div>
              <div className="win-well px-2 py-0.5 truncate">
                Effect: {activePreset.name}
              </div>
              <div className="win-well px-2 py-0.5 truncate tabular-nums text-right">
                Roll: {photos.length} photos · {formatRetroDateTimeStamp(nowTs)}
              </div>
            </footer>
          </div>
        </main>
      )}

      {/* Bottom Frutiger Aero Glass Taskbar */}
      <div className="aero-glass-bar fixed bottom-0 left-0 right-0 h-10 px-2 flex items-center justify-between z-30">
        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStartMenuOpen((v) => !v);
            }}
            className="aero-green-btn px-3.5 py-1 rounded-full font-bold text-xs flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5" />
            AeroCam
          </button>

          {startMenuOpen && (
            <div
              className="win-bevel-out absolute bottom-full left-0 mb-1.5 w-60 p-1.5 space-y-1 shadow-xl z-50"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="aero-titlebar px-2.5 py-1.5 text-xs font-bold mb-1">
                AeroCam Studio 2005
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsMinimized(false);
                  setStartMenuOpen(false);
                }}
                className="win-btn w-full px-2.5 py-1.5 text-left text-xs font-bold flex items-center gap-2"
              >
                <Camera className="w-3.5 h-3.5 text-[#1a66c7]" />
                Restore Studio Window
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartMenuOpen(false);
                  onOpenDialog('gallery');
                }}
                className="win-btn w-full px-2.5 py-1.5 text-left text-xs font-bold flex items-center gap-2"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#1a66c7]" />
                My Pictures (Camera Roll)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartMenuOpen(false);
                  onOpenDialog('app-settings');
                }}
                className="win-btn w-full px-2.5 py-1.5 text-left text-xs font-bold flex items-center gap-2"
              >
                <Settings className="w-3.5 h-3.5 text-[#1a66c7]" />
                Studio Preferences
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartMenuOpen(false);
                  onOpenDialog('credits');
                }}
                className="win-btn w-full px-2.5 py-1.5 text-left text-xs font-bold flex items-center gap-2"
              >
                <Award className="w-3.5 h-3.5 text-[#1a66c7]" />
                Credits (Suarez J.)
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsMinimized((v) => !v)}
            className={`win-btn px-3 py-1 text-xs font-bold flex items-center gap-1.5 ${
              !isMinimized ? 'win-btn-active-blue' : ''
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            AeroCam Studio 2005
          </button>

          <button
            type="button"
            onClick={() => onOpenDialog('gallery')}
            className="win-btn px-3 py-1 text-xs font-bold flex items-center gap-1.5"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#1a66c7]" />
            My Pictures ({photos.length})
          </button>

          <button
            type="button"
            onClick={() => onOpenDialog('credits')}
            className="win-btn px-3 py-1 text-xs font-bold flex items-center gap-1.5 text-[#0f3f85]"
          >
            <Award className="w-3.5 h-3.5 text-[#1a66c7]" />
            Credits
          </button>
        </div>

        <div className="win-well px-3 py-1 text-xs font-bold tabular-nums text-[#0f294d]">
          {clockText}
        </div>
      </div>
    </div>
  );
};
