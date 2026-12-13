import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eraser,
  Layers,
  Minus,
  Palette,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import type {
  ColorAdjustments,
  EffectPresetId,
  FrameStyleId,
  OverlayLayer,
  RightTabId,
  StickerId,
  TextFontStyle,
} from '../types/studio';
import {
  DEFAULT_ADJUSTMENTS,
  EFFECT_PRESETS,
  FRAME_STYLES,
  clampAdjustment,
  normalizeRotationDeg,
} from '../utils/presets';
import { STICKER_LIBRARY, TEXT_FONT_OPTIONS } from '../utils/stickers';
import { StickerSvg } from './StickerSvg';

interface RightToolboxProps {
  activeTab: RightTabId;
  onChangeTab: (tab: RightTabId) => void;
  allowedTabs?: RightTabId[];
  presetId: EffectPresetId;
  onSelectPreset: (id: EffectPresetId) => void;
  frameStyle: FrameStyleId;
  onSelectFrame: (id: FrameStyleId) => void;
  adjustments: ColorAdjustments;
  onChangeAdjustments: (next: ColorAdjustments) => void;
  onAddSticker: (id: StickerId) => void;
  onAddText: (payload: {
    text: string;
    color: string;
    stroke: string;
    fontStyle: TextFontStyle;
  }) => void;
  layers: OverlayLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<OverlayLayer>) => void;
  onMoveLayerOrder: (id: string, dir: 'up' | 'down') => void;
  onDeleteLayer: (id: string) => void;
  onClearLayers: () => void;
}

