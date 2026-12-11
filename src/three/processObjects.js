/**
 * 3D Process Crystal Modules, Soft Coral Scanning Light, and Particle Bursts.
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { createTextSprite, disposeGroupChildren } from './memoryBlocks.js';
import { createVolumetricBeamTexture } from './textures.js';

export function createScanningBeam() {
  const beamGroup = new THREE.Group();
  beamGroup.visible = false;

  const carriageGeo = new THREE.BoxGeometry(0.9, 0.28, 0.66);
  const carriageMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c26,
    metalness: 0.85,
    roughness: 0.22
  });
  const carriage = new THREE.Mesh(carriageGeo, carriageMat);
  carriage.position.y = 3.32;
  beamGroup.add(carriage);

  const emitterGeo = new THREE.CylinderGeometry(0.2, 0.28, 0.14, 24);
  const emitterMat = new THREE.MeshBasicMaterial({ color: 0xff8f91 });
  const emitter = new THREE.Mesh(emitterGeo, emitterMat);
  emitter.position.y = 3.1;
  beamGroup.add(emitter);

  const beamTex = createVolumetricBeamTexture();
  const coneGeo = new THREE.CylinderGeometry(0.14, 0.92, 4.35, 28, 1, true);
  const coneMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: 0xff8f91,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const column = new THREE.Mesh(coneGeo, coneMat);
  column.position.y = 0.92;
  beamGroup.add(column);

  const ringGeo = new THREE.RingGeometry(1.38, 1.5, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe8b6ca,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -1.1;
  beamGroup.add(ring);

  const outerRingGeo = new THREE.RingGeometry(1.66, 1.72, 6);
  const outerRing = new THREE.Mesh(outerRingGeo, ringMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = -1.09;
  beamGroup.add(outerRing);

  const beamLight = new THREE.PointLight(0xff8f91, 2.3, 11);
  beamLight.position.set(0, 1.9, 0);
  beamGroup.add(beamLight);

  return {
    group: beamGroup,
    column,
    ring,
    outerRing,
    beamLight,
    setColor(hex) {
      emitterMat.color.setHex(hex);
      coneMat.color.setHex(hex);
      ringMat.color.setHex(hex);
      beamLight.color.setHex(hex);
    }
  };
}

export function createBurstSystem(scene) {
  const count = 24;
  const positions = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0x7ed9a0,
    size: 0.12,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const points = new THREE.Points(geo, mat);
  points.visible = false;
  scene.add(points);

  const velocities = Array.from({ length: count }, () => new THREE.Vector3());
  let tweenObj = { t: 0 };

  const trigger = (x, y, z, colorHex = 0x7ed9a0) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    gsap.killTweensOf(tweenObj);
    mat.color.setHex(colorHex);
    points.visible = true;

    const attr = geo.getAttribute('position');
    for (let i = 0; i < count; i++) {
      attr.setXYZ(i, x, y, z);
      const angle = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 1.6;
      velocities[i].set(
        Math.cos(angle) * spd,
        0.5 + Math.random() * 1.5,
        Math.sin(angle) * spd
      );
    }
    attr.needsUpdate = true;

    tweenObj.t = 0;
    gsap.to(tweenObj, {
      t: 1,
      duration: 0.7,
      ease: 'power2.out',
      onUpdate: () => {
        const p = tweenObj.t;
        mat.opacity = (1 - p) * 0.85;
        for (let i = 0; i < count; i++) {
          attr.setXYZ(
            i,
            x + velocities[i].x * p,
            y + velocities[i].y * p - 0.65 * p * p,
            z + velocities[i].z * p
          );
        }
        attr.needsUpdate = true;
      },
      onComplete: () => {
        points.visible = false;
      }
    });
  };

  return { trigger, dispose: () => { geo.dispose(); mat.dispose(); } };
}

export function buildProcessObjectsGroup(group, step) {
  disposeGroupChildren(group);

  const processes = step?.processesStatus || [];
  const activeProcessId = step?.process?.id || null;
  let activeCube = null;
  const spinCores = [];

  const spacing = 3.1;
  const startX = -((processes.length - 1) * spacing) / 2;

  processes.forEach((proc, idx) => {
    const isActive = activeProcessId === proc.id;
    const isAllocated = proc.status === 'allocated';
    const isRejected = proc.status === 'rejected';
    const isDeallocated = proc.status === 'deallocated';

    // Lavender (#B8A5E8) pending, Coral (#FF8F91) active searching, Soft Green (#7ED9A0) allocated, Muted Red (#E07A82) rejected
    let colorHex = 0xb8a5e8;
    let emissiveHex = 0x4f4375;
    let accentStr = '#B8A5E8';
    let opacity = 0.68;

    if (isActive && step?.type !== 'PROCESS_FAILED') {
      colorHex = 0xff8f91;
      emissiveHex = 0x80373b;
      accentStr = '#FF8F91';
      opacity = 0.82;
    } else if (isAllocated) {
      colorHex = 0x7ed9a0;
      emissiveHex = 0x2f754a;
      accentStr = '#7ED9A0';
      opacity = 0.28;
    } else if (isRejected) {
      colorHex = 0xe07a82;
      emissiveHex = 0x722830;
      accentStr = '#E07A82';
      opacity = 0.62;
    } else if (isDeallocated) {
      colorHex = 0x747684;
      emissiveHex = 0x262834;
      accentStr = '#A6A6B0';
      opacity = 0.24;
    }

    const cubeGroup = new THREE.Group();
    const baseZ = isRejected ? 6.4 : 5.1;
    const baseY = isActive ? 0.35 : -0.35;
    cubeGroup.position.set(startX + idx * spacing, baseY, baseZ);

    const sizeFactor = isActive ? 1.3 : 1.04;
    const geo = new THREE.BoxGeometry(sizeFactor, sizeFactor, sizeFactor);
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: emissiveHex,
      emissiveIntensity: isActive ? 0.4 : 0.16,
      roughness: 0.12,
      metalness: 0.12,
      transmission: 0.42,
      iridescence: 0.75,
      transparent: true,
      opacity
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    cubeGroup.add(mesh);

    const coreGeo = new THREE.OctahedronGeometry(sizeFactor * 0.32, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: isActive ? 0.72 : 0.34,
      roughness: 0.2,
      metalness: 0.45
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    cubeGroup.add(core);
    if (!isAllocated && !isDeallocated) {
      spinCores.push(core);
    }

    const edges = new THREE.EdgesGeometry(geo);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.88 })
    );
    cubeGroup.add(line);

    const statusTag = isAllocated
      ? `${proc.size} KB · IN ${proc.allocatedHoleLabel}`
      : isRejected
        ? `${proc.size} KB · REJECTED`
        : isDeallocated
          ? `${proc.size} KB · FREED`
          : `${proc.size} KB`;
    const label = createTextSprite(proc.name, statusTag, accentStr);
    label.scale.set(2.2, 0.78, 1);
    label.position.set(0, sizeFactor / 2 + 0.74, 0);
    cubeGroup.add(label);

    group.add(cubeGroup);

    if (isActive) {
      activeCube = {
        group: cubeGroup,
        mesh,
        process: proc,
        homePosition: cubeGroup.position.clone()
      };
    }
  });

  return { activeCube, spinCores };
}
