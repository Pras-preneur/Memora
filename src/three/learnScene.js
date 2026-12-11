/**
 * PAGE 2: Interactive 3D Walkthrough Scene with Crystal Coral Accents.
 */

import * as THREE from 'three';
import { createThreeViewport } from './scene.js';
import { createCameraController } from './camera.js';
import { setupLabLighting } from './lighting.js';
import { addPerimeterCrystals } from './crystalDecor.js';
import { buildMemoryBlocksGroup } from './memoryBlocks.js';
import {
  buildProcessObjectsGroup,
  createBurstSystem,
  createScanningBeam
} from './processObjects.js';
import { animateSimulationStep } from './animations.js';
import { isWebGLAvailable, renderWebGLFallback } from './webglCheck.js';

export function createLearn3DController(container) {
  if (!container) return null;

  if (!isWebGLAvailable()) {
    return {
      renderStep(step) {
        renderWebGLFallback(container, step, 'Interactive Example');
      },
      dispose() {}
    };
  }

  const camCtrl = createCameraController({
    position: [0, 5.8, 22],
    target: [0, 0.2, 0]
  });

  const blocksGroup = new THREE.Group();
  const processGroup = new THREE.Group();
  const scanningBeam = createScanningBeam();
  let spinCores = [];
  let lights = null;
  let crystals = null;

  const viewport = createThreeViewport(container, {
    camera: camCtrl.camera,
    onFrame: ({ elapsed, delta, reducedMotion }) => {
      if (!reducedMotion) {
        if (scanningBeam.group.visible) {
          scanningBeam.ring.rotation.z = elapsed * 1.8;
          scanningBeam.outerRing.rotation.z = -elapsed * 1.2;
        }
        for (const core of spinCores) {
          core.rotation.y += delta * 1.5;
        }
        lights?.updateAtmosphere(elapsed);
        crystals?.update(elapsed);
      }
      camCtrl.update();
    }
  });

  if (!viewport) return null;
  camCtrl.attachControls(viewport.renderer.domElement);

  lights = setupLabLighting(viewport.scene, { includeFloor: true, includeGantry: true });
  crystals = addPerimeterCrystals(viewport.scene, [
    { pos: [-12.5, 2.0, -4.0], rot: [0.2, 0.3, 0.25], r: 0.42, h: 2.2, color: 0xa9ddf2 },
    { pos: [12.5, 2.2, -4.0], rot: [-0.15, -0.4, -0.22], r: 0.44, h: 2.4, color: 0xe8b6ca }
  ]);
  const burstSystem = createBurstSystem(viewport.scene);
  viewport.scene.add(blocksGroup);
  viewport.scene.add(processGroup);
  viewport.scene.add(scanningBeam.group);

  return {
    renderStep(step, speed = 1) {
      const blocksLookup = buildMemoryBlocksGroup(blocksGroup, step);
      const processResult = buildProcessObjectsGroup(processGroup, step);
      spinCores = processResult.spinCores || [];
      animateSimulationStep({
        step,
        blocksLookup,
        processResult,
        scanningBeam,
        burstSystem,
        cameraController: camCtrl,
        speed
      });
    },
    dispose() {
      burstSystem.dispose();
      camCtrl.dispose();
      viewport.dispose();
    }
  };
}
