/**
 * Crystal-Coral Proportional 3D Memory World Builder.
 * Free memory: Crystal blue (#A9DDF2) translucent glass.
 * Successful allocation: Soft green (#7ED9A0) illuminated segments.
 * Scanning/searching: Soft coral / Rose quartz (#FF8F91 / #E8B6CA).
 * Failed allocation / insufficient: Muted red (#E07A82).
 */

import * as THREE from 'three';
import { createDataLatticeTexture } from './textures.js';

export const TOTAL_MEMORY_SPAN = 26;
export const BLOCK_HEIGHT = 2.28;
export const BLOCK_DEPTH = 2.65;
const SEGMENT_SEAM = 0.08;

let sharedLatticeTexture = null;
function getLatticeTexture() {
  if (!sharedLatticeTexture) {
    sharedLatticeTexture = createDataLatticeTexture();
  }
  return sharedLatticeTexture;
}

export function createTextSprite(primaryText, secondaryText = '', accentColor = '#A9DDF2') {
  const canvas = document.createElement('canvas');
  canvas.width = 380;
  canvas.height = 132;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(11, 13, 19, 0.9)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.5;
  roundRect(ctx, 10, 10, canvas.width - 20, canvas.height - 20, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#F4F0ED';
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(primaryText, canvas.width / 2, secondaryText ? 45 : 66);

  if (secondaryText) {
    ctx.fillStyle = accentColor;
    ctx.font = '500 21px "DM Mono", monospace';
    ctx.fillText(secondaryText, canvas.width / 2, 88);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.55, 0.9, 1);
  return sprite;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function disposeGroupChildren(group) {
  const latticeTex = sharedLatticeTexture;
  while (group.children.length > 0) {
    const child = group.children.pop();
    child.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (const m of mats) {
          if (m.map && m.map !== latticeTex) m.map.dispose();
          m.dispose();
        }
      }
    });
  }
}

export function computeSegmentLayout(segments, totalSpan = TOTAL_MEMORY_SPAN) {
  const totalMemory = segments.reduce((sum, s) => sum + s.size, 0);
  if (totalMemory <= 0 || segments.length === 0) {
    return { totalMemory: 0, items: [] };
  }

  const usableSpan = totalSpan - Math.max(0, segments.length - 1) * SEGMENT_SEAM;
  let cursorX = -totalSpan / 2;

  const items = segments.map((seg) => {
    const width = Math.max(0.28, (seg.size / totalMemory) * usableSpan);
    const centerX = cursorX + width / 2;
    cursorX += width + SEGMENT_SEAM;
    return {
      segment: seg,
      width,
      centerX
    };
  });

  return { totalMemory, items };
}

