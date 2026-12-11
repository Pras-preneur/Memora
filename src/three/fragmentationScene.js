/**
 * PAGE 4: 3D External Fragmentation Visualizer.
 * Demonstrates why 788 KB / 676 KB total non-contiguous free memory cannot fit P3 (417 KB).
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { createThreeViewport } from './scene.js';
import { createCameraController } from './camera.js';
import { setupLabLighting } from './lighting.js';
import { buildMemoryBlocksGroup, createTextSprite } from './memoryBlocks.js';
import { createScanningBeam } from './processObjects.js';
import { isWebGLAvailable, renderWebGLFallback } from './webglCheck.js';

const FRAG_STATE_STEP = {
  type: 'INIT',
  segments: [
    { id: 'f-p2', type: 'allocated', label: 'P2', processName: 'P2', size: 100, startAddress: 0, endAddress: 100 },
    { id: 'f-p1', type: 'allocated', label: 'P1', processName: 'P1', size: 212, startAddress: 100, endAddress: 312 },
    { id: 'f-p4', type: 'allocated', label: 'P4', processName: 'P4', size: 112, startAddress: 312, endAddress: 424 },
    { id: 'f-h2', type: 'hole', label: 'H2 rem', size: 176, startAddress: 424, endAddress: 600 },
    { id: 'f-h3', type: 'hole', label: 'H3', size: 200, startAddress: 600, endAddress: 800 },
    { id: 'f-h4', type: 'hole', label: 'H4', size: 300, startAddress: 800, endAddress: 1100 }
  ]
};

export function initFragmentationScene(container) {
  if (!container) return null;

  if (!isWebGLAvailable()) {
    renderWebGLFallback(container, FRAG_STATE_STEP, 'External Fragmentation Map');
    return { replay() {}, dispose() {} };
  }

  const camCtrl = createCameraController({
    position: [0, 5.6, 22],
    target: [0, 0.2, 0]
  });

  const blocksGroup = new THREE.Group();
  const scanningBeam = createScanningBeam();
  scanningBeam.setColor(0xe07a82);

  // Proportional P3 (417 KB) cube attempting to fit
  const p3Width = (417 / 1100) * 25.5;
  const p3Geo = new THREE.BoxGeometry(p3Width, 1.85, 2.1);
  const p3Mat = new THREE.MeshPhysicalMaterial({
    color: 0xe07a82,
    emissive: 0x722830,
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.78
  });
  const p3Mesh = new THREE.Mesh(p3Geo, p3Mat);
  p3Mesh.position.set(-4, 2.7, 3.6);
  p3Mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(p3Geo), new THREE.LineBasicMaterial({ color: 0xe07a82 })));
  const p3Label = createTextSprite('P3 Request', '417 KB (Needs Contiguous)', '#E07A82');
  p3Label.scale.set(3.1, 0.9, 1);
  p3Label.position.set(0, 1.55, 0);
  p3Mesh.add(p3Label);

  const viewport = createThreeViewport(container, {
    camera: camCtrl.camera,
    onFrame: ({ elapsed, reducedMotion }) => {
      if (!reducedMotion) {
        p3Mesh.position.y = 2.7 + Math.sin(elapsed * 2) * 0.08;
      }
      camCtrl.update();
    }
  });

  if (!viewport) return null;
  camCtrl.attachControls(viewport.renderer.domElement);

  setupLabLighting(viewport.scene, { includeFloor: true });
  const lookup = buildMemoryBlocksGroup(blocksGroup, FRAG_STATE_STEP);
  viewport.scene.add(blocksGroup);
  viewport.scene.add(scanningBeam.group);
  viewport.scene.add(p3Mesh);

  let activeTl = null;
  const replay = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    if (activeTl) activeTl.kill();
    const holes = ['f-h2', 'f-h3', 'f-h4'].map((id) => lookup.byId.get(id)).filter(Boolean);
    if (holes.length === 0) return;

    scanningBeam.group.visible = true;
    activeTl = gsap.timeline();
    holes.forEach((h) => {
      activeTl.to(p3Mesh.position, { x: h.centerX, duration: 0.75, ease: 'power2.inOut' });
      activeTl.to(scanningBeam.group.position, { x: h.centerX, duration: 0.55, ease: 'power2.out' }, '<');
      activeTl.to(p3Mesh.position, { y: 2.15, duration: 0.25, yoyo: true, repeat: 1, ease: 'power1.inOut' });
    });
    activeTl.to(p3Mesh.position, { x: -4, y: 2.7, duration: 0.65, ease: 'power2.out' });
    activeTl.call(() => {
      scanningBeam.group.visible = false;
    });
  };

  return {
    replay,
    dispose() {
      if (activeTl) activeTl.kill();
      camCtrl.dispose();
      viewport.dispose();
    }
  };
}
