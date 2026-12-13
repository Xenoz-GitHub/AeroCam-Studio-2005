import type {
  AspectRatio,
  ColorAdjustments,
  EffectPresetId,
  FrameStyleId,
  OverlayLayer,
} from '../types/studio';
import {
  buildCssFilterString,
  computeTargetDimensions,
  formatRetroDateTimeStamp,
  getPresetById,
} from './presets';
import { getStickerMarkup } from '../components/StickerSvg';
import { TEXT_FONT_OPTIONS } from './stickers';

export interface RenderFrameOptions {
  sourceElement: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;
  sourceWidth: number;
  sourceHeight: number;
  aspectRatio: AspectRatio;
  presetId: EffectPresetId;
  adjustments: ColorAdjustments;
  frameStyle: FrameStyleId;
  layers: OverlayLayer[];
  mirror: boolean;
  zoom: number;
  dateStamp: boolean;
  flashPulse?: boolean;
  scaleFactor?: number;
  format?: 'png' | 'jpeg';
  jpegQuality?: number;
}

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`;
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = uri;
  });
}

export async function renderStudioFrame(options: RenderFrameOptions): Promise<{
  dataUrl: string;
  width: number;
  height: number;
}> {
  const {
    sourceElement,
    sourceWidth,
    sourceHeight,
    aspectRatio,
    presetId,
    adjustments,
    frameStyle,
    layers,
    mirror,
    zoom,
    dateStamp,
    flashPulse = false,
    scaleFactor = 1,
    format = 'png',
    jpegQuality = 0.92,
  } = options;

  const { width, height } = computeTargetDimensions(aspectRatio, scaleFactor);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  const preset = getPresetById(presetId);

  // 1. Draw base source with aspect-ratio cover crop + zoom + mirror + CSS filter
  const sw = Math.max(1, sourceWidth);
  const sh = Math.max(1, sourceHeight);
  const targetRatio = width / height;
  const srcRatio = sw / sh;

  let cropW = sw;
  let cropH = sh;
  if (srcRatio > targetRatio) {
    cropW = sh * targetRatio;
  } else {
    cropH = sw / targetRatio;
  }

  const effectiveZoom = Math.max(1, zoom);
  cropW /= effectiveZoom;
  cropH /= effectiveZoom;
  const sx = (sw - cropW) / 2;
  const sy = (sh - cropH) / 2;

  ctx.save();
  ctx.filter = buildCssFilterString(presetId, adjustments);
  if (mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(sourceElement, sx, sy, cropW, cropH, 0, 0, width, height);
  ctx.restore();

  // 2. Preset tint wash
  if (preset.tintOverlay) {
    ctx.save();
    ctx.fillStyle = preset.tintOverlay;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 3. Soft Aero bloom / glow pass
  if (adjustments.bloom > 0) {
    ctx.save();
    const alpha = Math.min(0.45, (adjustments.bloom / 100) * 0.42);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = alpha;
    ctx.filter = `blur(${Math.round(width * 0.015)}px) brightness(1.15)`;
    if (mirror) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(sourceElement, sx, sy, cropW, cropH, 0, 0, width, height);
    ctx.restore();
  }

  // 4. Optional flash boost
  if (flashPulse) {
    ctx.save();
    const flashGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      width * 0.05,
      width * 0.5,
      height * 0.45,
      width * 0.75
    );
    flashGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
    flashGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = flashGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 5. Scanlines (2003 webcam / Y2K cyber)
  if (adjustments.scanlines > 0) {
    ctx.save();
    const lineAlpha = (adjustments.scanlines / 100) * 0.22;
    ctx.fillStyle = `rgba(4, 20, 46, ${lineAlpha.toFixed(3)})`;
    const step = Math.max(3, Math.round(height / 180));
    for (let y = 0; y < height; y += step) {
      ctx.fillRect(0, y, width, 1);
    }
    ctx.restore();
  }

  // 6. Vignette
  if (adjustments.vignette > 0) {
    ctx.save();
    const vigAlpha = Math.min(0.7, (adjustments.vignette / 100) * 0.65);
    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.32,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(6, 18, 36, ${vigAlpha.toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 7. Stickers & Text Overlays
  for (const layer of layers) {
    const cx = layer.x * width;
    const cy = layer.y * height;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.globalAlpha = layer.opacity;

    if (layer.kind === 'sticker' && layer.stickerId) {
      try {
        const stickerImg = await loadSvgImage(getStickerMarkup(layer.stickerId));
        const baseSize = Math.min(width, height) * 0.17 * layer.scale;
        ctx.drawImage(stickerImg, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
      } catch {
        // Skip sticker if SVG failed to load
      }
    } else if (layer.kind === 'text' && layer.text) {
      const fontMeta = TEXT_FONT_OPTIONS.find((f) => f.id === layer.fontStyle) ?? TEXT_FONT_OPTIONS[0];
      const fontSize = Math.round(Math.min(width, height) * 0.065 * layer.scale);
      ctx.font = `700 ${fontSize}px ${fontMeta.cssFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, Math.round(fontSize * 0.14));
      ctx.strokeStyle = layer.textStroke ?? '#0c2c5c';
      ctx.strokeText(layer.text, 0, 0);
      ctx.fillStyle = layer.textColor ?? '#ffffff';
      ctx.fillText(layer.text, 0, 0);
    }

    ctx.restore();
  }

  // 8. Retro Digital Date Stamp
  if (dateStamp) {
    ctx.save();
    const stampText = formatRetroDateTimeStamp(Date.now());
    const stampSize = Math.max(16, Math.round(height * 0.042));
    ctx.font = `700 ${stampSize}px "VT323", "Silkscreen", monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    const xPos = width - Math.round(width * 0.038);
    const yPos = height - Math.round(height * 0.036);
    ctx.shadowColor = 'rgba(255, 110, 20, 0.85)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ff8a1f';
    ctx.fillText(stampText, xPos, yPos);
    ctx.restore();
  }

  // 9. Frame Overlay
  if (frameStyle === 'viewfinder-2004') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = Math.max(2, Math.round(width * 0.004));
    const pad = Math.round(width * 0.035);
    const arm = Math.round(width * 0.045);
    // 4 corners
    ctx.beginPath();
    ctx.moveTo(pad, pad + arm); ctx.lineTo(pad, pad); ctx.lineTo(pad + arm, pad);
    ctx.moveTo(width - pad - arm, pad); ctx.lineTo(width - pad, pad); ctx.lineTo(width - pad, pad + arm);
    ctx.moveTo(pad, height - pad - arm); ctx.lineTo(pad, height - pad); ctx.lineTo(pad + arm, height - pad);
    ctx.moveTo(width - pad - arm, height - pad); ctx.lineTo(width - pad, height - pad); ctx.lineTo(width - pad, height - pad - arm);
    ctx.stroke();
    ctx.restore();
  } else if (frameStyle === 'aero-glass') {
    ctx.save();
    const b = Math.round(Math.min(width, height) * 0.035);
    ctx.strokeStyle = 'rgba(215, 243, 255, 0.78)';
    ctx.lineWidth = b;
    ctx.strokeRect(b / 2, b / 2, width - b, height - b);
    ctx.strokeStyle = 'rgba(26, 102, 199, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(b, b, width - b * 2, height - b * 2);
    ctx.restore();
  } else if (frameStyle === 'y2k-pixel') {
    ctx.save();
    const barH = Math.round(height * 0.065);
    ctx.fillStyle = '#1863c7';
    ctx.fillRect(0, 0, width, barH);
    ctx.strokeStyle = '#dce3ec';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, width - 6, height - 6);
    ctx.font = `700 ${Math.round(barH * 0.5)}px Tahoma, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText('AeroCam_Shot.bmp', 12, barH / 2);
    ctx.restore();
  } else if (frameStyle === 'ms-paint-98') {
    ctx.save();
    const barH = Math.round(height * 0.055);
    const menuH = Math.round(height * 0.045);
    const botH = Math.round(height * 0.075);
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, width - 8, height - 8);
    ctx.fillStyle = '#000080';
    ctx.fillRect(4, 4, width - 8, barH);
    ctx.fillStyle = '#d4d0c8';
    ctx.fillRect(4, 4 + barH, width - 8, menuH);
    ctx.fillRect(4, height - botH - 4, width - 8, botH);
    ctx.font = `700 ${Math.round(barH * 0.55)}px Tahoma, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText('untitled - Paint', 14, 4 + barH / 2);
    ctx.font = `${Math.round(menuH * 0.55)}px Tahoma, sans-serif`;
    ctx.fillStyle = '#111111';
    ctx.fillText('File   Edit   View   Image   Options   Help', 14, 4 + barH + menuH / 2);
    const swatches = ['#000000', '#ffffff', '#ef4444', '#facc15', '#22c55e', '#0ea5e9', '#2563eb', '#a855f7'];
    const swSize = Math.round(botH * 0.52);
    swatches.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.fillRect(14 + idx * (swSize + 4), height - botH / 2 - swSize / 2 - 2, swSize, swSize);
      ctx.strokeStyle = '#404040';
      ctx.lineWidth = 1;
      ctx.strokeRect(14 + idx * (swSize + 4), height - botH / 2 - swSize / 2 - 2, swSize, swSize);
    });
    ctx.restore();
  } else if (frameStyle === 'notepad-y2k') {
    ctx.save();
    const barH = Math.round(height * 0.055);
    const menuH = Math.round(height * 0.045);
    ctx.strokeStyle = '#d4d0c8';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, width - 8, height - 8);
    ctx.fillStyle = '#000080';
    ctx.fillRect(4, 4, width - 8, barH);
    ctx.fillStyle = '#d4d0c8';
    ctx.fillRect(4, 4 + barH, width - 8, menuH);
    ctx.font = `700 ${Math.round(barH * 0.55)}px Tahoma, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText('Untitled - Notepad', 14, 4 + barH / 2);
    ctx.font = `${Math.round(menuH * 0.55)}px Tahoma, sans-serif`;
    ctx.fillStyle = '#111111';
    ctx.fillText('File   Edit   Search   Help', 14, 4 + barH + menuH / 2);
    ctx.restore();
  } else if (frameStyle === 'polaroid-2005') {
    ctx.save();
    const side = Math.round(width * 0.035);
    const bottom = Math.round(height * 0.13);
    ctx.fillStyle = '#f8fbff';
    ctx.fillRect(0, 0, width, side);
    ctx.fillRect(0, 0, side, height);
    ctx.fillRect(width - side, 0, side, height);
    ctx.fillRect(0, height - bottom, width, bottom);
    ctx.strokeStyle = '#b4c5dc';
    ctx.lineWidth = 2;
    ctx.strokeRect(side, side, width - side * 2, height - side - bottom);
    ctx.font = `700 ${Math.round(bottom * 0.34)}px Tahoma, Verdana, sans-serif`;
    ctx.fillStyle = '#1a5bb8';
    ctx.textAlign = 'center';
    ctx.fillText('AeroCam 2005', width / 2, height - bottom * 0.38);
    ctx.restore();
  }

  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const dataUrl = canvas.toDataURL(mime, format === 'jpeg' ? jpegQuality : undefined);
  return { dataUrl, width, height };
}
