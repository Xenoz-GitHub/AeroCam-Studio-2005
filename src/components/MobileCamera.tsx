import React, { useEffect, useState } from 'react';
import {
  Award,
  Camera,
  Download,
  FlipHorizontal2,
  FolderOpen,
  Image as ImageIcon,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Settings,
  Sparkles,
  Sticker,
  Timer,
  Trash2,
  Zap,
  ZoomIn,
  ZoomOut,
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
import {
  DEFAULT_ADJUSTMENTS,
  EFFECT_PRESETS,
  FRAME_STYLES,
  clampAdjustment,
  getPresetById,
  normalizeRotationDeg,
} from '../utils/presets';
import { RetroDialog } from './RetroDialog';
import { RightToolbox } from './RightToolbox';
import { ViewfinderCanvas, type ViewfinderHandle } from './ViewfinderCanvas';

interface MobileCameraProps {
  viewfinderRef: React.RefObject<ViewfinderHandle | null>;
  mode: 'live' | 'editor';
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
  onClearLayers: () => void;
  countdownValue: number | null;
  flashActive: boolean;
  onTriggerCapture: () => void;
  photos: CapturedPhoto[];
  onOpenPhotoInEditor: (photo: CapturedPhoto) => void;
  onDeletePhoto: (id: string) => void;
  onDownloadPhoto: (photo: CapturedPhoto) => void;
  onOpenDialog: (dialog: DialogId) => void;
  statusBanner: string | null;
}

type MobileScreenTab = 'cam' | 'roll';
type MobileModalKind = 'presets' | 'stickers' | null;
type PresetsModalTab = 'presets' | 'frames' | 'color' | 'framing';

export const MobileCamera: React.FC<MobileCameraProps> = ({
  viewfinderRef,
  mode,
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
  layers,
  selectedLayerId,
  onSelectLayer,
  onMoveLayer,
  onAddSticker,
  onAddText,
  onUpdateLayer,
  onMoveLayerOrder,
  onDeleteLayer,
  onClearLayers,
  countdownValue,
  flashActive,
  onTriggerCapture,
  photos,
  onOpenPhotoInEditor,
  onDeletePhoto,
  onDownloadPhoto,
  onOpenDialog,
  statusBanner,
}) => {
  const [mobileScreen, setMobileScreen] = useState<MobileScreenTab>('cam');
  const [mobileModal, setMobileModal] = useState<MobileModalKind>(null);
  const [presetsModalTab, setPresetsModalTab] = useState<PresetsModalTab>('presets');
  const [stickersModalTab, setStickersModalTab] = useState<RightTabId>('stickers');
  const [nowTs, setNowTs] = useState<number>(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const activePreset = getPresetById(presetId);
  const selectedLayer = layers.find((l) => l.id === selectedLayerId) ?? null;
  const liveTimeText = new Date(nowTs).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  const cycleTimer = () => {
    const next = captureSettings.timerSeconds === 0 ? 3 : captureSettings.timerSeconds === 3 ? 10 : 0;
    onUpdateSettings({ ...captureSettings, timerSeconds: next });
  };

  return (
    <div className="md:hidden h-dvh w-full flex flex-col bg-gradient-to-b from-[#1659b8] via-[#2b81e8] to-[#124898] text-[#0f1c2e] overflow-hidden">
      {/* Top Handheld Digital Camera LCD Status Header */}
      <header className="aero-titlebar px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-b-2 border-[#0a3678] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-gradient-to-b from-[#9ee8ff] to-[#0a54b8] border border-white/80 flex items-center justify-center shrink-0">
            <Camera className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold leading-tight truncate">AeroCam 2005</div>
            <div className="font-pixel text-[9px] text-[#cfe9ff] leading-tight truncate tabular-nums">
              {mode === 'editor' ? 'EDIT' : webcamStatus === 'active' ? 'LIVE' : 'STANDBY'} ·{' '}
              {liveTimeText}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="Toggle soft flash"
            onClick={() =>
              onUpdateSettings({ ...captureSettings, flashEnabled: !captureSettings.flashEnabled })
            }
            className={`win-btn min-w-[44px] min-h-[44px] flex items-center justify-center ${
              captureSettings.flashEnabled ? 'win-btn-active-blue' : ''
            }`}
          >
            <Zap className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Cycle self-timer"
            onClick={cycleTimer}
            className={`win-btn min-w-[44px] min-h-[44px] px-1.5 flex items-center justify-center gap-0.5 text-[10px] font-bold ${
              captureSettings.timerSeconds > 0 ? 'win-btn-active-blue' : ''
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            {captureSettings.timerSeconds > 0 ? `${captureSettings.timerSeconds}s` : ''}
          </button>
          <button
            type="button"
            aria-label="Developer credits"
            onClick={() => onOpenDialog('credits')}
            className="win-btn min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <Award className="w-4 h-4 text-[#1a66c7]" />
          </button>
          <button
            type="button"
            aria-label="Camera settings"
            onClick={() => onOpenDialog('app-settings')}
            className="win-btn min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {statusBanner && (
        <div className="mx-2.5 mt-1 px-2.5 py-1 bg-[#e5f5ff] border border-[#5bb2ff] text-[#0c3f87] text-[11px] font-bold text-center shrink-0">
          {statusBanner}
        </div>
      )}

      {/* Main Single-Viewport Camera Area (zero vertical scroll when capturing) */}
      <main className="flex-1 min-h-0 flex flex-col p-2 gap-2 overflow-hidden">
        {mobileScreen === 'cam' ? (
          <>
            {/* Metallic Camera Viewfinder Casing */}
            <div className="win-bevel-out p-1.5 flex-1 min-h-0 flex flex-col gap-1.5 bg-gradient-to-b from-[#d8e3f2] to-[#b8c7dc] overflow-hidden">
              <div
                className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden"
                style={{ containerType: 'size' }}
              >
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
                  compactMobile
                />
              </div>

              {/* Compact Hardware Controls Strip */}
              <div className="shrink-0 flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    void onRequestWebcam({
                      facingMode: cameraSource.facingMode === 'user' ? 'environment' : 'user',
                    })
                  }
                  className="win-btn min-h-[42px] px-2.5 text-[11px] font-bold flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#1a66c7]" />
                  Flip
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() =>
                      onUpdateSettings({
                        ...captureSettings,
                        zoom: Math.max(1, Number((captureSettings.zoom - 0.2).toFixed(1))),
                      })
                    }
                    className="win-btn min-w-[42px] min-h-[42px] flex items-center justify-center"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="win-well px-2 py-1.5 text-[11px] font-bold tabular-nums min-w-[44px] text-center">
                    {captureSettings.zoom.toFixed(1)}x
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() =>
                      onUpdateSettings({
                        ...captureSettings,
                        zoom: Math.min(3, Number((captureSettings.zoom + 0.2).toFixed(1))),
                      })
                    }
                    className="win-btn min-w-[42px] min-h-[42px] flex items-center justify-center"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Mirror camera"
                  onClick={() =>
                    onUpdateSettings({ ...captureSettings, mirror: !captureSettings.mirror })
                  }
                  className={`win-btn min-w-[42px] min-h-[42px] px-2 flex items-center justify-center ${
                    captureSettings.mirror ? 'win-btn-active-blue' : ''
                  }`}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Compact 1-Row Transform Bar ONLY when a sticker/text is actively selected */}
            {selectedLayer && (
              <div className="win-bevel-out p-1.5 bg-[#eaf1fa] shrink-0">
                <div className="grid grid-cols-5 gap-1">
                  <button
                    type="button"
                    aria-label="Shrink selected layer"
                    onClick={() =>
                      onUpdateLayer(selectedLayer.id, {
                        scale:
                          Math.round(clampAdjustment(selectedLayer.scale - 0.15, 0.3, 3.0) * 100) /
                          100,
                      })
                    }
                    className="win-btn min-h-[40px] flex items-center justify-center gap-0.5 text-[10px] font-bold"
                  >
                    <Minus className="w-3.5 h-3.5" />
                    Size
                  </button>
                  <button
                    type="button"
                    aria-label="Enlarge selected layer"
                    onClick={() =>
                      onUpdateLayer(selectedLayer.id, {
                        scale:
                          Math.round(clampAdjustment(selectedLayer.scale + 0.15, 0.3, 3.0) * 100) /
                          100,
                      })
                    }
                    className="win-btn min-h-[40px] flex items-center justify-center gap-0.5 text-[10px] font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Size
                  </button>
                  <button
                    type="button"
                    aria-label="Rotate left 15 degrees"
                    onClick={() =>
                      onUpdateLayer(selectedLayer.id, {
                        rotation: normalizeRotationDeg(selectedLayer.rotation - 15),
                      })
                    }
                    className="win-btn min-h-[40px] flex items-center justify-center gap-0.5 text-[10px] font-bold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    15°
                  </button>
                  <button
                    type="button"
                    aria-label="Rotate right 15 degrees"
                    onClick={() =>
                      onUpdateLayer(selectedLayer.id, {
                        rotation: normalizeRotationDeg(selectedLayer.rotation + 15),
                      })
                    }
                    className="win-btn min-h-[40px] flex items-center justify-center gap-0.5 text-[10px] font-bold"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    15°
                  </button>
                  <button
                    type="button"
                    aria-label="Delete selected layer"
                    onClick={() => onDeleteLayer(selectedLayer.id)}
                    className="win-btn min-h-[40px] flex items-center justify-center gap-0.5 text-[#9b1c1c] text-[10px] font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            )}

            {/* Clean 2-Button Professional Studio Triggers (Pop-Up Modal Pickers) */}
            <div className="shrink-0 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMobileModal('presets')}
                className="win-btn min-h-[50px] px-3 py-1.5 flex items-center gap-2.5 text-left"
              >
                <span
                  className="w-6 h-6 border border-[#3f4b5b] shrink-0 shadow-inner"
                  style={{ background: activePreset.swatchGradient }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#0f3f85] leading-tight flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#1a66c7] shrink-0" />
                    Presets &amp; FX
                  </div>
                  <div className="text-[10px] text-[#4d5a6b] truncate">
                    {activePreset.name}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStickersModalTab('stickers');
                  setMobileModal('stickers');
                }}
                className="win-btn min-h-[50px] px-3 py-1.5 flex items-center gap-2.5 text-left"
              >
                <div className="w-6 h-6 bg-[#dce9f9] border border-[#6a8bb8] flex items-center justify-center shrink-0">
                  <Sticker className="w-4 h-4 text-[#1455b0]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#0f3f85] leading-tight">
                    Stickers {layers.length > 0 ? `(${layers.length})` : ''}
                  </div>
                  <div className="text-[10px] text-[#4d5a6b] truncate">
                    {layers.length > 0 ? 'Add, Edit & Remove' : 'Add Retro Graphics'}
                  </div>
                </div>
              </button>
            </div>
          </>
        ) : (
          /* Mobile Camera Roll View */
          <div className="win-bevel-out p-2.5 flex-1 min-h-0 flex flex-col gap-2">
            <div className="flex items-center justify-between shrink-0">
              <span className="font-bold text-xs text-[#143d78]">
                Camera Roll ({photos.length})
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenDialog('image-import')}
                  className="win-btn min-h-[42px] px-3 text-xs font-bold flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Import
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReturnToLive();
                    setMobileScreen('cam');
                  }}
                  className="win-btn min-h-[42px] px-3 text-xs font-bold"
                >
                  Live Cam
                </button>
              </div>
            </div>

            {photos.length === 0 ? (
              <div className="win-bevel-in bg-white p-6 text-center text-xs text-[#4d5a6b]">
                No photos saved yet. Enable your live camera or import a photo to start shooting!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 overflow-y-auto flex-1 min-h-0">
                {photos.map((photo) => (
                  <div key={photo.id} className="win-bevel-out p-1.5 flex flex-col gap-1">
                    <img
                      src={photo.dataUrl}
                      alt={photo.title}
                      className="w-full h-28 object-cover win-bevel-in"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-[11px] font-bold truncate">{photo.title}</div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenPhotoInEditor(photo);
                          setMobileScreen('cam');
                        }}
                        className="win-btn flex-1 min-h-[40px] text-[11px] font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Download ${photo.title}`}
                        onClick={() => onDownloadPhoto(photo)}
                        className="win-btn min-w-[40px] min-h-[40px] flex items-center justify-center"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${photo.title}`}
                        onClick={() => onDeletePhoto(photo.id)}
                        className="win-btn min-w-[40px] min-h-[40px] flex items-center justify-center text-[#9b1c1c]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Handheld Digital Camera Control Deck (Always Pinned & Visible) */}
      <footer className="win-bevel-out px-3 py-1.5 bg-gradient-to-b from-[#dde6f2] to-[#bccbdf] border-t-2 border-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMobileScreen('cam')}
            className={`win-btn min-w-[54px] min-h-[46px] px-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
              mobileScreen === 'cam' ? 'win-btn-active-blue' : ''
            }`}
          >
            <Camera className="w-4 h-4" />
            CAM
          </button>
          <button
            type="button"
            onClick={() => onOpenDialog('image-import')}
            className="win-btn min-w-[54px] min-h-[46px] px-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold"
          >
            <FolderOpen className="w-4 h-4" />
            IMPORT
          </button>
        </div>

        {/* Tactile Glossy Shutter Trigger */}
        <button
          type="button"
          aria-label={mode === 'editor' ? 'Save edited photo' : 'Take photo'}
          onClick={() => {
            if (mobileScreen === 'roll') {
              setMobileScreen('cam');
              onReturnToLive();
            } else if (mode === 'live' && webcamStatus !== 'active') {
              void onRequestWebcam();
            } else {
              onTriggerCapture();
            }
          }}
          className="aero-gloss-btn w-16 h-16 rounded-full flex items-center justify-center shrink-0"
        >
          <div className="w-11 h-11 rounded-full border-2 border-white/85 flex items-center justify-center">
            <Camera className="w-5 h-5 text-white" />
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMobileScreen('roll')}
            className={`win-btn min-w-[54px] min-h-[46px] px-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
              mobileScreen === 'roll' ? 'win-btn-active-blue' : ''
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            ROLL ({photos.length})
          </button>
          <button
            type="button"
            aria-label="Export current photo"
            onClick={() => onOpenDialog('save-export')}
            className="win-btn min-w-[46px] min-h-[46px] px-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold"
          >
            <Download className="w-4 h-4" />
            SAVE
          </button>
        </div>
      </footer>

      {/* Pop-Up Modal 1: Presets, Frames, Color & Framing */}
      {mobileModal === 'presets' && (
        <RetroDialog
          title="Presets, Frames & Color FX"
          icon={<Sparkles className="w-4 h-4 text-white" />}
          onClose={() => setMobileModal(null)}
        >
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: 'presets', label: 'Presets' },
                  { id: 'frames', label: 'Frames' },
                  { id: 'color', label: 'Color' },
                  { id: 'framing', label: 'Framing' },
                ] as { id: PresetsModalTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPresetsModalTab(t.id)}
                  className={`win-btn py-2 font-bold text-[11px] ${
                    presetsModalTab === t.id ? 'win-btn-active-blue' : ''
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="win-bevel-in bg-[#f4f7fb] p-2.5 max-h-[52vh] overflow-y-auto space-y-2.5">
              {presetsModalTab === 'presets' && (
                <div className="grid grid-cols-2 gap-1.5">
                  {EFFECT_PRESETS.map((p) => {
                    const active = p.id === presetId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onSelectPreset(p.id);
                          setMobileModal(null);
                        }}
                        className={`win-btn p-2 text-left flex flex-col gap-1 ${
                          active ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        <div
                          className="w-full h-7 border border-[#4d5a6b]"
                          style={{ background: p.swatchGradient }}
                        />
                        <span className="font-bold text-[11px] truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {presetsModalTab === 'frames' && (
                <div className="space-y-1.5">
                  {FRAME_STYLES.map((frame) => {
                    const active = frame.id === frameStyle;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => {
                          onSelectFrame(frame.id);
                          setMobileModal(null);
                        }}
                        className={`win-btn w-full px-3 py-2 text-left flex items-center justify-between ${
                          active ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        <div>
                          <div className="font-bold text-[11px]">{frame.name}</div>
                          <div
                            className={`text-[10px] ${
                              active ? 'text-[#dbeeff]' : 'text-[#5a687a]'
                            }`}
                          >
                            {frame.description}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold">
                          {active ? 'Active' : 'Select'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {presetsModalTab === 'color' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#143d78]">CCD Color &amp; Quality</span>
                    <button
                      type="button"
                      onClick={() => onChangeAdjustments({ ...DEFAULT_ADJUSTMENTS })}
                      className="win-btn px-2 py-1 text-[10px] font-bold flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  </div>
                  {(
                    [
                      { key: 'brightness', label: 'Brightness', min: -50, max: 50 },
                      { key: 'contrast', label: 'Contrast', min: -50, max: 50 },
                      { key: 'saturation', label: 'Saturation', min: -80, max: 80 },
                      { key: 'warmth', label: 'Warmth / Cool', min: -50, max: 50 },
                      { key: 'bloom', label: 'Aero Bloom', min: 0, max: 100 },
                      { key: 'vignette', label: 'Lens Vignette', min: 0, max: 100 },
                      { key: 'scanlines', label: 'CCD Scanlines', min: 0, max: 100 },
                    ] as const
                  ).map((ctrl) => (
                    <div key={ctrl.key} className="space-y-0.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-bold text-[#1f2f46]">{ctrl.label}</span>
                        <span className="tabular-nums font-bold text-[#3f4b5b]">
                          {adjustments[ctrl.key] > 0 && ctrl.min < 0
                            ? `+${adjustments[ctrl.key]}`
                            : adjustments[ctrl.key]}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        value={adjustments[ctrl.key]}
                        onChange={(e) =>
                          onChangeAdjustments({
                            ...adjustments,
                            [ctrl.key]: Number(e.target.value),
                          })
                        }
                        className="retro-slider"
                      />
                    </div>
                  ))}
                </div>
              )}

              {presetsModalTab === 'framing' && (
                <div className="space-y-3">
                  <div>
                    <div className="font-bold text-[#143d78] mb-1.5">Aspect Ratio</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['4:3', '16:9', '1:1', '3:2'] as AspectRatio[]).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ ...captureSettings, aspectRatio: ratio })
                          }
                          className={`win-btn min-h-[42px] font-bold tabular-nums ${
                            captureSettings.aspectRatio === ratio ? 'win-btn-active-blue' : ''
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ ...captureSettings, showGrid: !captureSettings.showGrid })
                      }
                      className={`win-btn min-h-[44px] font-bold ${
                        captureSettings.showGrid ? 'win-btn-active-blue' : ''
                      }`}
                    >
                      Grid: {captureSettings.showGrid ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          ...captureSettings,
                          dateStamp: !captureSettings.dateStamp,
                        })
                      }
                      className={`win-btn min-h-[44px] font-bold ${
                        captureSettings.dateStamp ? 'win-btn-active-blue' : ''
                      }`}
                    >
                      Date Stamp: {captureSettings.dateStamp ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  {mode === 'editor' && (
                    <button
                      type="button"
                      onClick={() => {
                        onReturnToLive();
                        setMobileModal(null);
                      }}
                      className="aero-gloss-btn w-full py-2 font-bold"
                    >
                      Switch Back to Live Camera
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMobileModal(null)}
                className="aero-gloss-btn px-5 py-1.5 font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </RetroDialog>
      )}

      {/* Pop-Up Modal 2: Stickers, Sticker Remover & Text Layers */}
      {mobileModal === 'stickers' && (
        <RetroDialog
          title="Stickers, Text & Remover"
          icon={<Sticker className="w-4 h-4 text-white" />}
          onClose={() => setMobileModal(null)}
        >
          <div className="space-y-2.5 text-xs">
            <div className="h-[55vh]">
              <RightToolbox
                activeTab={stickersModalTab === 'layers' ? 'layers' : 'stickers'}
                onChangeTab={(tab) => setStickersModalTab(tab === 'layers' ? 'layers' : 'stickers')}
                allowedTabs={['stickers', 'layers']}
                presetId={presetId}
                onSelectPreset={onSelectPreset}
                frameStyle={frameStyle}
                onSelectFrame={onSelectFrame}
                adjustments={adjustments}
                onChangeAdjustments={onChangeAdjustments}
                onAddSticker={(id) => {
                  onAddSticker(id);
                  setMobileModal(null);
                }}
                onAddText={(payload) => {
                  onAddText(payload);
                  setMobileModal(null);
                }}
                layers={layers}
                selectedLayerId={selectedLayerId}
                onSelectLayer={onSelectLayer}
                onUpdateLayer={onUpdateLayer}
                onMoveLayerOrder={onMoveLayerOrder}
                onDeleteLayer={onDeleteLayer}
                onClearLayers={onClearLayers}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMobileModal(null)}
                className="aero-gloss-btn px-5 py-1.5 font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </RetroDialog>
      )}
    </div>
  );
};