export const RightToolbox: React.FC<RightToolboxProps> = ({
  activeTab,
  onChangeTab,
  allowedTabs,
  presetId,
  onSelectPreset,
  frameStyle,
  onSelectFrame,
  adjustments,
  onChangeAdjustments,
  onAddSticker,
  onAddText,
  layers,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer,
  onMoveLayerOrder,
  onDeleteLayer,
  onClearLayers,
}) => {
  const [newText, setNewText] = useState('Summer 2005');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textStroke, setTextStroke] = useState('#0f4ea6');
  const [fontStyle, setFontStyle] = useState<TextFontStyle>('bold-y2k');

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) ?? null;

  const renderLayerInspector = (layer: OverlayLayer) => (
    <div className="win-bevel-out p-2 space-y-2 bg-[#eaf1fa]">
      <div className="flex items-center justify-between font-bold text-[11px] text-[#0f3f85]">
        <span className="truncate">
          {layer.kind === 'sticker' ? `Sticker: ${layer.stickerId}` : `Text: "${layer.text}"`}
        </span>
        <button
          type="button"
          onClick={() => onDeleteLayer(layer.id)}
          aria-label="Delete selected layer"
          className="win-btn px-2 py-0.5 text-[#9b1c1c] shrink-0 flex items-center gap-1 text-[10px] font-bold"
        >
          <Trash2 className="w-3 h-3" />
          Remove
        </button>
      </div>

      {/* Size Control (0.3x - 3.0x) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-bold">
          <label htmlFor="layer-scale-slider">Size</label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Shrink selected layer"
              onClick={() =>
                onUpdateLayer(layer.id, {
                  scale: Math.round(clampAdjustment(layer.scale - 0.15, 0.3, 3.0) * 100) / 100,
                })
              }
              className="win-btn px-1 py-0.5"
            >
              <Minus className="w-2.5 h-2.5" />
            </button>
            <span className="tabular-nums min-w-[36px] text-center">{layer.scale.toFixed(2)}x</span>
            <button
              type="button"
              aria-label="Enlarge selected layer"
              onClick={() =>
                onUpdateLayer(layer.id, {
                  scale: Math.round(clampAdjustment(layer.scale + 0.15, 0.3, 3.0) * 100) / 100,
                })
              }
              className="win-btn px-1 py-0.5"
            >
              <Plus className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
        <input
          id="layer-scale-slider"
          type="range"
          min={30}
          max={300}
          value={Math.round(layer.scale * 100)}
          onChange={(e) =>
            onUpdateLayer(layer.id, { scale: Number(e.target.value) / 100 })
          }
          className="retro-slider"
        />
      </div>

      {/* Rotation Control (-180 to +180 deg) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-bold">
          <label htmlFor="layer-rotate-slider">Rotate</label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Rotate left 15 degrees"
              onClick={() =>
                onUpdateLayer(layer.id, {
                  rotation: normalizeRotationDeg(layer.rotation - 15),
                })
              }
              className="win-btn px-1 py-0.5 flex items-center"
            >
              <RotateCcw className="w-2.5 h-2.5" />
            </button>
            <span className="tabular-nums min-w-[34px] text-center">{layer.rotation}°</span>
            <button
              type="button"
              aria-label="Rotate right 15 degrees"
              onClick={() =>
                onUpdateLayer(layer.id, {
                  rotation: normalizeRotationDeg(layer.rotation + 15),
                })
              }
              className="win-btn px-1 py-0.5 flex items-center"
            >
              <RotateCw className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              aria-label="Reset rotation and size"
              onClick={() => onUpdateLayer(layer.id, { rotation: 0, scale: 1 })}
              className="win-btn px-1.5 py-0.5 text-[9px]"
            >
              Reset
            </button>
          </div>
        </div>
        <input
          id="layer-rotate-slider"
          type="range"
          min={-180}
          max={180}
          value={layer.rotation}
          onChange={(e) =>
            onUpdateLayer(layer.id, { rotation: Number(e.target.value) })
          }
          className="retro-slider"
        />
      </div>

      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => onMoveLayerOrder(layer.id, 'up')}
          className="win-btn flex-1 py-1 font-bold text-[10px] flex items-center justify-center gap-1"
        >
          <ArrowUp className="w-3 h-3" />
          Forward
        </button>
        <button
          type="button"
          onClick={() => onMoveLayerOrder(layer.id, 'down')}
          className="win-btn flex-1 py-1 font-bold text-[10px] flex items-center justify-center gap-1"
        >
          <ArrowDown className="w-3 h-3" />
          Back
        </button>
      </div>
    </div>
  );

  const allTabs: { id: RightTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'presets', label: 'Presets', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'color', label: 'Color', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'stickers', label: 'Stickers', icon: <Sticker className="w-3.5 h-3.5" /> },
    { id: 'layers', label: `Layers (${layers.length})`, icon: <Layers className="w-3.5 h-3.5" /> },
  ];
  const tabs = allowedTabs ? allTabs.filter((t) => allowedTabs.includes(t.id)) : allTabs;

  return (
    <div className="flex flex-col h-full text-xs">
      {/* Classic Property Sheet Tabs */}
      <div
        className={`grid gap-1 mb-2 ${tabs.length === 2 ? 'grid-cols-2' : 'grid-cols-4'}`}
        role="tablist"
        aria-label="Studio Effects and Tools"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab(tab.id)}
              className={`win-btn px-1.5 py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold leading-tight whitespace-nowrap ${
                isActive ? 'win-btn-active-blue' : ''
              }`}
            >
              {tab.icon}
              <span className="truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="win-bevel-in bg-[#f4f7fb] p-2.5 flex-1 overflow-y-auto space-y-3">
        {activeTab === 'presets' && (
          <>
            <div>
              <div className="font-bold text-[#143d78] mb-1.5 text-[11px]">
                Frutiger Aero &amp; Y2K Presets
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {EFFECT_PRESETS.map((p) => {
                  const active = p.id === presetId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPreset(p.id)}
                      className={`win-btn p-1.5 text-left flex flex-col gap-1 ${
                        active ? 'win-btn-active-blue' : ''
                      }`}
                    >
                      <div
                        className="w-full h-6 border border-[#4d5a6b]"
                        style={{ background: p.swatchGradient }}
                      />
                      <span className="font-bold text-[11px] truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#c4cfde]">
              <div className="font-bold text-[#143d78] mb-1.5 text-[11px]">
                Retro Frame Overlays
              </div>
              <div className="space-y-1">
                {FRAME_STYLES.map((frame) => {
                  const active = frame.id === frameStyle;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => onSelectFrame(frame.id)}
                      className={`win-btn w-full px-2 py-1.5 text-left flex items-center justify-between ${
                        active ? 'win-btn-active-blue' : ''
                      }`}
                    >
                      <span className="font-bold text-[11px]">{frame.name}</span>
                      <span className={`text-[10px] ${active ? 'text-[#dbeeff]' : 'text-[#5a687a]'}`}>
                        {frame.id === 'none' ? 'Off' : 'On'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'color' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#143d78] text-[11px]">CCD Color Adjustments</span>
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
                  <label htmlFor={`adj-${ctrl.key}`} className="font-bold text-[#1f2f46]">
                    {ctrl.label}
                  </label>
                  <span className="tabular-nums text-[#3f4b5b] font-bold">
                    {adjustments[ctrl.key] > 0 && ctrl.min < 0 ? `+${adjustments[ctrl.key]}` : adjustments[ctrl.key]}
                  </span>
                </div>
                <input
                  id={`adj-${ctrl.key}`}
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

        {activeTab === 'stickers' && (
          <div className="space-y-3">
            {selectedLayer ? (
              renderLayerInspector(selectedLayer)
            ) : (
              <div className="win-well p-2 text-[10px] text-[#355278]">
                Click a sticker below to stamp it, then drag its corners to resize, top knob to rotate, or X to remove.
              </div>
            )}

            {/* Dedicated Sticker Remover Panel */}
            {layers.length > 0 && (
              <div className="win-bevel-out p-2 space-y-1.5 bg-[#fff6f6]">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-[11px] text-[#8a1c1c] flex items-center gap-1">
                    <Eraser className="w-3.5 h-3.5" />
                    Sticker Remover ({layers.length})
                  </span>
                  <button
                    type="button"
                    onClick={onClearLayers}
                    className="win-btn px-2 py-0.5 text-[10px] font-bold text-[#9b1c1c]"
                  >
                    Remove All
                  </button>
                </div>
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {[...layers].reverse().map((layer) => {
                    const isSel = layer.id === selectedLayerId;
                    const label =
                      layer.kind === 'sticker'
                        ? STICKER_LIBRARY.find((s) => s.id === layer.stickerId)?.name ??
                          layer.stickerId
                        : `Text: "${layer.text}"`;
                    return (
                      <div
                        key={layer.id}
                        className={`win-btn px-1.5 py-1 flex items-center justify-between gap-1 ${
                          isSel ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectLayer(layer.id)}
                          className="flex-1 text-left text-[10px] font-bold truncate"
                        >
                          {label}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${label}`}
                          onClick={() => onDeleteLayer(layer.id)}
                          className="win-btn px-1.5 py-0.5 text-[#9b1c1c] flex items-center gap-0.5 text-[10px] font-bold shrink-0"
                        >
                          <X className="w-2.5 h-2.5" />
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <div className="font-bold text-[#143d78] mb-1.5 text-[11px]">
                Click to Stamp Retro Graphics
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {STICKER_LIBRARY.map((sticker) => (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => onAddSticker(sticker.id)}
                    className="win-btn p-2 flex flex-col items-center gap-1 hover:bg-[#ebf5ff]"
                  >
                    <StickerSvg id={sticker.id} className="w-9 h-9" decorative />
                    <span className="text-[10px] font-bold truncate max-w-full">
                      {sticker.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'layers' && (
          <div className="space-y-3">
            {/* Add Text Overlay Form */}
            <div className="win-well p-2 space-y-2">
              <div className="font-bold text-[#143d78] text-[11px] flex items-center gap-1">
                <Type className="w-3.5 h-3.5" />
                Add Text Overlay
              </div>
              <input
                type="text"
                aria-label="Overlay text caption"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                maxLength={28}
                placeholder="Enter caption..."
                className="win-bevel-in w-full px-2 py-1 text-xs bg-white"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  aria-label="Text font style"
                  value={fontStyle}
                  onChange={(e) => setFontStyle(e.target.value as TextFontStyle)}
                  className="win-bevel-in px-1.5 py-1 text-[11px] bg-white"
                >
                  {TEXT_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1.5 justify-end">
                  <label className="flex items-center gap-1 text-[10px] font-bold">
                    Fill
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-6 h-5 border border-[#4d5a6b] cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-[10px] font-bold">
                    Edge
                    <input
                      type="color"
                      value={textStroke}
                      onChange={(e) => setTextStroke(e.target.value)}
                      className="w-6 h-5 border border-[#4d5a6b] cursor-pointer"
                    />
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (newText.trim()) {
                    onAddText({
                      text: newText.trim(),
                      color: textColor,
                      stroke: textStroke,
                      fontStyle,
                    });
                  }
                }}
                className="aero-gloss-btn w-full py-1.5 font-bold text-[11px]"
              >
                Add Text Layer
              </button>
            </div>

            {/* Active Layer Controls */}
            {selectedLayer && renderLayerInspector(selectedLayer)}

            {/* Layer List */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[#143d78] text-[11px]">
                  Canvas Stack ({layers.length})
                </span>
                {layers.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearLayers}
                    className="win-btn px-2 py-0.5 text-[10px] font-bold text-[#9b1c1c]"
                  >
                    Clear All
                  </button>
                )}
              </div>
              {layers.length === 0 ? (
                <div className="win-well p-3 text-center text-[11px] text-[#5a687a]">
                  No stickers or text added yet. Drag items directly on the preview once added.
                </div>
              ) : (
                <div className="space-y-1">
                  {[...layers].reverse().map((layer) => {
                    const active = layer.id === selectedLayerId;
                    return (
                      <div
                        key={layer.id}
                        className={`win-btn p-1.5 flex items-center justify-between gap-1.5 ${
                          active ? 'win-btn-active-blue' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectLayer(layer.id)}
                          className="flex-1 text-left font-bold text-[11px] truncate"
                        >
                          {layer.kind === 'sticker'
                            ? `Sticker: ${layer.stickerId}`
                            : `Text: "${layer.text}"`}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove layer ${layer.id}`}
                          onClick={() => onDeleteLayer(layer.id)}
                          className="win-btn px-1.5 py-0.5 text-[#9b1c1c]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
