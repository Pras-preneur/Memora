/**
 * Interactive Mini 3D Crystal Scenes inside Asymmetric Feature Cards.
 */

import * as THREE from 'three';
import { createThreeViewport } from './scene.js';
import { isWebGLAvailable } from './webglCheck.js';

export function initMiniFeatureScene(container, mode = 'scan') {
  if (!container || !isWebGLAvailable()) return null;

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 80);
  camera.position.set(0, 2.8, 7.6);
  camera.lookAt(0, 0, 0);

  const rootGroup = new THREE.Group();
  let scanner = null;
  let splitPiece = null;

  if (mode === 'scan') {
    const widths = [1.0, 2.2, 1.4];
    let x = -2.4;
    widths.forEach((w, idx) => {
      const geo = new THREE.BoxGeometry(w, 1.35, 1.35);
      const isMatch = idx === 1;
      const mat = new THREE.MeshPhysicalMaterial({
        color: isMatch ? 0x7ed9a0 : 0xa9ddf2,
        transparent: true,
        opacity: isMatch ? 0.68 : 0.28,
        roughness: 0.1,
        transmission: 0.48,
        iridescence: 0.7
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + w / 2, 0, 0);
      mesh.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({ color: isMatch ? 0x7ed9a0 : 0xa9ddf2, transparent: true, opacity: 0.75 })
        )
      );
      rootGroup.add(mesh);
      x += w + 0.2;
    });

    scanner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.42, 2.4, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff8f91, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
    );
    scanner.position.set(-1.6, 0.3, 0);
    rootGroup.add(scanner);
  } else if (mode === 'split') {
    const allocGeo = new THREE.BoxGeometry(1.7, 1.45, 1.45);
    const alloc = new THREE.Mesh(
      allocGeo,
      new THREE.MeshPhysicalMaterial({ color: 0x7ed9a0, transparent: true, opacity: 0.7, roughness: 0.16, iridescence: 0.4 })
    );
    alloc.position.set(-1.1, 0, 0);
    alloc.add(new THREE.LineSegments(new THREE.EdgesGeometry(allocGeo), new THREE.LineBasicMaterial({ color: 0x7ed9a0 })));
    rootGroup.add(alloc);

    const freeGeo = new THREE.BoxGeometry(1.5, 1.45, 1.45);
    splitPiece = new THREE.Mesh(
      freeGeo,
      new THREE.MeshPhysicalMaterial({ color: 0xa9ddf2, transparent: true, opacity: 0.3, transmission: 0.5, roughness: 0.1, iridescence: 0.75 })
    );
    splitPiece.position.set(0.9, 0, 0);
    splitPiece.add(new THREE.LineSegments(new THREE.EdgesGeometry(freeGeo), new THREE.LineBasicMaterial({ color: 0xa9ddf2 })));
    rootGroup.add(splitPiece);
  }

  let hovered = false;
  const onEnter = () => { hovered = true; };
  const onLeave = () => { hovered = false; };
  container.addEventListener('pointerenter', onEnter);
  container.addEventListener('pointerleave', onLeave);

  const rimCoral = new THREE.PointLight(0xff8f91, 1.6, 20);
  rimCoral.position.set(5, 3, 2);

  const viewport = createThreeViewport(container, {
    camera,
    fogDensity: 0.03,
    onFrame: ({ elapsed, reducedMotion }) => {
      if (reducedMotion) return;
      rootGroup.rotation.y = (hovered ? 0.35 : 0.18) * Math.sin(elapsed * 0.7);
      if (scanner) {
        scanner.position.x = Math.sin(elapsed * 1.15) * 1.9;
      }
      if (splitPiece) {
        splitPiece.position.x = 0.8 + (Math.sin(elapsed * 1.1) + 1) * 0.35;
      }
    }
  });

  if (!viewport) return null;

  const ambient = new THREE.AmbientLight(0xf4f0ed, 0.55);
  const key = new THREE.DirectionalLight(0xf4f0ed, 1.45);
  key.position.set(4, 7, 6);
  const rim = new THREE.PointLight(0xa9ddf2, 1.9, 20);
  rim.position.set(-5, 3, -3);
  viewport.scene.add(ambient, key, rim, rimCoral, rootGroup);

  return {
    dispose() {
      container.removeEventListener('pointerenter', onEnter);
      container.removeEventListener('pointerleave', onLeave);
      viewport.dispose();
    }
  };
}
