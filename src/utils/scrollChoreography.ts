export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface DevicePose {
  position: Vec3;
  rotation: Vec3;
  scale: number;
  warmMix: number;
}

export interface CartSummary {
  quantity: number;
  unitPrice: number;
  subtotal: number;
  shipping: number;
  total: number;
}

export const LOOP_UNIT_PRICE = 299;

export const LOOP_KEYFRAMES: ReadonlyArray<{ at: number; pose: DevicePose }> = [
  {
    at: 0.0,
    pose: {
      position: { x: 0.78, y: -0.04, z: 0.0 },
      rotation: { x: 0.07, y: -0.26, z: -0.02 },
      scale: 1.0,
      warmMix: 0.0,
    },
  },
  {
    at: 0.5,
    pose: {
      position: { x: 0.0, y: -1.72, z: 0.78 },
      rotation: { x: 0.58, y: 0.04, z: -Math.PI / 2 },
      scale: 1.15,
      warmMix: 0.12,
    },
  },
  {
    at: 1.0,
    pose: {
      position: { x: 0.0, y: 1.08, z: 1.65 },
      rotation: { x: -0.04, y: 0.15, z: 0.0 },
      scale: 1.24,
      warmMix: 1.0,
    },
  },
];

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function interpolateDevicePose(rawProgress: number, viewportWidth = 1440): DevicePose {
  const p = clamp01(rawProgress);

  let from = LOOP_KEYFRAMES[0];
  let to = LOOP_KEYFRAMES[LOOP_KEYFRAMES.length - 1];

  for (let i = 0; i < LOOP_KEYFRAMES.length - 1; i++) {
    const cur = LOOP_KEYFRAMES[i];
    const next = LOOP_KEYFRAMES[i + 1];
    if (p >= cur.at && p <= next.at) {
      from = cur;
      to = next;
      break;
    }
  }

  const span = to.at - from.at || 1;
  const localT = smoothstep01((p - from.at) / span);

  // Narrower viewports center the hero device below the hero text so copy stays legible
  const isMobile = viewportWidth < 768;
  const widthFactor = isMobile ? 0.0 : viewportWidth < 1100 ? 0.78 : 1.0;
  const mobileYOffset = isMobile ? -0.68 * (1 - smoothstep01(p * 2)) : 0;
  const mobileScale = isMobile ? 0.62 : viewportWidth < 1100 ? 0.88 : 1.0;

  return {
    position: {
      x: lerp(from.pose.position.x, to.pose.position.x, localT) * widthFactor,
      y: lerp(from.pose.position.y, to.pose.position.y, localT) + mobileYOffset,
      z: lerp(from.pose.position.z, to.pose.position.z, localT),
    },
    rotation: {
      x: lerp(from.pose.rotation.x, to.pose.rotation.x, localT),
      y: lerp(from.pose.rotation.y, to.pose.rotation.y, localT),
      z: lerp(from.pose.rotation.z, to.pose.rotation.z, localT),
    },
    scale: lerp(from.pose.scale, to.pose.scale, localT) * mobileScale,
    warmMix: lerp(from.pose.warmMix, to.pose.warmMix, localT),
  };
}

/**
 * Computes an SVG cubic Bezier path inside a 120x80 viewBox for the EQ / filter curve.
 * Morphs smoothly with phase and user knob values (knobA: tilt/slope, knobB: resonance).
 */
export function computeEqCurvePath(knobA: number, knobB: number, phase: number): string {
  const raw = Math.sin(phase) * 0.72 + (knobA - 0.5) * 0.55;
  const sign = raw >= 0 ? 1 : -1;
  const mag = Math.max(0.45, Math.min(1, Math.abs(raw)));
  const slope = sign * mag;
  const elbow = 18 + knobB * 18;

  const yStart = 40 + slope * 24;
  const yEnd = 40 - slope * 24;
  const c1y = yStart + slope * elbow * 0.15;
  const c2y = yEnd - slope * elbow * 0.15;

  return `M 14 ${yStart.toFixed(1)} C 56 ${c1y.toFixed(1)}, 64 ${c2y.toFixed(1)}, 106 ${yEnd.toFixed(1)}`;
}

export function calculateCartTotals(quantity: number, unitPrice = LOOP_UNIT_PRICE): CartSummary {
  const safeQty = Math.max(0, Math.floor(quantity));
  const subtotal = safeQty * unitPrice;
  const shipping = 0; // Free worldwide studio courier on LOOP orders
  return {
    quantity: safeQty,
    unitPrice,
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}
