/**
 * Three.js Camera & OrbitControls controller with smooth GSAP transitions.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

export function createCameraController({
  position = [0, 7.2, 21.5],
  target = [0, 0.4, 0]
} = {}) {
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 200);
  camera.position.set(...position);

  let controls = null;

  const attachControls = (domElement) => {
    if (!domElement || controls) return controls;
    controls = new OrbitControls(camera, domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(...target);
    controls.minDistance = 9;
    controls.maxDistance = 42;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.enablePan = true;
    controls.update();
    return controls;
  };

  const update = () => {
    if (controls) controls.update();
  };

  const resetView = (duration = 0.8) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      camera.position.set(...position);
      if (controls) {
        controls.target.set(...target);
        controls.update();
      }
      return;
    }

    gsap.to(camera.position, {
      x: position[0],
      y: position[1],
      z: position[2],
      duration,
      ease: 'power2.out'
    });
    if (controls) {
      gsap.to(controls.target, {
        x: target[0],
        y: target[1],
        z: target[2],
        duration,
        ease: 'power2.out'
      });
    }
  };

  const focusX = (x, duration = 0.5) => {
    if (!controls) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clampedX = Math.max(-7, Math.min(7, x * 0.35));
    if (reduced) {
      controls.target.x = clampedX;
      controls.update();
      return;
    }
    gsap.to(controls.target, {
      x: clampedX,
      duration,
      ease: 'power2.out'
    });
  };

  const dispose = () => {
    if (controls) controls.dispose();
  };

  return { camera, attachControls, update, resetView, focusX, dispose };
}
