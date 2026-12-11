/**
 * Procedural architectural surface & volumetric light-beam textures.
 */

import * as THREE from 'three';

/**
 * Brushed dark obsidian architectural plinth texture with subtle ice-blue address ticks.
 */
export function createCircuitBusTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#0a0a0c');
  grad.addColorStop(0.5, '#121216');
  grad.addColorStop(1, '#070709');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine architectural hairline grooves
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Subtle ice-blue centerline & edge tracks
  ctx.strokeStyle = 'rgba(188, 235, 250, 0.16)';
  ctx.lineWidth = 1.5;
  for (const ly of [56, 200]) {
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.lineTo(canvas.width, ly);
    ctx.stroke();
  }

  for (let x = 32; x < canvas.width; x += 32) {
    ctx.fillStyle = x % 128 === 0 ? 'rgba(188, 235, 250, 0.48)' : 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(x, canvas.height - 16, 1.5, x % 128 === 0 ? 12 : 6);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Architectural pale-ice lattice texture for allocated memory structures.
 */
export function createDataLatticeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dfe9ef';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(141, 221, 245, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Soft vertical gradient texture for volumetric atmospheric light cones.
 */
export function createVolumetricBeamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const vGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  vGrad.addColorStop(0, 'rgba(188, 235, 250, 0.45)');
  vGrad.addColorStop(0.45, 'rgba(188, 235, 250, 0.14)');
  vGrad.addColorStop(1, 'rgba(188, 235, 250, 0.0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
