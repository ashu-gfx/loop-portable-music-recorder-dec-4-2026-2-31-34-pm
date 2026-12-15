import * as THREE from 'three';

/**
 * Generates a subtle tileable micro-grain bump texture so matte anodized aluminum
 * and soft-touch polycarbonate surfaces catch studio lighting realistically.
 */
export function createMicroGrainBumpMap(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    // Deterministic pseudo-random grain
    let seed = 1337;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = 118 + (seed % 22); // subtle 118..139 mid-gray grain
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Creates a crisp high-DPI vertical LOOP wordmark decal for the upper-right casing.
 */
export function createLoopWordmarkTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#D5D6DC';
    ctx.font = '700 104px "DM Sans", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOOP', canvas.width / 2, canvas.height / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export type TransportSymbol = 'prev' | 'rec' | 'pause' | 'play';

/**
 * Creates a crisp white transport icon texture for the coral-red keys.
 */
export function createTransportIconTexture(
  symbol: TransportSymbol,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#F7F7F8';
    const cx = size / 2;
    const cy = size / 2;

    if (symbol === 'prev') {
      // Vertical bar + left-pointing triangle (|<)
      ctx.fillRect(cx - 46, cy - 34, 13, 68);
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy);
      ctx.lineTo(cx + 38, cy - 36);
      ctx.lineTo(cx + 38, cy + 36);
      ctx.closePath();
      ctx.fill();
    } else if (symbol === 'rec') {
      // Solid circle
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fill();
    } else if (symbol === 'pause') {
      // Two vertical bars
      ctx.fillRect(cx - 32, cy - 34, 20, 68);
      ctx.fillRect(cx + 12, cy - 34, 20, 68);
    } else if (symbol === 'play') {
      // Right-pointing triangle
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy - 38);
      ctx.lineTo(cx + 42, cy);
      ctx.lineTo(cx - 26, cy + 38);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Creates a subtle acoustic speaker grille micro-mesh texture.
 */
export function createAcousticMeshTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#121315';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#09090A';
    const step = 8;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        ctx.beginPath();
        ctx.arc(x + ((y / step) % 2 ? step / 2 : 0), y + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a soft radial ambient contact shadow texture for grounding.
 */
export function createContactShadowTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(15, 16, 20, 0.34)');
    grad.addColorStop(0.5, 'rgba(15, 16, 20, 0.14)');
    grad.addColorStop(1, 'rgba(15, 16, 20, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
