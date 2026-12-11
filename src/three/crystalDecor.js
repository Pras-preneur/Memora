/**
 * Decorative 3D Iridescent Crystal Structures & Floating Crystal Particles.
 * Keeps the central proportional memory map dominant while adding atmospheric refraction.
 */

import * as THREE from 'three';
import { createThreeViewport } from './scene.js';
import { isWebGLAvailable } from './webglCheck.js';

export function createCrystalShard({
  radius = 0.45,
  height = 2.2,
  color = 0xa9ddf2,
  emissive = 0x264452
} = {}) {
  const geo = new THREE.CylinderGeometry(0.02, radius, height, 6, 1);
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    emissive,
    emissiveIntensity: 0.18,
    roughness: 0.08,
    metalness: 0.06,
    transmission: 0.72,
    thickness: 1.1,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    iridescence: 0.85,
    iridescenceIOR: 1.35,
    transparent: true,
    opacity: 0.78
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.42 })
  );
  mesh.add(edges);

  return mesh;
}

/**
 * Adds a restrained set of floating translucent crystal shards around the scene perimeter.
 */
export function addPerimeterCrystals(scene, specs = null) {
  const defaultSpecs = [
    { pos: [-12.5, 2.1, -4.5], rot: [0.2, 0.4, 0.28], r: 0.48, h: 2.6, color: 0xa9ddf2 },
    { pos: [12.8, 2.4, -5.2], rot: [-0.15, -0.5, -0.25], r: 0.52, h: 2.9, color: 0xe8b6ca },
    { pos: [-14.2, 0.4, 1.8], rot: [0.3, 0.2, -0.35], r: 0.34, h: 1.8, color: 0xb8a5e8 },
    { pos: [14.4, 0.6, 1.5], rot: [-0.2, 0.7, 0.22], r: 0.38, h: 2.0, color: 0xff8f91 }
  ];

  const items = [];
  const group = new THREE.Group();
  for (const s of specs || defaultSpecs) {
    const shard = createCrystalShard({ radius: s.r, height: s.h, color: s.color });
    shard.position.set(...s.pos);
    shard.rotation.set(...s.rot);
    group.add(shard);
    items.push({ mesh: shard, baseY: s.pos[1], phase: s.pos[0] * 0.4 });
  }
  scene.add(group);

  const update = (elapsed) => {
    for (const item of items) {
      item.mesh.position.y = item.baseY + Math.sin(elapsed * 0.7 + item.phase) * 0.24;
      item.mesh.rotation.y += 0.0025;
    }
  };

  return { group, update };
}

/**
 * Subtle floating 3D crystal geometric showcase for the About page.
 */
export function initCrystalAccentScene(container) {
  if (!container || !isWebGLAvailable()) return null;

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 60);
  camera.position.set(0, 1.6, 7.2);
  camera.lookAt(0, 0.2, 0);

  const cluster = new THREE.Group();
  const shards = [
    { pos: [0, 0.2, 0], rot: [0.08, 0.3, 0.04], r: 0.85, h: 3.4, color: 0xa9ddf2 },
    { pos: [-1.1, -0.25, 0.4], rot: [0.22, -0.4, 0.42], r: 0.52, h: 2.3, color: 0xff8f91 },
    { pos: [1.05, -0.2, -0.35], rot: [-0.18, 0.5, -0.38], r: 0.58, h: 2.5, color: 0xb8a5e8 },
    { pos: [0.2, -0.4, 0.95], rot: [0.35, 0.1, -0.18], r: 0.42, h: 1.8, color: 0xe8b6ca }
  ];

  shards.forEach((s) => {
    const m = createCrystalShard({ radius: s.r, height: s.h, color: s.color });
    m.position.set(...s.pos);
    m.rotation.set(...s.rot);
    cluster.add(m);
  });

  let hovered = false;
  const onEnter = () => { hovered = true; };
  const onLeave = () => { hovered = false; };
  container.addEventListener('pointerenter', onEnter);
  container.addEventListener('pointerleave', onLeave);

  const coralLight = new THREE.PointLight(0xff8f91, 2.2, 18);
  coralLight.position.set(4, 3, 4);
  const crystalLight = new THREE.PointLight(0xa9ddf2, 2.4, 18);
  crystalLight.position.set(-4, 4, 2);
  const lavLight = new THREE.PointLight(0xb8a5e8, 1.8, 18);
  lavLight.position.set(0, -2, -4);

  const viewport = createThreeViewport(container, {
    camera,
    fogDensity: 0.025,
    onFrame: ({ elapsed, reducedMotion }) => {
      if (reducedMotion) return;
      cluster.rotation.y = elapsed * (hovered ? 0.35 : 0.14);
      cluster.position.y = Math.sin(elapsed * 0.8) * 0.14;
      coralLight.intensity = 2.0 + Math.sin(elapsed * 0.6) * 0.35;
      crystalLight.intensity = 2.2 + Math.cos(elapsed * 0.5) * 0.35;
    }
  });

  if (!viewport) return null;

  const ambient = new THREE.AmbientLight(0xf4f0ed, 0.45);
  viewport.scene.add(ambient, coralLight, crystalLight, lavLight, cluster);

  return {
    dispose() {
      container.removeEventListener('pointerenter', onEnter);
      container.removeEventListener('pointerleave', onLeave);
      viewport.dispose();
    }
  };
}
