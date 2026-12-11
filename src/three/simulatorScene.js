/**
 * PAGE 3: Main 3D Memory Simulator Viewport Controller.
 * Includes optical scanner gantry, particle bursts, rotating process cores,
 * and interactive 3D Raycast Segment Inspector on hover.
 */

import * as THREE from 'three';
import { createThreeViewport } from './scene.js';
import { createCameraController } from './camera.js';
import { setupLabLighting } from './lighting.js';
import { buildMemoryBlocksGroup } from './memoryBlocks.js';
import {
  buildProcessObjectsGroup,
  createBurstSystem,
  createScanningBeam
} from './processObjects.js';
import { animateSimulationStep } from './animations.js';
import { isWebGLAvailable, renderWebGLFallback } from './webglCheck.js';

export function createSimulator3DController(container, { onInspectSegment } = {}) {
  if (!container) return null;

  if (!isWebGLAvailable()) {
    return {
      renderStep(step) {
        renderWebGLFallback(container, step, '3D Simulator Fallback');
      },
      resetCamera() {},
      dispose() {}
    };
  }

  const camCtrl = createCameraController({
    position: [0, 7.0, 22.5],
    target: [0, 0.3, 0]
  });

  const blocksGroup = new THREE.Group();
  const processGroup = new THREE.Group();
  const scanningBeam = createScanningBeam();
  let interactiveMeshes = [];
  let spinCores = [];
  let hoveredMesh = null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let lights = null;

  const viewport = createThreeViewport(container, {
    camera: camCtrl.camera,
    onFrame: ({ elapsed, delta, reducedMotion }) => {
      if (!reducedMotion) {
        if (scanningBeam.group.visible) {
          scanningBeam.ring.rotation.z = elapsed * 2.1;
          scanningBeam.outerRing.rotation.z = -elapsed * 1.4;
        }
        for (const core of spinCores) {
          core.rotation.y += delta * 1.6;
          core.rotation.x += delta * 0.7;
        }
        lights?.updateAtmosphere(elapsed);
      }
      camCtrl.update();
    }
  });

  if (!viewport) return null;
  camCtrl.attachControls(viewport.renderer.domElement);

  lights = setupLabLighting(viewport.scene, { includeFloor: true, includeGantry: true });
  const burstSystem = createBurstSystem(viewport.scene);
  viewport.scene.add(blocksGroup);
  viewport.scene.add(processGroup);
  viewport.scene.add(scanningBeam.group);

  const onPointerMove = (e) => {
    const rect = viewport.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, viewport.camera);

    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const hitMesh = hits[0].object;
      if (hoveredMesh !== hitMesh) {
        if (hoveredMesh && hoveredMesh.material) {
          hoveredMesh.material.emissiveIntensity = hoveredMesh.userData.baseEmissive ?? 0.2;
        }
        hoveredMesh = hitMesh;
        if (hoveredMesh.material) {
          hoveredMesh.material.emissiveIntensity = 0.85;
        }
      }
      viewport.renderer.domElement.style.cursor = 'pointer';
      onInspectSegment?.(hitMesh.userData.segment || null);
    } else {
      if (hoveredMesh) {
        if (hoveredMesh.material) {
          hoveredMesh.material.emissiveIntensity = hoveredMesh.userData.baseEmissive ?? 0.2;
        }
        hoveredMesh = null;
        viewport.renderer.domElement.style.cursor = 'grab';
        onInspectSegment?.(null);
      }
    }
  };

  const onPointerLeave = () => {
    if (hoveredMesh && hoveredMesh.material) {
      hoveredMesh.material.emissiveIntensity = hoveredMesh.userData.baseEmissive ?? 0.2;
    }
    hoveredMesh = null;
    onInspectSegment?.(null);
  };

  viewport.renderer.domElement.addEventListener('pointermove', onPointerMove);
  viewport.renderer.domElement.addEventListener('pointerleave', onPointerLeave);

  return {
    renderStep(step, speed = 1) {
      hoveredMesh = null;
      const blocksLookup = buildMemoryBlocksGroup(blocksGroup, step);
      interactiveMeshes = blocksLookup.interactiveMeshes || [];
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
    resetCamera() {
      camCtrl.resetView(0.75);
    },
    dispose() {
      viewport.renderer.domElement.removeEventListener('pointermove', onPointerMove);
      viewport.renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      burstSystem.dispose();
      camCtrl.dispose();
      viewport.dispose();
    }
  };
}
