import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Camera, FolderOpen, RefreshCw, RotateCw, X } from 'lucide-react';
import type {
  AspectRatio,
  CameraSource,
  CaptureSettings,
  ColorAdjustments,
  EffectPresetId,
  FrameStyleId,
  OverlayLayer,
  WebcamStatus,
} from '../types/studio';
import {
  buildCssFilterString,
  computeLayerRotationFromPointer,
  computeLayerScaleFromPointer,
  formatRetroDateTimeStamp,
  getPresetById,
} from '../utils/presets';
import { renderStudioFrame } from '../utils/canvasRenderer';
import { TEXT_FONT_OPTIONS } from '../utils/stickers';
import { StickerSvg } from './StickerSvg';

export interface ViewfinderHandle {
  captureFrame: (options?: {
    scaleFactor?: number;
    format?: 'png' | 'jpeg';
    jpegQuality?: number;
  }) => Promise<{ dataUrl: string; width: number; height: number }>;
}

interface ViewfinderCanvasProps {
  mode: 'live' | 'editor';
  editingImageUrl: string | null;
  cameraSource: CameraSource;
  videoStream: MediaStream | null;
  webcamStatus: WebcamStatus;
  webcamError: string | null;
  onRetryWebcam: () => void;
  onOpenImport: () => void;
  settings: CaptureSettings;
  presetId: EffectPresetId;
  adjustments: ColorAdjustments;
  frameStyle: FrameStyleId;
  layers: OverlayLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onMoveLayer: (id: string, x: number, y: number) => void;
  onUpdateLayer: (id: string, patch: Partial<OverlayLayer>) => void;
  onDeleteLayer: (id: string) => void;
  countdownValue: number | null;
  flashActive: boolean;
  compactMobile?: boolean;
}

type LayerInteraction =
  | { mode: 'move'; id: string; offsetX: number; offsetY: number }
  | { mode: 'resize'; id: string; baseCornerDist: number }
  | { mode: 'rotate'; id: string };

function getAspectStyle(ratio: AspectRatio): React.CSSProperties {
  switch (ratio) {
    case '16:9':
      return { aspectRatio: '16 / 9' };
    case '1:1':
      return { aspectRatio: '1 / 1' };
    case '3:2':
      return { aspectRatio: '3 / 2' };
    case '4:3':
    default:
      return { aspectRatio: '4 / 3' };
  }
}

function getMobileAspectFitStyle(ratio: AspectRatio): React.CSSProperties {
  switch (ratio) {
    case '16:9':
      return {
        width: 'min(100cqw, calc(100cqh * 16 / 9))',
        height: 'min(100cqh, calc(100cqw * 9 / 16))',
      };
    case '1:1':
      return {
        width: 'min(100cqw, 100cqh)',
        height: 'min(100cqw, 100cqh)',
      };
    case '3:2':
      return {
        width: 'min(100cqw, calc(100cqh * 3 / 2))',
        height: 'min(100cqh, calc(100cqw * 2 / 3))',
      };
    case '4:3':
    default:
      return {
        width: 'min(100cqw, calc(100cqh * 4 / 3))',
        height: 'min(100cqh, calc(100cqw * 3 / 4))',
      };
  }
}

