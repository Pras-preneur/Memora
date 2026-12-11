/**
 * Core Three.js viewport lifecycle manager.
 * #08090D obsidian canvas, soft atmospheric fog, clamped DPR,
 * ResizeObserver RAF-debounced, IntersectionObserver offscreen pause, and full disposal.
 */

import * as THREE from 'three';
import { isWebGLAvailable } from './webglCheck.js';

export function createThreeViewport(container, { camera, onFrame, fogDensity = 0.02, transparent = false } = {}) {
  if (!container || !isWebGLAvailable()) {
    return null;
  }

  const scene = new THREE.Scene();
  if (!transparent) {
    scene.background = new THREE.Color(0x08090d);
    scene.fog = new THREE.FogExp2(0x08090d, fogDensity);
  }

  const width = Math.max(container.clientWidth, 260);
  const height = Math.max(container.clientHeight, 160);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: transparent
  });
  if (transparent) {
    renderer.setClearColor(0x000000, 0);
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  container.appendChild(renderer.domElement);

  let activeCamera = camera;
  if (!activeCamera) {
    activeCamera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    activeCamera.position.set(0, 7.2, 22);
  } else {
    activeCamera.aspect = width / height;
    activeCamera.updateProjectionMatrix();
  }

  let isVisible = true;
  let rafId = null;
  let resizeRafId = null;
  const clock = new THREE.Clock();
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    activeCamera.aspect = w / h;
    activeCamera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const resizeObserver = new ResizeObserver(() => {
    if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = null;
      resize();
    });
  });
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        isVisible = entry.isIntersecting;
      }
    },
    { threshold: 0.04 }
  );
  intersectionObserver.observe(container);

  const tick = () => {
    rafId = requestAnimationFrame(tick);
    if (!isVisible) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (typeof onFrame === 'function') {
      onFrame({ delta, elapsed, reducedMotion: prefersReducedMotion });
    }

    renderer.render(scene, activeCamera);
  };

  tick();

  const dispose = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m.map) m.map.dispose();
          m.dispose();
        }
      }
    });

    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    scene,
    renderer,
    camera: activeCamera,
    resize,
    dispose
  };
}
