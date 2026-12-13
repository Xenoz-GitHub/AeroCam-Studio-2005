import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ADJUSTMENTS,
  buildCssFilterString,
  buildExportFilename,
  clampAdjustment,
  computeLayerRotationFromPointer,
  computeLayerScaleFromPointer,
  computeTargetDimensions,
  formatRetroDateStamp,
  formatRetroDateTimeStamp,
  moveLayerOrder,
  normalizeRotationDeg,
} from './presets';
import type { OverlayLayer } from '../types/studio';

test('clampAdjustment constrains values within bounds and handles NaN', () => {
  assert.equal(clampAdjustment(120, -50, 50), 50);
  assert.equal(clampAdjustment(-99, -50, 50), -50);
  assert.equal(clampAdjustment(12, -50, 50), 12);
  assert.equal(clampAdjustment(Number.NaN, -50, 50), -50);
});

test('buildCssFilterString combines preset base and user adjustments', () => {
  const natural = buildCssFilterString('natural-ccd', DEFAULT_ADJUSTMENTS);
  assert.match(natural, /brightness\(1\.02\)/);
  assert.match(natural, /contrast\(1\.04\)/);

  const boosted = buildCssFilterString('aero-bloom', {
    ...DEFAULT_ADJUSTMENTS,
    brightness: 20,
    saturation: 30,
  });
  assert.match(boosted, /brightness\(1\.26\)/);
  assert.match(boosted, /saturate\(1\.54\)/);
});

test('computeTargetDimensions respects aspect ratios and scale factor', () => {
  assert.deepEqual(computeTargetDimensions('4:3', 1), { width: 800, height: 600 });
  assert.deepEqual(computeTargetDimensions('16:9', 1), { width: 960, height: 540 });
  assert.deepEqual(computeTargetDimensions('1:1', 2), { width: 1440, height: 1440 });
  assert.deepEqual(computeTargetDimensions('3:2', 1), { width: 900, height: 600 });
});

test('moveLayerOrder reorders layers up and down safely', () => {
  const layers: OverlayLayer[] = [
    { id: 'a', kind: 'sticker', x: 0.2, y: 0.2, scale: 1, rotation: 0, opacity: 1, stickerId: 'aqua-star' },
    { id: 'b', kind: 'sticker', x: 0.5, y: 0.5, scale: 1, rotation: 0, opacity: 1, stickerId: 'aero-bubble' },
    { id: 'c', kind: 'text', x: 0.7, y: 0.7, scale: 1, rotation: 0, opacity: 1, text: 'Hi' },
  ];

  const movedUp = moveLayerOrder(layers, 'a', 'up');
  assert.deepEqual(movedUp.map((l) => l.id), ['b', 'a', 'c']);

  const movedDown = moveLayerOrder(movedUp, 'c', 'down');
  assert.deepEqual(movedDown.map((l) => l.id), ['b', 'c', 'a']);

  const edge = moveLayerOrder(layers, 'a', 'down');
  assert.deepEqual(edge.map((l) => l.id), ['a', 'b', 'c']);
});

test('formatRetroDateStamp and formatRetroDateTimeStamp format compact date and live HH:MM:SS', () => {
  const ts = new Date(2005, 11, 13, 14, 5, 9).getTime();
  assert.equal(formatRetroDateStamp(ts), "'05 12 13");
  assert.equal(formatRetroDateTimeStamp(ts), "'05 12 13 14:05:09");
});

test('buildExportFilename sanitizes title and appends format extension', () => {
  assert.equal(buildExportFilename('Aqua Tank #1!', 'png'), 'aqua_tank_1.png');
  assert.equal(buildExportFilename('   ', 'jpeg'), 'aerocam_photo.jpg');
});

test('computeLayerRotationFromPointer computes 360-degree clockwise angle relative to top', () => {
  assert.equal(computeLayerRotationFromPointer(100, 100, 100, 40), 0);
  assert.equal(computeLayerRotationFromPointer(100, 100, 160, 100), 90);
  assert.equal(computeLayerRotationFromPointer(100, 100, 40, 100), -90);
  assert.equal(computeLayerRotationFromPointer(100, 100, 100, 180), 180);
  assert.equal(normalizeRotationDeg(270), -90);
  assert.equal(normalizeRotationDeg(-270), 90);
});

test('computeLayerScaleFromPointer computes clamped scale from pointer distance', () => {
  assert.equal(computeLayerScaleFromPointer(100, 100, 130, 140, 50), 1);
  assert.equal(computeLayerScaleFromPointer(100, 100, 160, 180, 50), 2);
  assert.equal(computeLayerScaleFromPointer(100, 100, 103, 104, 50), 0.3);
  assert.equal(computeLayerScaleFromPointer(100, 100, 400, 500, 50), 3);
});
