/**
 * Atmospheric Crystal, Coral & Lavender 3D Lighting + Subtle Color Shifting.
 */

import * as THREE from 'three';
import { createCircuitBusTexture, createVolumetricBeamTexture } from './textures.js';

export function setupLabLighting(
  scene,
  { includeFloor = true, includeGantry = true, includeVolumetric = false } = {}
) {
  const ambient = new THREE.AmbientLight(0xf4f0ed, 0.44);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xa9ddf2, 0x08090d, 0.54);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xf4f0ed, 1.48);
  keyLight.position.set(7, 18, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 48;
  keyLight.shadow.camera.left = -20;
  keyLight.shadow.camera.right = 20;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Crystal blue, soft coral, and lavender atmospheric lights
  const crystalRim = new THREE.PointLight(0xa9ddf2, 2.25, 48, 1.35);
  crystalRim.position.set(-13, 7, -6);
  scene.add(crystalRim);

  const coralRim = new THREE.PointLight(0xff8f91, 1.85, 46, 1.35);
  coralRim.position.set(13, 6, -5);
  scene.add(coralRim);

  const lavenderFill = new THREE.PointLight(0xb8a5e8, 1.45, 44, 1.4);
  lavenderFill.position.set(0, 8, -10);
  scene.add(lavenderFill);

  const volumetricShafts = [];
  if (includeVolumetric) {
    const beamTex = createVolumetricBeamTexture();
    const configs = [
      { x: -3.6, y: 5.5, z: -2.0, rotZ: -0.22, topR: 0.7, botR: 4.9, color: 0xa9ddf2, opacity: 0.22 },
      { x: 4.4, y: 6.0, z: -1.2, rotZ: 0.16, topR: 0.55, botR: 4.4, color: 0xff8f91, opacity: 0.15 }
    ];
    for (const c of configs) {
      const coneGeo = new THREE.CylinderGeometry(c.topR, c.botR, 14, 32, 1, true);
      const coneMat = new THREE.MeshBasicMaterial({
        map: beamTex,
        color: c.color,
        transparent: true,
        opacity: c.opacity,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(c.x, c.y, c.z);
      cone.rotation.z = c.rotZ;
      scene.add(cone);
      volumetricShafts.push({ mesh: cone, baseRotZ: c.rotZ, baseX: c.x });
    }
  }

  // Continuous, ultra-subtle coral-crystal-lavender atmospheric shift
  const updateAtmosphere = (elapsed) => {
    crystalRim.intensity = 2.1 + Math.sin(elapsed * 0.45) * 0.25;
    coralRim.intensity = 1.75 + Math.cos(elapsed * 0.38) * 0.25;
    lavenderFill.intensity = 1.35 + Math.sin(elapsed * 0.32 + 1.2) * 0.22;
  };

  if (!includeFloor) {
    return { keyLight, crystalRim, coralRim, lavenderFill, volumetricShafts, updateAtmosphere };
  }

  // Reflective dark obsidian floor with realistic contact shadow reception
  const floorGeo = new THREE.PlaneGeometry(88, 56);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x08090d,
    roughness: 0.26,
    metalness: 0.72
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.5;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(64, 32, 0x262936, 0x13151e);
  grid.position.y = -1.48;
  grid.material.transparent = true;
  grid.material.opacity = 0.44;
  scene.add(grid);

  const busTexture = createCircuitBusTexture();
  const railGeo = new THREE.BoxGeometry(27.6, 0.3, 4.1);
  const railMat = new THREE.MeshStandardMaterial({
    map: busTexture,
    roughness: 0.3,
    metalness: 0.76
  });
  const rail = new THREE.Mesh(railGeo, railMat);
  rail.position.set(0, -1.3, 0);
  rail.receiveShadow = true;
  scene.add(rail);

  const stripGeo = new THREE.BoxGeometry(27.6, 0.035, 0.06);
  const stripMat = new THREE.MeshBasicMaterial({
    color: 0xa9ddf2,
    transparent: true,
    opacity: 0.42
  });
  const frontStrip = new THREE.Mesh(stripGeo, stripMat);
  frontStrip.position.set(0, -1.15, 2.04);
  scene.add(frontStrip);

  const stageGeo = new THREE.BoxGeometry(22, 0.12, 2.0);
  const stageMat = new THREE.MeshStandardMaterial({
    color: 0x0e1017,
    roughness: 0.34,
    metalness: 0.7
  });
  const stageRail = new THREE.Mesh(stageGeo, stageMat);
  stageRail.position.set(0, -1.4, 5.1);
  stageRail.receiveShadow = true;
  scene.add(stageRail);

  const stageEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(stageGeo),
    new THREE.LineBasicMaterial({ color: 0xb8a5e8, transparent: true, opacity: 0.3 })
  );
  stageEdges.position.copy(stageRail.position);
  scene.add(stageEdges);

  if (includeGantry) {
    const gantryGeo = new THREE.BoxGeometry(27.8, 0.1, 0.22);
    const gantryMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c26,
      metalness: 0.86,
      roughness: 0.22
    });
    const gantry = new THREE.Mesh(gantryGeo, gantryMat);
    gantry.position.set(0, 3.32, 0);
    scene.add(gantry);

    const pillarGeo = new THREE.BoxGeometry(0.2, 4.75, 0.22);
    for (const side of [-13.85, 13.85]) {
      const pillar = new THREE.Mesh(pillarGeo, gantryMat);
      pillar.position.set(side, 0.95, 0);
      scene.add(pillar);
    }
  }

  return {
    keyLight,
    crystalRim,
    coralRim,
    lavenderFill,
    floor,
    rail,
    volumetricShafts,
    updateAtmosphere
  };
}