export function buildMemoryBlocksGroup(group, step) {
  disposeGroupChildren(group);
  const byId = new Map();
  const byAddress = new Map();
  const interactiveMeshes = [];

  const segments = step?.segments || [];
  const { items } = computeSegmentLayout(segments);

  const inspectingHole =
    step?.type === 'CHECK_HOLE' || step?.type === 'HOLE_REJECT' || step?.type === 'HOLE_MATCH'
      ? step.hole
      : null;

  for (const item of items) {
    const { segment, width, centerX } = item;
    const isAllocated = segment.type === 'allocated';
    const isInspecting = inspectingHole && segment.id === inspectingHole.id;
    const isRejectedHole = step?.type === 'HOLE_REJECT' && isInspecting;
    const isMatchedHole = step?.type === 'HOLE_MATCH' && isInspecting;

    // Crystal Blue (#A9DDF2) for free holes, Soft Green (#7ED9A0) for allocated
    let colorHex = 0xa9ddf2;
    let emissiveHex = 0x2a576b;
    let edgeHex = 0xa9ddf2;
    let opacity = 0.28;
    let badgeAccent = '#A9DDF2';

    if (isAllocated) {
      colorHex = 0x7ed9a0;
      emissiveHex = 0x2a6943;
      edgeHex = 0x7ed9a0;
      opacity = 0.66;
      badgeAccent = '#7ED9A0';
    }

    // Soft Coral (#FF8F91) when scanning/searching
    if (isInspecting && !isRejectedHole && !isMatchedHole) {
      colorHex = 0xff8f91;
      emissiveHex = 0x80373b;
      edgeHex = 0xff8f91;
      opacity = 0.56;
      badgeAccent = '#FF8F91';
    } else if (isRejectedHole) {
      colorHex = 0xe07a82;
      emissiveHex = 0x722830;
      edgeHex = 0xe07a82;
      opacity = 0.52;
      badgeAccent = '#E07A82';
    } else if (isMatchedHole) {
      colorHex = 0x7ed9a0;
      emissiveHex = 0x2f754a;
      edgeHex = 0x7ed9a0;
      opacity = 0.68;
      badgeAccent = '#7ED9A0';
    }

    const segGroup = new THREE.Group();
    segGroup.position.set(centerX, 0, 0);

    const socketGeo = new THREE.BoxGeometry(width, 0.14, BLOCK_DEPTH + 0.14);
    const socketMat = new THREE.MeshStandardMaterial({
      color: 0x151822,
      metalness: 0.78,
      roughness: 0.28
    });
    const socket = new THREE.Mesh(socketGeo, socketMat);
    socket.position.y = -BLOCK_HEIGHT / 2 + 0.04;
    socket.receiveShadow = true;
    segGroup.add(socket);

    const geo = new THREE.BoxGeometry(width, BLOCK_HEIGHT, BLOCK_DEPTH);
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: emissiveHex,
      emissiveIntensity: isInspecting ? 0.42 : isAllocated ? 0.24 : 0.16,
      roughness: isAllocated ? 0.18 : 0.08,
      metalness: 0.08,
      transmission: isAllocated ? 0.18 : 0.58,
      ior: 1.48,
      iridescence: isAllocated ? 0.3 : 0.72,
      transparent: true,
      opacity
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.segment = segment;
    mesh.userData.baseEmissive = mat.emissiveIntensity;
    interactiveMeshes.push(mesh);
    segGroup.add(mesh);

    const edges = new THREE.EdgesGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({
      color: edgeHex,
      transparent: true,
      opacity: isAllocated ? 0.88 : 0.7
    });
    const line = new THREE.LineSegments(edges, lineMat);
    segGroup.add(line);

    const ledGeo = new THREE.BoxGeometry(Math.max(0.16, width * 0.88), 0.05, 0.09);
    const ledMat = new THREE.MeshBasicMaterial({ color: edgeHex });
    const ledBar = new THREE.Mesh(ledGeo, ledMat);
    ledBar.position.set(0, BLOCK_HEIGHT / 2 + 0.04, BLOCK_DEPTH / 2 - 0.1);
    segGroup.add(ledBar);

    if (isAllocated) {
      const coreGeo = new THREE.BoxGeometry(
        Math.max(0.12, width * 0.84),
        BLOCK_HEIGHT * 0.72,
        BLOCK_DEPTH * 0.72
      );
      const coreMat = new THREE.MeshStandardMaterial({
        map: getLatticeTexture(),
        color: 0x7ed9a0,
        emissive: 0x3f8f5d,
        emissiveIntensity: 0.34,
        roughness: 0.24,
        metalness: 0.25
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      segGroup.add(core);
    }

    const title = isAllocated ? segment.processName : segment.label;
    const sub = `${segment.size} KB`;
    const sprite = createTextSprite(title, sub, badgeAccent);
    sprite.position.set(0, BLOCK_HEIGHT / 2 + 0.92, 0);
    if (width < 1.8) {
      sprite.scale.set(1.9, 0.68, 1);
    }
    segGroup.add(sprite);

    const addrText = segment.hexStart
      ? `${segment.startAddress} KB · ${segment.hexStart}`
      : `${segment.startAddress}–${segment.endAddress} KB`;
    const addrSprite = createTextSprite(addrText, '', '#A6A6B0');
    addrSprite.scale.set(2.15, 0.52, 1);
    addrSprite.position.set(0, -BLOCK_HEIGHT / 2 - 0.34, BLOCK_DEPTH / 2 + 0.46);
    segGroup.add(addrSprite);

    group.add(segGroup);

    const record = {
      group: segGroup,
      mesh,
      line,
      segment,
      width,
      centerX
    };
    byId.set(segment.id, record);
    byAddress.set(segment.startAddress, record);
  }

  return { byId, byAddress, interactiveMeshes };
}
