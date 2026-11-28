import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFibonacciParticles,
  buildIcosahedron,
  DEFAULT_REEL_CONFIG,
  easeInOutExpo,
  easeInOutQuart,
  easeOutBack,
  easeOutExpo,
  formatTimecode,
  getBeatInfo,
  getFrameNumber,
  getSceneAtTime,
  project3D,
  REEL_DURATION,
  REEL_SCENES,
  REEL_TOTAL_FRAMES,
  rotate3D,
  segmentProgress,
  springOut,
} from './timeline';

test('REEL_SCENES cover [0, 15.0] seamlessly with zero gaps or overlaps', () => {
  assert.equal(REEL_SCENES.length, 6);
  assert.equal(REEL_SCENES[0].start, 0);
  assert.equal(REEL_SCENES[REEL_SCENES.length - 1].end, REEL_DURATION);
  for (let i = 1; i < REEL_SCENES.length; i++) {
    assert.equal(
      REEL_SCENES[i].start,
      REEL_SCENES[i - 1].end,
      `Scene ${i} should start exactly where scene ${i - 1} ends`
    );
  }
  assert.equal(DEFAULT_REEL_CONFIG.designerName, 'GRIDWORK');
  assert.equal(DEFAULT_REEL_CONFIG.accentColor, '#2563EB');
});

test('getSceneAtTime resolves boundary timestamps accurately', () => {
  assert.equal(getSceneAtTime(-1).id, 'gridwork-open');
  assert.equal(getSceneAtTime(0).id, 'gridwork-open');
  assert.equal(getSceneAtTime(2.5).id, 'five-languages');
  assert.equal(getSceneAtTime(5.0).id, 'bigo-velocity');
  assert.equal(getSceneAtTime(7.5).id, 'stipple-graph');
  assert.equal(getSceneAtTime(10.0).id, 'studio-montage');
  assert.equal(getSceneAtTime(12.5).id, 'gridwork-resolve');
  assert.equal(getSceneAtTime(15.0).id, 'gridwork-resolve');
  assert.equal(getSceneAtTime(99).id, 'gridwork-resolve');
});

test('Easing functions satisfy exact endpoint invariants (0 -> 0, 1 -> 1)', () => {
  const fns = [easeOutExpo, easeInOutExpo, easeInOutQuart, easeOutBack, springOut];
  for (const fn of fns) {
    assert.equal(fn(0), 0);
    assert.equal(fn(1), 1);
    assert.equal(fn(-0.5), 0);
    assert.equal(fn(1.5), 1);
  }
  assert.ok(easeOutBack(0.6) > 1.0, 'easeOutBack should overshoot slightly');
  assert.ok(easeOutExpo(0.25) > 0.75, 'easeOutExpo should decelerate quickly');
});

test('segmentProgress, formatTimecode, and getFrameNumber clamp and format cleanly', () => {
  assert.equal(segmentProgress(2.5, 2.5, 5.0), 0);
  assert.equal(segmentProgress(3.75, 2.5, 5.0), 0.5);
  assert.equal(segmentProgress(6.0, 2.5, 5.0), 1);
  assert.equal(formatTimecode(0), '00:00.00');
  assert.equal(formatTimecode(7.42), '00:07.42');
  assert.equal(formatTimecode(15), '00:15.00');
  assert.equal(getFrameNumber(0), 0);
  assert.equal(getFrameNumber(7.5), 450);
  assert.equal(getFrameNumber(15), REEL_TOTAL_FRAMES);
});

test('getBeatInfo aligns to 120 BPM (0.5s beats)', () => {
  const b0 = getBeatInfo(0);
  assert.equal(b0.beatIndex, 0);
  assert.equal(b0.impulse, 1);

  const b1 = getBeatInfo(0.5);
  assert.equal(b1.beatIndex, 1);
  assert.ok(b1.impulse > 0.99);

  const mid = getBeatInfo(0.75);
  assert.equal(mid.beatIndex, 1);
  assert.ok(mid.impulse < 0.05);
});

test('3D icosahedron and rotation math preserve unit sphere norms', () => {
  const ico = buildIcosahedron();
  assert.equal(ico.vertices.length, 12);
  assert.equal(ico.faces.length, 20);
  for (const v of ico.vertices) {
    const rotated = rotate3D(v, 0.7, 1.3, 0.4);
    const mag = Math.hypot(rotated.x, rotated.y, rotated.z);
    assert.ok(Math.abs(mag - 1) < 1e-6, '3D rotation must preserve unit vector length');
    const projected = project3D(rotated, 500, 4.0);
    assert.ok(Number.isFinite(projected.x) && Number.isFinite(projected.y));
    assert.ok(projected.scale > 0);
  }
});

test('buildFibonacciParticles produces deterministic count and unit coordinates', () => {
  const a = buildFibonacciParticles(240, 2026);
  const b = buildFibonacciParticles(240, 2026);
  assert.equal(a.length, 240);
  assert.deepEqual(a[42], b[42]);
  const mag = Math.hypot(a[100].base.x, a[100].base.y, a[100].base.z);
  assert.ok(Math.abs(mag - 1) < 1e-5);
});
