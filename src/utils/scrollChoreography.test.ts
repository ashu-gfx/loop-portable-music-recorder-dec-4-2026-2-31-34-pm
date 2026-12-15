import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOOP_KEYFRAMES,
  interpolateDevicePose,
  computeEqCurvePath,
  calculateCartTotals,
} from './scrollChoreography';

test('interpolateDevicePose matches exact keyframes at 0, 0.5, and 1', () => {
  const hero = interpolateDevicePose(0, 1440);
  assert.equal(hero.position.x, LOOP_KEYFRAMES[0].pose.position.x);
  assert.equal(hero.rotation.z, LOOP_KEYFRAMES[0].pose.rotation.z);
  assert.equal(hero.warmMix, 0);

  const mid = interpolateDevicePose(0.5, 1440);
  assert.ok(Math.abs(mid.rotation.z - -Math.PI / 2) < 1e-6);
  assert.equal(mid.position.x, 0);

  const end = interpolateDevicePose(1, 1440);
  assert.equal(end.warmMix, 1);
  assert.equal(end.rotation.z, 0);
  assert.ok(end.scale > hero.scale);
});

test('interpolateDevicePose clamps out-of-range scroll progress safely', () => {
  const under = interpolateDevicePose(-0.4, 1440);
  const atZero = interpolateDevicePose(0, 1440);
  assert.deepEqual(under, atZero);

  const over = interpolateDevicePose(1.8, 1440);
  const atOne = interpolateDevicePose(1, 1440);
  assert.deepEqual(over, atOne);
});

test('interpolateDevicePose adjusts horizontal offset and scale on mobile viewports', () => {
  const desktopHero = interpolateDevicePose(0, 1440);
  const mobileHero = interpolateDevicePose(0, 390);
  assert.ok(mobileHero.position.x < desktopHero.position.x);
  assert.ok(mobileHero.scale < desktopHero.scale);
});

test('computeEqCurvePath returns a valid cubic Bezier SVG path that responds to knobs', () => {
  const pathA = computeEqCurvePath(0.2, 0.5, 0);
  const pathB = computeEqCurvePath(0.8, 0.5, 0);
  assert.ok(pathA.startsWith('M 14 '));
  assert.ok(pathA.includes(' C '));
  assert.notEqual(pathA, pathB);
});

test('calculateCartTotals computes subtotal and handles non-negative quantities', () => {
  const twoUnits = calculateCartTotals(2);
  assert.equal(twoUnits.subtotal, 598);
  assert.equal(twoUnits.total, 598);

  const negative = calculateCartTotals(-3);
  assert.equal(negative.quantity, 0);
  assert.equal(negative.total, 0);
});