export const ViewfinderCanvas = forwardRef<ViewfinderHandle, ViewfinderCanvasProps>(
  (
    {
      mode,
      editingImageUrl,
      cameraSource,
      videoStream,
      webcamStatus,
      webcamError,
      onRetryWebcam,
      onOpenImport,
      settings,
      presetId,
      adjustments,
      frameStyle,
      layers,
      selectedLayerId,
      onSelectLayer,
      onMoveLayer,
      onUpdateLayer,
      onDeleteLayer,
      countdownValue,
      flashActive,
      compactMobile = false,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const [interaction, setInteraction] = useState<LayerInteraction | null>(null);
    const [liveNow, setLiveNow] = useState<number>(() => Date.now());
    const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({
      width: compactMobile ? 340 : 640,
      height: compactMobile ? 255 : 480,
    });

    useEffect(() => {
      const tick = window.setInterval(() => {
        setLiveNow(Date.now());
      }, 1000);
      return () => window.clearInterval(tick);
    }, []);

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const updateSize = () => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setBoxSize({ width: rect.width, height: rect.height });
        }
      };
      updateSize();
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(updateSize);
        observer.observe(el);
        return () => observer.disconnect();
      }
      return undefined;
    }, [settings.aspectRatio]);

    useEffect(() => {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      if (mode === 'live' && videoStream) {
        videoEl.srcObject = videoStream;
        videoEl.play().catch(() => {});
      } else {
        videoEl.srcObject = null;
      }
    }, [videoStream, mode]);

    useEffect(() => {
      if (!interaction) return;

      const onWindowPointerMove = (e: PointerEvent) => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        if (interaction.mode === 'move') {
          const nx = Math.min(
            0.96,
            Math.max(0.04, (e.clientX - interaction.offsetX - rect.left) / rect.width)
          );
          const ny = Math.min(
            0.96,
            Math.max(0.04, (e.clientY - interaction.offsetY - rect.top) / rect.height)
          );
          onMoveLayer(interaction.id, nx, ny);
          return;
        }

        const activeLayer = layers.find((l) => l.id === interaction.id);
        if (!activeLayer) return;
        const centerX = rect.left + activeLayer.x * rect.width;
        const centerY = rect.top + activeLayer.y * rect.height;

        if (interaction.mode === 'resize') {
          const nextScale = computeLayerScaleFromPointer(
            centerX,
            centerY,
            e.clientX,
            e.clientY,
            interaction.baseCornerDist
          );
          onUpdateLayer(interaction.id, { scale: nextScale });
        } else if (interaction.mode === 'rotate') {
          const nextRotation = computeLayerRotationFromPointer(
            centerX,
            centerY,
            e.clientX,
            e.clientY
          );
          onUpdateLayer(interaction.id, { rotation: nextRotation });
        }
      };

      const onWindowPointerUp = () => {
        setInteraction(null);
      };

      window.addEventListener('pointermove', onWindowPointerMove);
      window.addEventListener('pointerup', onWindowPointerUp);
      window.addEventListener('pointercancel', onWindowPointerUp);
      return () => {
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerup', onWindowPointerUp);
        window.removeEventListener('pointercancel', onWindowPointerUp);
      };
    }, [interaction, layers, onMoveLayer, onUpdateLayer]);

    useImperativeHandle(ref, () => ({
      async captureFrame(opts) {
        const useWebcam =
          mode === 'live' &&
          Boolean(videoStream) &&
          Boolean(videoRef.current) &&
          videoRef.current!.videoWidth > 0;

        const useEditorImg = mode === 'editor' && Boolean(editingImageUrl) && Boolean(imgRef.current);

        if (!useWebcam && !useEditorImg) {
          throw new Error('No live camera stream or imported photo is active.');
        }

        const sourceEl = useWebcam ? videoRef.current! : imgRef.current!;
        const sw = useWebcam ? videoRef.current!.videoWidth : imgRef.current!.naturalWidth || 800;
        const sh = useWebcam ? videoRef.current!.videoHeight : imgRef.current!.naturalHeight || 600;

        return renderStudioFrame({
          sourceElement: sourceEl,
          sourceWidth: sw,
          sourceHeight: sh,
          aspectRatio: settings.aspectRatio,
          presetId,
          adjustments,
          frameStyle,
          layers,
          mirror: mode === 'live' ? settings.mirror : false,
          zoom: mode === 'live' ? settings.zoom : 1,
          dateStamp: settings.dateStamp,
          flashPulse: settings.flashEnabled,
          scaleFactor: opts?.scaleFactor ?? 1,
          format: opts?.format ?? 'png',
          jpegQuality: opts?.jpegQuality ?? 0.92,
        });
      },
    }));

    const isWebcamLive = mode === 'live' && webcamStatus === 'active' && Boolean(videoStream);
    const isEditorReady = mode === 'editor' && Boolean(editingImageUrl);
    const cssFilter = buildCssFilterString(presetId, adjustments);
    const preset = getPresetById(presetId);

    const minDim = Math.max(160, Math.min(boxSize.width, boxSize.height));
    const zoomScale = mode === 'live' ? settings.zoom : 1;
    const mirrorScale = mode === 'live' && settings.mirror ? -1 : 1;

    return (
      <div
        ref={containerRef}
        data-testid="studio-viewfinder"
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelectLayer(null);
        }}
        style={
          compactMobile
            ? getMobileAspectFitStyle(settings.aspectRatio)
            : getAspectStyle(settings.aspectRatio)
        }
        className={`relative ${
          compactMobile ? '' : 'h-full w-auto max-w-full max-h-full'
        } mx-auto overflow-hidden bg-[#071222] select-none win-bevel-in`}
      >
        {/* Live Webcam Video Feed */}
        {mode === 'live' && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${isWebcamLive ? 'block' : 'hidden'}`}
            style={{
              filter: cssFilter,
              transform: `scale(${mirrorScale * zoomScale}, ${zoomScale})`,
              transformOrigin: 'center center',
            }}
          />
        )}

        {/* Editor Photo Feed */}
        {isEditorReady && (
          <img
            ref={imgRef}
            src={editingImageUrl!}
            alt="Photo being edited"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              filter: cssFilter,
              transform: `scale(${zoomScale}, ${zoomScale})`,
              transformOrigin: 'center center',
            }}
          />
        )}

        {/* Empty / Offline Real Camera Screen (No Mock Background) */}
        {mode === 'live' && !isWebcamLive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-[#071426] via-[#0b1f3b] to-[#071426] text-[#d6ebff]">
            <div className="aero-gloss-btn w-12 h-12 rounded-full flex items-center justify-center mb-2.5">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <div className="font-pixel text-xs text-[#7dd3fc] mb-1">
              {webcamStatus === 'requesting'
                ? 'INITIALIZING LIVE CAMERA...'
                : webcamStatus === 'denied'
                ? 'CAMERA PERMISSION REQUIRED'
                : 'NO LIVE CAMERA DETECTED'}
            </div>
            <p className="text-[11px] text-[#b4cde8] max-w-xs leading-snug mb-3">
              {webcamError ??
                'Allow camera access in your browser to stream real-time video with live Frutiger Aero filters and adjustments.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onRetryWebcam}
                className="aero-gloss-btn px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 min-h-[40px]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Enable Live Camera
              </button>
              <button
                type="button"
                onClick={onOpenImport}
                className="win-btn px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 min-h-[40px]"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#1a66c7]" />
                Import Photo
              </button>
            </div>
          </div>
        )}

        {/* Live Optical Effects & Adjustments (applied on live video or editor image) */}
        {(isWebcamLive || isEditorReady) && (
          <>
            {preset.tintOverlay && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{ backgroundColor: preset.tintOverlay }}
              />
            )}

            {adjustments.bloom > 0 && (
              <div
                className="pointer-events-none absolute inset-0 mix-blend-screen"
                style={{
                  opacity: Math.min(0.45, (adjustments.bloom / 100) * 0.42),
                  background:
                    'radial-gradient(circle at 50% 35%, rgba(186, 240, 255, 0.7), rgba(56, 189, 248, 0.15) 60%, transparent 100%)',
                }}
              />
            )}

            {presetId === 'frutiger-prism' && (
              <div
                className="pointer-events-none absolute inset-0 mix-blend-screen opacity-55"
                style={{
                  background:
                    'radial-gradient(circle at 46% 52%, transparent 24%, rgba(250, 204, 21, 0.35) 36%, rgba(56, 189, 248, 0.42) 48%, rgba(52, 211, 153, 0.28) 60%, transparent 74%)',
                }}
              />
            )}

            {adjustments.scanlines > 0 && (
              <div
                className="pointer-events-none absolute inset-0 ccd-scanlines"
                style={{ opacity: adjustments.scanlines / 100 }}
              />
            )}

            {adjustments.vignette > 0 && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle, transparent 48%, rgba(6, 18, 36, ${
                    (adjustments.vignette / 100) * 0.72
                  }) 100%)`,
                }}
              />
            )}
          </>
        )}

        {/* Rule of Thirds Grid */}
        {settings.showGrid && (
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="border border-white/25" />
            ))}
          </div>
        )}

        {/* Frame Overlay Preview */}
        {frameStyle === 'viewfinder-2004' && (
          <div className="pointer-events-none absolute inset-3 border border-white/20">
            <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white/90" />
            <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white/90" />
            <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white/90" />
            <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white/90" />
          </div>
        )}
        {frameStyle === 'aero-glass' && (
          <div className="pointer-events-none absolute inset-0 border-[10px] border-[#d8f3ff]/75 shadow-[inset_0_0_0_2px_rgba(26,102,199,0.65)]" />
        )}
        {frameStyle === 'y2k-pixel' && (
          <div className="pointer-events-none absolute inset-0 border-4 border-[#dce3ec]">
            <div className="aero-titlebar px-2 py-0.5 text-[10px] font-bold">AeroCam_Shot.bmp</div>
          </div>
        )}
        {frameStyle === 'ms-paint-98' && (
          <div className="pointer-events-none absolute inset-0 border-4 border-[#c0c0c0] flex flex-col justify-between">
            <div>
              <div className="bg-[#000080] text-white px-2 py-0.5 text-[10px] font-bold flex items-center justify-between">
                <span>untitled - Paint</span>
                <span className="text-[9px]">[_][□][X]</span>
              </div>
              <div className="bg-[#d4d0c8] text-[#111] px-2 py-0.5 text-[9px] border-b border-[#808080]">
                File &nbsp; Edit &nbsp; View &nbsp; Image &nbsp; Options &nbsp; Help
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div className="bg-[#d4d0c8] border-t border-r border-[#808080] p-1 grid grid-cols-2 gap-0.5 w-9">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span key={i} className="w-3 h-3 bg-[#ececec] border border-[#808080]" />
                ))}
              </div>
              <div className="flex-1 bg-[#d4d0c8] border-t border-[#808080] px-2 py-1 flex items-center gap-1">
                {['#000000', '#ffffff', '#ef4444', '#facc15', '#22c55e', '#0ea5e9', '#2563eb', '#a855f7'].map((c) => (
                  <span key={c} className="w-3 h-3 border border-[#404040]" style={{ backgroundColor: c }} />
                ))}
                <span className="ml-auto text-[9px] text-[#222]">For Help, click Help Topics</span>
              </div>
            </div>
          </div>
        )}
        {frameStyle === 'notepad-y2k' && (
          <div className="pointer-events-none absolute inset-0 border-4 border-[#d4d0c8] flex flex-col justify-between">
            <div>
              <div className="bg-[#000080] text-white px-2 py-0.5 text-[10px] font-bold flex items-center justify-between">
                <span>Untitled - Notepad</span>
                <span className="text-[9px]">[_][□][X]</span>
              </div>
              <div className="bg-[#d4d0c8] text-[#111] px-2 py-0.5 text-[9px] border-b border-[#808080]">
                File &nbsp; Edit &nbsp; Search &nbsp; Help
              </div>
            </div>
            <div className="bg-[#d4d0c8] border-t border-[#808080] px-2 py-0.5 text-[9px] text-[#222]">
              Ln 1, Col 1 · AeroCam Memo
            </div>
          </div>
        )}
        {frameStyle === 'polaroid-2005' && (
          <div className="pointer-events-none absolute inset-0 border-t-[10px] border-x-[10px] border-b-[34px] border-[#f8fbff] shadow-[inset_0_0_0_1px_#b4c5dc]">
            <span className="absolute -bottom-7 left-0 right-0 text-center text-[11px] font-bold text-[#1a5bb8]">
              AeroCam 2005
            </span>
          </div>
        )}

        {/* Interactive Overlay Layers (Stickers & Text with Drag, Corner Resize & 360 Rotate) */}
        {layers.map((layer) => {
          const isSelected = selectedLayerId === layer.id;
          const fontMeta =
            TEXT_FONT_OPTIONS.find((f) => f.id === layer.fontStyle) ?? TEXT_FONT_OPTIONS[0];
          const stickerPx = Math.max(20, Math.round(minDim * 0.17 * layer.scale));
          const fontPx = Math.max(12, Math.round(minDim * 0.065 * layer.scale));
          const layerLabel =
            layer.kind === 'sticker' ? layer.stickerId ?? 'sticker' : layer.text ?? 'text';

          const startMove = (e: React.PointerEvent<HTMLDivElement>) => {
            e.stopPropagation();
            onSelectLayer(layer.id);
            const rect = containerRef.current?.getBoundingClientRect();
            if (!rect) return;
            const centerX = rect.left + layer.x * rect.width;
            const centerY = rect.top + layer.y * rect.height;
            setInteraction({
              mode: 'move',
              id: layer.id,
              offsetX: e.clientX - centerX,
              offsetY: e.clientY - centerY,
            });
          };

          const startResize = (e: React.PointerEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            onSelectLayer(layer.id);
            const rect = containerRef.current?.getBoundingClientRect();
            if (!rect) return;
            const centerX = rect.left + layer.x * rect.width;
            const centerY = rect.top + layer.y * rect.height;
            const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
            const baseCornerDist = Math.max(12, dist / Math.max(0.3, layer.scale));
            setInteraction({
              mode: 'resize',
              id: layer.id,
              baseCornerDist,
            });
          };

          const startRotate = (e: React.PointerEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            onSelectLayer(layer.id);
            setInteraction({
              mode: 'rotate',
              id: layer.id,
            });
          };

          return (
            <div
              key={layer.id}
              data-testid={`canvas-layer-${layer.id}`}
              data-layer-kind={layer.kind}
              data-scale={layer.scale}
              data-rotation={layer.rotation}
              onPointerDown={startMove}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLayer(layer.id);
              }}
              style={{
                left: `${layer.x * 100}%`,
                top: `${layer.y * 100}%`,
                opacity: layer.opacity,
                transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
              }}
              className={`absolute cursor-move touch-none p-1.5 ${
                isSelected
                  ? 'border-2 border-[#3da5f5] bg-[#1a66c7]/15 shadow-[0_0_0_1px_rgba(255,255,255,0.8)]'
                  : 'hover:ring-1 hover:ring-white/60'
              }`}
            >
              {layer.kind === 'sticker' && layer.stickerId ? (
                <div style={{ width: `${stickerPx}px`, height: `${stickerPx}px` }}>
                  <StickerSvg id={layer.stickerId} className="w-full h-full pointer-events-none" />
                </div>
              ) : (
                <span
                  style={{
                    fontFamily: fontMeta.cssFamily,
                    fontSize: `${fontPx}px`,
                    lineHeight: 1.1,
                    color: layer.textColor ?? '#ffffff',
                    WebkitTextStroke: `${Math.max(1, Math.round(fontPx * 0.08))}px ${
                      layer.textStroke ?? '#0c2c5c'
                    }`,
                    textShadow: '0 2px 4px rgba(0,0,0,0.45)',
                  }}
                  className="font-bold whitespace-nowrap pointer-events-none px-1 block"
                >
                  {layer.text}
                </span>
              )}

              {isSelected && (
                <>
                  {/* Top Stem + Glossy Rotation Knob */}
                  <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <button
                      type="button"
                      aria-label={`Rotate ${layerLabel}`}
                      title="Drag to rotate (360°)"
                      onPointerDown={startRotate}
                      onClick={(e) => e.stopPropagation()}
                      className="pointer-events-auto aero-gloss-btn w-5 h-5 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing shadow"
                    >
                      <RotateCw className="w-3 h-3 text-white" />
                    </button>
                    <span className="w-0.5 h-2.5 bg-[#3da5f5]" />
                  </div>

                  {/* On-Canvas Sticker Remover Button */}
                  <button
                    type="button"
                    aria-label={`Remove ${layerLabel}`}
                    title="Remove sticker (Del)"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteLayer(layer.id);
                    }}
                    className="absolute -top-7 -right-3 w-5 h-5 rounded-full bg-gradient-to-b from-[#ff7a7a] to-[#c91c1c] border border-white text-white flex items-center justify-center shadow cursor-pointer hover:brightness-110 active:scale-95"
                  >
                    <X className="w-3 h-3" />
                  </button>

                  {/* 4 Corner Resize Handles */}
                  <button
                    type="button"
                    aria-label={`Resize ${layerLabel} top left`}
                    title="Drag corner to resize"
                    onPointerDown={startResize}
                    onClick={(e) => e.stopPropagation()}
                    className="win-btn absolute -top-2 -left-2 w-3.5 h-3.5 p-0 border border-[#144ea3] cursor-nwse-resize"
                  />
                  <button
                    type="button"
                    aria-label={`Resize ${layerLabel} top right`}
                    title="Drag corner to resize"
                    onPointerDown={startResize}
                    onClick={(e) => e.stopPropagation()}
                    className="win-btn absolute -top-2 -right-2 w-3.5 h-3.5 p-0 border border-[#144ea3] cursor-nesw-resize"
                  />
                  <button
                    type="button"
                    aria-label={`Resize ${layerLabel} bottom left`}
                    title="Drag corner to resize"
                    onPointerDown={startResize}
                    onClick={(e) => e.stopPropagation()}
                    className="win-btn absolute -bottom-2 -left-2 w-3.5 h-3.5 p-0 border border-[#144ea3] cursor-nesw-resize"
                  />
                  <button
                    type="button"
                    aria-label={`Resize ${layerLabel} bottom right`}
                    title="Drag corner to resize"
                    onPointerDown={startResize}
                    onClick={(e) => e.stopPropagation()}
                    className="win-btn absolute -bottom-2 -right-2 w-3.5 h-3.5 p-0 border border-[#144ea3] cursor-nwse-resize"
                  />
                </>
              )}
            </div>
          );
        })}

        {/* Classic LCD HUD Readouts (Live Mode when active) */}
        {isWebcamLive && (
          <div
            className={`pointer-events-none absolute left-3 right-3 flex items-center justify-between text-[11px] font-pixel text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] ${
              frameStyle === 'ms-paint-98' || frameStyle === 'notepad-y2k'
                ? 'top-11'
                : frameStyle === 'y2k-pixel'
                ? 'top-7'
                : frameStyle === 'aero-glass' || frameStyle === 'polaroid-2005'
                ? 'top-4 left-4 right-4'
                : 'top-2.5'
            }`}
          >
            <span className="bg-[#0b2342]/65 px-1.5 py-0.5 border border-white/25">
              LIVE CAM · {cameraSource.quality.toUpperCase()} · {settings.aspectRatio}
            </span>
            <span className="bg-[#0b2342]/65 px-1.5 py-0.5 border border-white/25 tabular-nums">
              {zoomScale.toFixed(1)}x
            </span>
          </div>
        )}

        {/* Retro Date Stamp */}
        {(isWebcamLive || isEditorReady) && settings.dateStamp && (
          <div
            className={`pointer-events-none absolute right-3 font-lcd text-lg sm:text-xl font-bold tracking-wider ${
              frameStyle === 'polaroid-2005'
                ? 'bottom-10 right-4'
                : frameStyle === 'ms-paint-98'
                ? 'bottom-7 right-3'
                : frameStyle === 'notepad-y2k'
                ? 'bottom-6 right-3'
                : frameStyle === 'aero-glass'
                ? 'bottom-4 right-4'
                : 'bottom-2.5'
            }`}
            style={{
              color: '#ff8a1f',
              textShadow: '0 0 6px rgba(255, 118, 20, 0.85), 1px 1px 0 rgba(0,0,0,0.65)',
            }}
          >
            {formatRetroDateTimeStamp(liveNow)}
          </div>
        )}

        {/* Self-Timer Countdown Overlay */}
        {countdownValue !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#061830]/45 backdrop-blur-[1px]">
            <div className="aero-gloss-btn w-24 h-24 rounded-full flex items-center justify-center font-pixel text-4xl">
              {countdownValue}
            </div>
          </div>
        )}

        {/* Shutter Flash Pulse */}
        {flashActive && (
          <div className="pointer-events-none absolute inset-0 bg-white animate-pulse" />
        )}
      </div>
    );
  }
);

ViewfinderCanvas.displayName = 'ViewfinderCanvas';
