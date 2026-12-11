/**
 * PAGE 1: Cinematic Crystal Coral 3D Hero Environment.
 * Coral + crystal-blue + lavender volumetric lighting around the dominant 3D memory
 * structure, accented with translucent faceted crystal shards and particles.
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { createThreeViewport } from './scene.js';
import { setupLabLighting } from './lighting.js';
import { addPerimeterCrystals } from './crystalDecor.js';
import { createCircuitBusTexture, createDataLatticeTexture } from './textures.js';
import { isWebGLAvailable } from './webglCheck.js';

export function initHeroScene(container) {
  if (!container || !isWebGLAvailable()) return null;

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 200);
  camera.position.set(1.2, 5.4, 21.5);

  const memoryGroup = new THREE.Group();
  memoryGroup.position.set(3.2, 0.4, 0);
  memoryGroup.rotation.y = -0.38;

  const latticeTex = createDataLatticeTexture();
  const busTex = createCircuitBusTexture();

  const segmentMeshes = [];
  const blockSpecs = [
    { width: 1.9, color: 0xa9ddf2, allocated: false },
    { width: 4.9, color: 0x7ed9a0, allocated: true },
    { width: 2.7, color: 0xa9ddf2, allocated: false },
    { width: 3.7, color: 0xe8b6ca, allocated: false }
  ];

  let cursorX = -6.8;
  for (const spec of blockSpecs) {
    const geo = new THREE.BoxGeometry(spec.width, 2.75, 2.75);
    const mat = new THREE.MeshPhysicalMaterial({
      color: spec.color,
      emissive: spec.allocated ? 0x2a6943 : 0x264452,
      emissiveIntensity: 0.04,
      roughness: spec.allocated ? 0.18 : 0.08,
      metalness: 0.08,
      transmission: spec.allocated ? 0.16 : 0.62,
      iridescence: 0.72,
      transparent: true,
      opacity: spec.allocated ? 0.68 : 0.28
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cursorX + spec.width / 2, 0, 0);
    mesh.castShadow = true;

    if (spec.allocated) {
      const coreGeo = new THREE.BoxGeometry(spec.width * 0.84, 2.05, 2.0);
      const coreMat = new THREE.MeshStandardMaterial({
        map: latticeTex,
        color: 0x7ed9a0,
        emissive: 0x3f8f5d,
        emissiveIntensity: 0.28,
        roughness: 0.24,
        metalness: 0.25
      });
      mesh.add(new THREE.Mesh(coreGeo, coreMat));
    }

    const edges = new THREE.EdgesGeometry(geo);
    mesh.add(
      new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: spec.color, transparent: true, opacity: 0.58 })
      )
    );

    memoryGroup.add(mesh);
    segmentMeshes.push({ mesh, mat, targetEmissive: spec.allocated ? 0.24 : 0.16 });
    cursorX += spec.width + 0.24;
  }

  const busGeo = new THREE.BoxGeometry(15.2, 0.24, 3.8);
  const busMat = new THREE.MeshStandardMaterial({
    map: busTex,
    metalness: 0.82,
    roughness: 0.26
  });
  const bus = new THREE.Mesh(busGeo, busMat);
  bus.position.set(0, -1.55, 0);
  memoryGroup.add(bus);

  // Soft coral & lavender process cube entering the scene
  const procGroup = new THREE.Group();
  procGroup.position.set(-4.6, 3.1, 4.4);
  const procGeo = new THREE.BoxGeometry(1.36, 1.36, 1.36);
  const procMat = new THREE.MeshPhysicalMaterial({
    color: 0xff8f91,
    emissive: 0x80373b,
    emissiveIntensity: 0.24,
    roughness: 0.1,
    transmission: 0.52,
    iridescence: 0.8,
    transparent: true,
    opacity: 0.8
  });
  const procCube = new THREE.Mesh(procGeo, procMat);
  procCube.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(procGeo),
      new THREE.LineBasicMaterial({ color: 0xff8f91, transparent: true, opacity: 0.85 })
    )
  );
  procGroup.add(procCube);
  memoryGroup.add(procGroup);

  // Floating crystal dust motes
  const particleCount = 150;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 38;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 24 - 2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xe8b6ca,
    size: 0.075,
    transparent: true,
    opacity: 0.45
  });
  const particles = new THREE.Points(particleGeo, particleMat);

  let pointerX = 0;
  let pointerY = 0;
  const onPointerMove = (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 0.35;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 0.25;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  let lights = null;
  let crystals = null;

  const viewport = createThreeViewport(container, {
    camera,
    transparent: true,
    onFrame: ({ elapsed, reducedMotion }) => {
      if (reducedMotion) return;
      particles.rotation.y = elapsed * 0.018;
      memoryGroup.position.y = 0.4 + Math.sin(elapsed * 0.55) * 0.1;
      memoryGroup.rotation.y = -0.38 + pointerX * 0.14;
      memoryGroup.rotation.x = pointerY * 0.06;
      procCube.rotation.y = elapsed * 0.32;

      lights?.updateAtmosphere(elapsed);
      crystals?.update(elapsed);

      if (lights?.volumetricShafts) {
        lights.volumetricShafts.forEach((s, idx) => {
          s.mesh.rotation.z = s.baseRotZ + Math.sin(elapsed * 0.4 + idx * 1.4) * 0.045;
          s.mesh.position.x = s.baseX + Math.cos(elapsed * 0.32 + idx) * 0.45;
        });
      }
    }
  });

  if (!viewport) return null;

  lights = setupLabLighting(viewport.scene, {
    includeFloor: false,
    includeGantry: false,
    includeVolumetric: true
  });
  crystals = addPerimeterCrystals(viewport.scene);
  viewport.scene.add(memoryGroup);
  viewport.scene.add(particles);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = gsap.context(() => {
    if (reduced) return;

    if (lights?.crystalRim) {
      gsap.fromTo(lights.crystalRim, { intensity: 0.2 }, { intensity: 2.25, duration: 1.8, ease: 'power2.out' });
    }
    if (lights?.coralRim) {
      gsap.fromTo(lights.coralRim, { intensity: 0.15 }, { intensity: 1.85, duration: 2.0, ease: 'power2.out' });
    }

    gsap.to(camera.position, {
      x: 0.5,
      y: 4.3,
      z: 16.0,
      duration: 3.0,
      ease: 'power2.out'
    });

    segmentMeshes.forEach((item, idx) => {
      gsap.to(item.mat, {
        emissiveIntensity: item.targetEmissive,
        duration: 1.1,
        delay: 0.45 + idx * 0.2,
        ease: 'power2.out'
      });
    });

    gsap.to(procGroup.position, {
      x: -2.0,
      y: 0.25,
      z: 2.4,
      duration: 2.2,
      delay: 0.75,
      ease: 'power3.out'
    });
  });

  return {
    camera,
    memoryGroup,
    dispose() {
      window.removeEventListener('pointermove', onPointerMove);
      ctx.revert();
      viewport.dispose();
    }
  };
}
