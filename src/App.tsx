import { useCallback, useEffect, useRef, useState } from 'react';
import { DesktopStudio } from './components/DesktopStudio';
import { StudioDialogs } from './components/Dialogs';
import { MobileCamera } from './components/MobileCamera';
import type { ViewfinderHandle } from './components/ViewfinderCanvas';
import type {
  AppPreferences,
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
} from './types/studio';
import {
  DEFAULT_ADJUSTMENTS,
  buildExportFilename,
  getPresetById,
  moveLayerOrder,
} from './utils/presets';
import {
  playCountdownBeep,
  playRetroShutterSound,
  playStickerRemoveSound,
} from './utils/sound';
import {
  loadAppPreferences,
  loadCaptureSettings,
  loadSavedPhotos,
  saveAppPreferences,
  saveCaptureSettings,
  savePhotosToStorage,
} from './utils/storage';

function triggerDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function getQualityConstraints(quality: CameraQualityPreset): { width: number; height: number } {
  switch (quality) {
    case 'fullhd':
      return { width: 1920, height: 1080 };
    case 'hd':
      return { width: 1280, height: 720 };
    case 'standard':
    default:
      return { width: 640, height: 480 };
  }
}

export default function App() {
  const viewfinderRef = useRef<ViewfinderHandle | null>(null);
  const timerRef = useRef<number | null>(null);
  const bannerTimeoutRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [mode, setMode] = useState<'live' | 'editor'>('live');
  const [editingImageUrl, setEditingImageUrl] = useState<string | null>(null);
  const [editingPhotoTitle, setEditingPhotoTitle] = useState<string | null>(null);

  const [cameraSource, setCameraSource] = useState<CameraSource>({
    facingMode: 'user',
    label: 'Default Webcam',
    quality: 'hd',
  });
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [webcamStatus, setWebcamStatus] = useState<WebcamStatus>('requesting');
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  const [webcamError, setWebcamError] = useState<string | null>(null);

  const [captureSettings, setCaptureSettings] = useState<CaptureSettings>(() =>
    loadCaptureSettings()
  );
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadAppPreferences());
  const [photos, setPhotos] = useState<CapturedPhoto[]>(() => loadSavedPhotos());

  const [presetId, setPresetId] = useState<EffectPresetId>('aero-bloom');
  const [frameStyle, setFrameStyle] = useState<FrameStyleId>('none');
  const [adjustments, setAdjustments] = useState<ColorAdjustments>(() => {
    const p = getPresetById('aero-bloom');
    return {
      ...DEFAULT_ADJUSTMENTS,
      bloom: p.defaultBloom,
      vignette: p.defaultVignette,
      scanlines: p.defaultScanlines,
    };
  });

  const [layers, setLayers] = useState<OverlayLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<RightTabId>('presets');
  const [activeDialog, setActiveDialog] = useState<DialogId>(null);

  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const showBanner = useCallback((msg: string) => {
    setStatusBanner(msg);
    if (bannerTimeoutRef.current) window.clearTimeout(bannerTimeoutRef.current);
    bannerTimeoutRef.current = window.setTimeout(() => {
      setStatusBanner(null);
    }, 3200);
  }, []);

  useEffect(() => {
    savePhotosToStorage(photos);
  }, [photos]);

  useEffect(() => {
    saveCaptureSettings(captureSettings);
  }, [captureSettings]);

  useEffect(() => {
    saveAppPreferences(preferences);
  }, [preferences]);

  const stopWebcamStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setVideoStream(null);
  }, []);

  const handleRequestWebcam = useCallback(
    async (opts?: {
      deviceId?: string;
      facingMode?: 'user' | 'environment';
      quality?: CameraQualityPreset;
    }) => {
      const nextFacing = opts?.facingMode ?? cameraSource.facingMode;
      const nextQuality = opts?.quality ?? cameraSource.quality;
      const nextDeviceId = opts?.deviceId;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setWebcamStatus('unavailable');
        setWebcamError('Browser camera API is unavailable in this environment.');
        return;
      }

      setWebcamStatus('requesting');
      try {
        stopWebcamStream();
        const { width, height } = getQualityConstraints(nextQuality);
        const videoConstraints: MediaTrackConstraints = nextDeviceId
          ? { deviceId: { exact: nextDeviceId }, width: { ideal: width }, height: { ideal: height } }
          : { facingMode: nextFacing, width: { ideal: width }, height: { ideal: height } };

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });
        streamRef.current = stream;
        setVideoStream(stream);
        setWebcamStatus('active');
        setWebcamError(null);

        const devices = await navigator.mediaDevices.enumerateDevices();
        setAvailableDevices(devices.filter((d) => d.kind === 'videoinput'));

        const activeTrack = stream.getVideoTracks()[0];
        const trackLabel = activeTrack?.label || 'Live Webcam';
        setCameraSource({
          facingMode: nextFacing,
          deviceId: activeTrack?.getSettings().deviceId || nextDeviceId,
          label: trackLabel,
          quality: nextQuality,
        });
        setMode('live');
      } catch (err) {
        const denied =
          err instanceof Error &&
          (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
        setWebcamStatus(denied ? 'denied' : 'unavailable');
        setWebcamError(
          denied
            ? 'Camera permission was denied. Allow camera access in your browser and click Enable Live Camera.'
            : 'No live webcam detected. Connect a camera or import a photo to edit.'
        );
      }
    },
    [cameraSource.facingMode, cameraSource.quality, stopWebcamStream]
  );

  // Automatically start real-time live camera on mount
  useEffect(() => {
    void handleRequestWebcam();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (bannerTimeoutRef.current) window.clearTimeout(bannerTimeoutRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectPreset = useCallback((id: EffectPresetId) => {
    setPresetId(id);
    const p = getPresetById(id);
    setAdjustments((prev) => ({
      ...prev,
      bloom: p.defaultBloom,
      vignette: p.defaultVignette,
      scanlines: p.defaultScanlines,
    }));
  }, []);

  const handleResetAdjustments = useCallback(() => {
    setAdjustments({ ...DEFAULT_ADJUSTMENTS });
    showBanner('Color adjustments reset');
  }, [showBanner]);

  const executeCapture = useCallback(async () => {
    if (!viewfinderRef.current) return;
    if (preferences.shutterSound) {
      playRetroShutterSound(preferences.shutterStyle ?? 'aero-chime');
    }
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 180);

    try {
      const result = await viewfinderRef.current.captureFrame({
        scaleFactor: 1,
        format: preferences.defaultExportFormat,
        jpegQuality: preferences.jpegQuality,
      });
      const nextIndex = photos.length + 1;
      const baseTitle =
        mode === 'editor' && editingPhotoTitle
          ? `${editingPhotoTitle}_edit`
          : `AeroCam_${String(nextIndex).padStart(3, '0')}`;

      const newPhoto: CapturedPhoto = {
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: baseTitle,
        dataUrl: result.dataUrl,
        createdAt: Date.now(),
        width: result.width,
        height: result.height,
        aspectRatio: captureSettings.aspectRatio,
        presetId,
        sourceLabel: mode === 'editor' ? 'Photo Editor' : cameraSource.label,
      };
      setPhotos((prev) => [newPhoto, ...prev]);
      showBanner(`Saved ${baseTitle} to Camera Roll`);
    } catch (err) {
      showBanner(
        err instanceof Error ? err.message : 'Enable live camera or import a photo before capturing.'
      );
    }
  }, [
    cameraSource.label,
    captureSettings.aspectRatio,
    editingPhotoTitle,
    mode,
    photos.length,
    preferences.defaultExportFormat,
    preferences.jpegQuality,
    preferences.shutterSound,
    preferences.shutterStyle,
    presetId,
    showBanner,
  ]);

  const handleTriggerCapture = useCallback(() => {
    if (countdownValue !== null) return;
    if (mode === 'live' && webcamStatus !== 'active') {
      void handleRequestWebcam();
      return;
    }

    const sec = mode === 'editor' ? 0 : captureSettings.timerSeconds;
    if (sec === 0) {
      void executeCapture();
      return;
    }

    let remaining = sec;
    setCountdownValue(remaining);
    if (preferences.countdownBeep) playCountdownBeep(false);

    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setCountdownValue(null);
        if (preferences.countdownBeep) playCountdownBeep(true);
        void executeCapture();
      } else {
        setCountdownValue(remaining);
        if (preferences.countdownBeep) playCountdownBeep(false);
      }
    }, 1000);
  }, [
    captureSettings.timerSeconds,
    countdownValue,
    executeCapture,
    handleRequestWebcam,
    mode,
    preferences.countdownBeep,
    webcamStatus,
  ]);

  const handleExportCurrent = useCallback(
    async (opts: {
      title: string;
      format: 'png' | 'jpeg';
      jpegQuality: number;
      scaleFactor: number;
      saveToRoll: boolean;
      downloadToDisk: boolean;
    }) => {
      if (!viewfinderRef.current) return;
      const result = await viewfinderRef.current.captureFrame({
        scaleFactor: opts.scaleFactor,
        format: opts.format,
        jpegQuality: opts.jpegQuality,
      });

      const filename = buildExportFilename(opts.title, opts.format);
      if (opts.saveToRoll) {
        const newPhoto: CapturedPhoto = {
          id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: opts.title.trim() || 'AeroCam_Export',
          dataUrl: result.dataUrl,
          createdAt: Date.now(),
          width: result.width,
          height: result.height,
          aspectRatio: captureSettings.aspectRatio,
          presetId,
          sourceLabel: mode === 'editor' ? 'Photo Editor' : cameraSource.label,
        };
        setPhotos((prev) => [newPhoto, ...prev]);
      }

      if (opts.downloadToDisk) {
        triggerDownload(result.dataUrl, filename);
        showBanner(`Exported ${filename}`);
      } else {
        showBanner(`Saved ${opts.title} to Camera Roll`);
      }
    },
    [cameraSource.label, captureSettings.aspectRatio, mode, presetId, showBanner]
  );

  const handleAddSticker = useCallback((stickerId: StickerId) => {
    const id = `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newLayer: OverlayLayer = {
      id,
      kind: 'sticker',
      stickerId,
      x: 0.38 + Math.random() * 0.24,
      y: 0.38 + Math.random() * 0.24,
      scale: 1,
      rotation: 0,
      opacity: 1,
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(id);
  }, []);

  const handleAddText = useCallback(
    (payload: { text: string; color: string; stroke: string; fontStyle: TextFontStyle }) => {
      const id = `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newLayer: OverlayLayer = {
        id,
        kind: 'text',
        text: payload.text,
        textColor: payload.color,
        textStroke: payload.stroke,
        fontStyle: payload.fontStyle,
        x: 0.5,
        y: 0.22,
        scale: 1,
        rotation: 0,
        opacity: 1,
      };
      setLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(id);
    },
    []
  );

  const handleMoveLayer = useCallback((id: string, x: number, y: number) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, x, y } : l)));
  }, []);

  const handleUpdateLayer = useCallback((id: string, patch: Partial<OverlayLayer>) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }, []);

  const handleMoveLayerOrder = useCallback((id: string, dir: 'up' | 'down') => {
    setLayers((prev) => moveLayerOrder(prev, id, dir));
  }, []);

  const handleDeleteLayer = useCallback(
    (id: string) => {
      setLayers((prev) => prev.filter((l) => l.id !== id));
      setSelectedLayerId((curr) => (curr === id ? null : curr));
      if (preferences.shutterSound) playStickerRemoveSound();
      showBanner('Sticker removed');
    },
    [preferences.shutterSound, showBanner]
  );

  const handleUndoLayer = useCallback(() => {
    setLayers((prev) => {
      if (prev.length > 0 && preferences.shutterSound) {
        playStickerRemoveSound();
      }
      return prev.slice(0, -1);
    });
  }, [preferences.shutterSound]);

  const handleClearLayers = useCallback(() => {
    setLayers([]);
    setSelectedLayerId(null);
    if (preferences.shutterSound) playStickerRemoveSound();
    showBanner('All stickers & text cleared');
  }, [preferences.shutterSound, showBanner]);

  const handleOpenPhotoInEditor = useCallback(
    (photo: CapturedPhoto) => {
      setMode('editor');
      setEditingImageUrl(photo.dataUrl);
      setEditingPhotoTitle(photo.title);
      setCaptureSettings((prev) => ({ ...prev, aspectRatio: photo.aspectRatio }));
      handleSelectPreset(photo.presetId);
      showBanner(`Opened ${photo.title} in Photo Editor`);
    },
    [handleSelectPreset, showBanner]
  );

  const handleImportImage = useCallback(
    (dataUrl: string, title: string) => {
      setMode('editor');
      setEditingImageUrl(dataUrl);
      setEditingPhotoTitle(title || 'Imported_Photo');
      showBanner(`Imported ${title} into Editor`);
    },
    [showBanner]
  );

  const handleReturnToLive = useCallback(() => {
    setMode('live');
    setEditingImageUrl(null);
    setEditingPhotoTitle(null);
    if (webcamStatus !== 'active') {
      void handleRequestWebcam();
    }
  }, [handleRequestWebcam, webcamStatus]);

  const handleDeletePhoto = useCallback(
    (id: string) => {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      showBanner('Removed photo from Camera Roll');
    },
    [showBanner]
  );

  const handleDownloadPhoto = useCallback((photo: CapturedPhoto) => {
    const ext = photo.dataUrl.startsWith('data:image/jpeg') ? 'jpeg' : 'png';
    triggerDownload(photo.dataUrl, buildExportFilename(photo.title, ext));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (isInput || activeDialog !== null) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTriggerCapture();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLayerId) {
        e.preventDefault();
        handleDeleteLayer(selectedLayerId);
      } else if (e.key === 'm' || e.key === 'M') {
        setCaptureSettings((prev) => ({ ...prev, mirror: !prev.mirror }));
      } else if (e.key === 'g' || e.key === 'G') {
        setCaptureSettings((prev) => ({ ...prev, showGrid: !prev.showGrid }));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setActiveDialog('save-export');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDialog, handleDeleteLayer, handleTriggerCapture, selectedLayerId]);

  return (
    <div className="min-h-screen w-full">
      <DesktopStudio
        viewfinderRef={viewfinderRef}
        mode={mode}
        editingPhotoTitle={editingPhotoTitle}
        editingImageUrl={editingImageUrl}
        onReturnToLive={handleReturnToLive}
        cameraSource={cameraSource}
        videoStream={videoStream}
        webcamStatus={webcamStatus}
        webcamError={webcamError}
        onRequestWebcam={handleRequestWebcam}
        captureSettings={captureSettings}
        onUpdateSettings={setCaptureSettings}
        presetId={presetId}
        onSelectPreset={handleSelectPreset}
        frameStyle={frameStyle}
        onSelectFrame={setFrameStyle}
        adjustments={adjustments}
        onChangeAdjustments={setAdjustments}
        onResetAdjustments={handleResetAdjustments}
        layers={layers}
        selectedLayerId={selectedLayerId}
        onSelectLayer={setSelectedLayerId}
        onMoveLayer={handleMoveLayer}
        onAddSticker={handleAddSticker}
        onAddText={handleAddText}
        onUpdateLayer={handleUpdateLayer}
        onMoveLayerOrder={handleMoveLayerOrder}
        onDeleteLayer={handleDeleteLayer}
        onUndoLayer={handleUndoLayer}
        onClearLayers={handleClearLayers}
        rightTab={rightTab}
        onChangeRightTab={setRightTab}
        countdownValue={countdownValue}
        flashActive={flashActive}
        onTriggerCapture={handleTriggerCapture}
        photos={photos}
        onOpenPhotoInEditor={handleOpenPhotoInEditor}
        onDeletePhoto={handleDeletePhoto}
        onDownloadPhoto={handleDownloadPhoto}
        onOpenDialog={setActiveDialog}
        showWallpaperBubbles={preferences.showWallpaperBubbles}
        statusBanner={statusBanner}
      />

      <MobileCamera
        viewfinderRef={viewfinderRef}
        mode={mode}
        editingImageUrl={editingImageUrl}
        onReturnToLive={handleReturnToLive}
        cameraSource={cameraSource}
        videoStream={videoStream}
        webcamStatus={webcamStatus}
        webcamError={webcamError}
        onRequestWebcam={handleRequestWebcam}
        captureSettings={captureSettings}
        onUpdateSettings={setCaptureSettings}
        presetId={presetId}
        onSelectPreset={handleSelectPreset}
        frameStyle={frameStyle}
        onSelectFrame={setFrameStyle}
        adjustments={adjustments}
        onChangeAdjustments={setAdjustments}
        layers={layers}
        selectedLayerId={selectedLayerId}
        onSelectLayer={setSelectedLayerId}
        onMoveLayer={handleMoveLayer}
        onAddSticker={handleAddSticker}
        onAddText={handleAddText}
        onUpdateLayer={handleUpdateLayer}
        onMoveLayerOrder={handleMoveLayerOrder}
        onDeleteLayer={handleDeleteLayer}
        onClearLayers={handleClearLayers}
        countdownValue={countdownValue}
        flashActive={flashActive}
        onTriggerCapture={handleTriggerCapture}
        photos={photos}
        onOpenPhotoInEditor={handleOpenPhotoInEditor}
        onDeletePhoto={handleDeletePhoto}
        onDownloadPhoto={handleDownloadPhoto}
        onOpenDialog={setActiveDialog}
        statusBanner={statusBanner}
      />

      <StudioDialogs
        activeDialog={activeDialog}
        onClose={() => setActiveDialog(null)}
        cameraSource={cameraSource}
        webcamStatus={webcamStatus}
        availableDevices={availableDevices}
        webcamStatusMsg={webcamError}
        onRequestWebcam={handleRequestWebcam}
        onImportImage={handleImportImage}
        captureSettings={captureSettings}
        onExportCurrent={handleExportCurrent}
        activePresetId={presetId}
        onSelectPreset={handleSelectPreset}
        preferences={preferences}
        onUpdatePreferences={setPreferences}
        onClearRoll={() => {
          setPhotos([]);
          showBanner('Camera Roll cleared');
        }}
        photos={photos}
        onOpenPhotoInEditor={handleOpenPhotoInEditor}
        onDeletePhoto={handleDeletePhoto}
        onDownloadPhoto={handleDownloadPhoto}
      />
    </div>
  );
}
