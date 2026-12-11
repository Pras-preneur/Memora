/**
 * Persistent Global 3D Computer Hardware Environment.
 * Renders once behind the entire 7-page website and responds smoothly to
 * route changes, GSAP ScrollTrigger camera choreography, and subtle hover raycasting.
 *
 * Components: CPU processor, RAM modules, Motherboard PCB + Instanced capacitors,
 * GPU-inspired finned unit, Cooling fan, Microchips, Electronic connectors,
 * Animated circuit pathway light pulses, and Instanced crystal particles.
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { createCircuitBusTexture, createVolumetricBeamTexture } from './textures.js';
import { createCrystalShard } from './crystalDecor.js';
import { isWebGLAvailable } from './webglCheck.js';

export function initGlobalHardwareWorld(container, { onHoverComponent } = {}) {
  if (!container || !isWebGLAvailable()) {
    return null;
  }

  const isMobile = window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090d);
  scene.fog = new THREE.FogExp2(0x08090d, 0.024);

  const camera = new THREE.PerspectiveCamera(
    44,
    Math.max(window.innerWidth, 1) / Math.max(window.innerHeight, 1),
    0.1,
    180
  );
  camera.position.set(0, 4.2, 20.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    powerPreference: 'high-performance',
    alpha: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  container.appendChild(renderer.domElement);

  // Restrained Crystal Coral & Lavender Atmospheric Lighting
  const ambient = new THREE.AmbientLight(0xf4f0ed, 0.38);
  const hemi = new THREE.HemisphereLight(0xa9ddf2, 0x08090d, 0.45);
  const keyLight = new THREE.DirectionalLight(0xf4f0ed, 1.25);
  keyLight.position.set(10, 18, 12);
  if (!isMobile) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
  }

  const crystalLight = new THREE.PointLight(0xa9ddf2, 2.2, 55, 1.35);
  crystalLight.position.set(-14, 7, -6);

  const coralLight = new THREE.PointLight(0xff8f91, 1.9, 52, 1.35);
  coralLight.position.set(14, 5, -5);

  const lavenderLight = new THREE.PointLight(0xb8a5e8, 1.55, 50, 1.4);
  lavenderLight.position.set(0, 10, -14);

  scene.add(ambient, hemi, keyLight, crystalLight, coralLight, lavenderLight);

  // Volumetric atmospheric shafts
  const beamTex = createVolumetricBeamTexture();
  const shafts = [];
  const shaftSpecs = [
    { x: -6, y: 6.5, z: -8, rotZ: -0.25, color: 0xa9ddf2, opacity: 0.14 },
    { x: 6.5, y: 7, z: -7, rotZ: 0.2, color: 0xff8f91, opacity: 0.11 }
  ];
  for (const s of shaftSpecs) {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 5.2, 18, 24, 1, true),
      new THREE.MeshBasicMaterial({
        map: beamTex,
        color: s.color,
        transparent: true,
        opacity: s.opacity,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    shaft.position.set(s.x, s.y, s.z);
    shaft.rotation.z = s.rotZ;
    scene.add(shaft);
    shafts.push({ mesh: shaft, baseX: s.x, baseRotZ: s.rotZ });
  }

  // Root hardware assembly
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const hoverMeshes = [];
  const registerHover = (mesh, info) => {
    mesh.userData.hwInfo = info;
    hoverMeshes.push(mesh);
  };

  // 1. MOTHERBOARD SECTION & ELECTRONIC CONNECTORS
  const motherboardGroup = new THREE.Group();
  motherboardGroup.position.set(0, -3.4, -7.5);
  motherboardGroup.rotation.x = 0.28;
  worldGroup.add(motherboardGroup);

  const pcbTex = createCircuitBusTexture();
  const boardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.45, 16),
    new THREE.MeshStandardMaterial({
      map: pcbTex,
      color: 0x161923,
      roughness: 0.42,
      metalness: 0.65
    })
  );
  boardMesh.receiveShadow = true;
  motherboardGroup.add(boardMesh);

  // Instanced SMD capacitors / connectors on motherboard
  const capCount = isMobile ? 28 : 64;
  const capGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3e,
    metalness: 0.82,
    roughness: 0.25
  });
  const capInst = new THREE.InstancedMesh(capGeo, capMat, capCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < capCount; i++) {
    const col = i % 8;
    const row = Math.floor(i / 8);
    dummy.position.set(-10.5 + col * 2.9, 0.36, -6.2 + row * 1.75);
    dummy.updateMatrix();
    capInst.setMatrixAt(i, dummy.matrix);
  }
  motherboardGroup.add(capInst);

  // Circuit board pathways (hoverable & animated traveling light pulse)
  const pathwayMat = new THREE.MeshStandardMaterial({
    color: 0xa9ddf2,
    emissive: 0x2e5f75,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.6
  });
  const pathPoints = [
    new THREE.Vector3(-11, 0.27, -2.2),
    new THREE.Vector3(-4, 0.27, -2.2),
    new THREE.Vector3(-2.5, 0.27, 0.8),
    new THREE.Vector3(4.5, 0.27, 0.8),
    new THREE.Vector3(9.5, 0.27, -1.6)
  ];
  const pathCurve = new THREE.CatmullRomCurve3(pathPoints);
  const pathwayMesh = new THREE.Mesh(
    new THREE.TubeGeometry(pathCurve, 48, 0.06, 8, false),
    pathwayMat
  );
  motherboardGroup.add(pathwayMesh);
  registerHover(pathwayMesh, {
    id: 'circuit',
    label: 'Circuit Bus // High-Speed Address Pathway'
  });

  // Traveling light orb along circuit pathway
  const pulseOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xff8f91 })
  );
  motherboardGroup.add(pulseOrb);

  // 2. CPU PROCESSOR (Socket, IHS Lid, Crystal Shroud, Instanced Pin Grid)
  const cpuGroup = new THREE.Group();
  cpuGroup.position.set(-4.8, 0.9, -4.5);
  cpuGroup.rotation.set(0.32, 0.45, -0.08);
  worldGroup.add(cpuGroup);

  const cpuSubstrate = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.24, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x181c26, metalness: 0.72, roughness: 0.32 })
  );
  cpuGroup.add(cpuSubstrate);

  const cpuIhsMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3d,
    emissive: 0x3b2126,
    emissiveIntensity: 0.14,
    metalness: 0.88,
    roughness: 0.22
  });
  const cpuLid = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.32, 2.45), cpuIhsMat);
  cpuLid.position.y = 0.28;
  cpuLid.castShadow = true;
  cpuGroup.add(cpuLid);
  registerHover(cpuLid, { id: 'cpu', label: 'CPU // Central Execution Processor' });

  const cpuCoreGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.45, 1.3),
    new THREE.MeshPhysicalMaterial({
      color: 0xff8f91,
      emissive: 0x80373b,
      emissiveIntensity: 0.35,
      transmission: 0.65,
      roughness: 0.08,
      iridescence: 0.8,
      transparent: true,
      opacity: 0.82
    })
  );
  cpuCoreGlass.position.y = 0.48;
  cpuGroup.add(cpuCoreGlass);
  registerHover(cpuCoreGlass, { id: 'cpu', label: 'CPU // Central Execution Processor' });

  const cpuEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.55, 0.6, 3.55)),
    new THREE.LineBasicMaterial({ color: 0xff8f91, transparent: true, opacity: 0.48 })
  );
  cpuEdges.position.y = 0.22;
  cpuGroup.add(cpuEdges);

  // 3. RAM MEMORY MODULES (4 vertical translucent crystal-blue DIMM sticks)
  const ramGroup = new THREE.Group();
  ramGroup.position.set(5.4, 0.4, -3.8);
  ramGroup.rotation.set(0.18, -0.42, 0.05);
  worldGroup.add(ramGroup);

  const ramModules = [];
  for (let i = 0; i < 4; i++) {
    const stick = new THREE.Group();
    stick.position.set((i - 1.5) * 0.72, 0, 0);

    const stickGeo = new THREE.BoxGeometry(0.24, 3.5, 1.25);
    const stickMat = new THREE.MeshPhysicalMaterial({
      color: 0xa9ddf2,
      emissive: 0x264452,
      emissiveIntensity: 0.22,
      roughness: 0.12,
      metalness: 0.18,
      transmission: 0.56,
      iridescence: 0.72,
      transparent: true,
      opacity: 0.72
    });
    const stickMesh = new THREE.Mesh(stickGeo, stickMat);
    stickMesh.castShadow = true;
    stick.add(stickMesh);

    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xa9ddf2,
      transparent: true,
      opacity: 0.55
    });
    const stickEdges = new THREE.LineSegments(new THREE.EdgesGeometry(stickGeo), edgeMat);
    stick.add(stickEdges);

    registerHover(stickMesh, {
      id: 'ram',
      label: `RAM Bank 0${i + 1} // Physical Memory Module`,
      edgeMat,
      stickMat
    });
    ramGroup.add(stick);
    ramModules.push({ stick, edgeMat, stickMat, baseY: 0, phase: i * 0.7 });
  }

  // 4. COOLING FAN ASSEMBLY
  const fanGroup = new THREE.Group();
  fanGroup.position.set(-8.8, -1.2, -5.8);
  fanGroup.rotation.set(0.45, 0.3, 0);
  worldGroup.add(fanGroup);

  const shroud = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.16, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0x1f2330, metalness: 0.82, roughness: 0.26 })
  );
  fanGroup.add(shroud);

  const rotor = new THREE.Group();
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: 0x2a2f3d, metalness: 0.85, roughness: 0.2 })
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeGeo = new THREE.BoxGeometry(0.95, 0.28, 0.05);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x353b4d, metalness: 0.75, roughness: 0.3 });
  for (let b = 0; b < 7; b++) {
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    const ang = (b / 7) * Math.PI * 2;
    blade.position.set(Math.cos(ang) * 0.82, Math.sin(ang) * 0.82, 0);
    blade.rotation.set(0.35, 0, ang);
    rotor.add(blade);
  }
  fanGroup.add(rotor);

  // 5. GPU-INSPIRED GEOMETRIC ACCELERATOR (Deeper background layer)
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(7.6, -2.1, -9.5);
  gpuGroup.rotation.set(0.22, -0.5, 0.06);
  worldGroup.add(gpuGroup);

  const gpuBody = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.35, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x181b25, metalness: 0.84, roughness: 0.24 })
  );
  gpuGroup.add(gpuBody);

  const gpuGlass = new THREE.Mesh(
    new THREE.BoxGeometry(5.72, 0.45, 2.5),
    new THREE.MeshPhysicalMaterial({
      color: 0xb8a5e8,
      transmission: 0.55,
      roughness: 0.1,
      iridescence: 0.75,
      transparent: true,
      opacity: 0.45
    })
  );
  gpuGlass.position.y = 0.55;
  gpuGroup.add(gpuGlass);

  // 6. MICROCHIPS & FLOATING GEOMETRIC MEMORY BLOCKS
  const floatBlocksGroup = new THREE.Group();
  worldGroup.add(floatBlocksGroup);
  const floatBlocks = [];
  const floatSpecs = [
    { pos: [-10.5, 4.2, -10], size: [1.4, 0.8, 0.8], color: 0xa9ddf2 },
    { pos: [10.4, 4.4, -11], size: [1.8, 0.9, 0.9], color: 0xe8b6ca },
    { pos: [0.5, 5.1, -13], size: [2.2, 0.7, 0.9], color: 0xb8a5e8 },
    { pos: [-2.2, -3.5, -2.5], size: [1.2, 0.6, 0.6], color: 0xa9ddf2 }
  ];
  for (const fs of floatSpecs) {
    const geo = new THREE.BoxGeometry(...fs.size);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        color: fs.color,
        transparent: true,
        opacity: 0.22,
        transmission: 0.55,
        roughness: 0.1
      })
    );
    mesh.position.set(...fs.pos);
    mesh.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: fs.color, transparent: true, opacity: 0.42 })
      )
    );
    floatBlocksGroup.add(mesh);
    floatBlocks.push({ mesh, baseY: fs.pos[1], phase: fs.pos[0] * 0.5 });
  }

  // Crystal accent shards on outer depth flanks
  const crystalFlankLeft = createCrystalShard({ radius: 0.5, height: 2.8, color: 0xa9ddf2 });
  crystalFlankLeft.position.set(-12.2, 2.2, -6.8);
  crystalFlankLeft.rotation.set(0.2, 0.4, 0.25);
  worldGroup.add(crystalFlankLeft);

  const crystalFlankRight = createCrystalShard({ radius: 0.54, height: 3.1, color: 0xff8f91 });
  crystalFlankRight.position.set(12.2, 2.5, -7.2);
  crystalFlankRight.rotation.set(-0.2, -0.4, -0.2);
  worldGroup.add(crystalFlankRight);

  // 7. INSTANCED TRANSLUCENT CRYSTAL PARTICLES (Performance optimized)
  const particleCount = isMobile ? 48 : 110;
  const pGeo = new THREE.OctahedronGeometry(0.08, 0);
  const pMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8b6ca,
    emissive: 0x3b2c44,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.58,
    roughness: 0.1
  });
  const particleInst = new THREE.InstancedMesh(pGeo, pMat, particleCount);
  const particleData = [];
  for (let i = 0; i < particleCount; i++) {
    const x = (Math.random() - 0.5) * 38;
    const y = (Math.random() - 0.5) * 18;
    const z = (Math.random() - 0.5) * 22 - 4;
    const scale = 0.6 + Math.random() * 1.1;
    particleData.push({ x, y, z, scale, speed: 0.3 + Math.random() * 0.5, phase: Math.random() * 6.28 });
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    particleInst.setMatrixAt(i, dummy.matrix);
  }
  worldGroup.add(particleInst);

  // Subtle Raycaster for CPU / RAM / Circuit hover interactions
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoveredTarget = null;
  let pulseSpeed = 0.16;
  let pointerParallaxX = 0;
  let pointerParallaxY = 0;

  const clearHoverState = () => {
    if (!hoveredTarget) return;
    if (hoveredTarget.id === 'cpu') {
      cpuIhsMat.emissiveIntensity = 0.14;
    } else if (hoveredTarget.id === 'ram') {
      ramModules.forEach((r) => {
        r.edgeMat.opacity = 0.55;
        r.stickMat.emissiveIntensity = 0.22;
      });
    } else if (hoveredTarget.id === 'circuit') {
      pathwayMat.emissiveIntensity = 0.35;
      pulseSpeed = 0.16;
    }
    hoveredTarget = null;
    onHoverComponent?.(null);
  };

  const onPointerMove = (e) => {
    pointerParallaxX = (e.clientX / window.innerWidth - 0.5) * 0.6;
    pointerParallaxY = (e.clientY / window.innerHeight - 0.5) * 0.4;

    if (isMobile) return;
    // Do not intercept if pointer is over foreground interactive controls/cards
    const topEl = document.elementFromPoint(e.clientX, e.clientY);
    if (topEl && topEl.closest('.panel, .crystal-card, .btn, .nav-pill, .sim-viewport-card, input, button, a')) {
      clearHoverState();
      return;
    }

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hoverMeshes, false);

    if (hits.length > 0) {
      const info = hits[0].object.userData.hwInfo;
      if (hoveredTarget?.id !== info.id) {
        clearHoverState();
        hoveredTarget = info;
        if (info.id === 'cpu') cpuIhsMat.emissiveIntensity = 0.52;
        if (info.id === 'ram') {
          ramModules.forEach((r) => {
            r.edgeMat.opacity = 0.95;
            r.stickMat.emissiveIntensity = 0.62;
          });
        }
        if (info.id === 'circuit') {
          pathwayMat.emissiveIntensity = 0.85;
          pulseSpeed = 0.55;
        }
        onHoverComponent?.(info);
      }
    } else {
      clearHoverState();
    }
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // Resize & Tab Visibility Pause
  let isTabVisible = !document.hidden;
  const onVisibility = () => {
    isTabVisible = !document.hidden;
  };
  document.addEventListener('visibilitychange', onVisibility);

  const onResize = () => {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  window.addEventListener('resize', onResize, { passive: true });

  // Animation loop
  let rafId = null;
  const clock = new THREE.Clock();
  let pathProgress = 0;

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (!isTabVisible) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (!prefersReducedMotion) {
      // Cooling fan rotation
      rotor.rotation.z += delta * 2.8;

      // CPU slow float & boost rotate on hover
      cpuGroup.position.y = 0.9 + Math.sin(elapsed * 0.55) * 0.16;
      cpuGroup.rotation.y += delta * (hoveredTarget?.id === 'cpu' ? 0.55 : 0.08);

      // RAM gentle oscillation
      ramGroup.rotation.y = -0.42 + Math.sin(elapsed * 0.38) * 0.08;
      ramModules.forEach((r) => {
        r.stick.position.y = Math.sin(elapsed * 0.9 + r.phase) * 0.09;
      });

      // Crystal flanks & floating blocks
      crystalFlankLeft.position.y = 2.2 + Math.sin(elapsed * 0.6) * 0.22;
      crystalFlankRight.position.y = 2.5 + Math.cos(elapsed * 0.55) * 0.22;
      floatBlocks.forEach((fb) => {
        fb.mesh.position.y = fb.baseY + Math.sin(elapsed * 0.65 + fb.phase) * 0.2;
        fb.mesh.rotation.y += delta * 0.12;
      });

      // Traveling light along circuit bus
      pathProgress = (pathProgress + delta * pulseSpeed) % 1;
      const orbPos = pathCurve.getPointAt(pathProgress);
      pulseOrb.position.copy(orbPos);

      // Instanced crystal particles drift
      for (let i = 0; i < particleCount; i++) {
        const pd = particleData[i];
        dummy.position.set(
          pd.x + Math.sin(elapsed * 0.25 + pd.phase) * 0.35,
          pd.y + Math.cos(elapsed * pd.speed + pd.phase) * 0.45,
          pd.z
        );
        dummy.rotation.set(elapsed * 0.3 + pd.phase, elapsed * 0.4, 0);
        dummy.scale.setScalar(pd.scale);
        dummy.updateMatrix();
        particleInst.setMatrixAt(i, dummy.matrix);
      }
      particleInst.instanceMatrix.needsUpdate = true;

      // Atmospheric subtle coral-crystal-lavender shift & parallax
      crystalLight.intensity = 2.1 + Math.sin(elapsed * 0.42) * 0.25;
      coralLight.intensity = 1.85 + Math.cos(elapsed * 0.36) * 0.25;
      lavenderLight.intensity = 1.45 + Math.sin(elapsed * 0.3 + 1.0) * 0.2;

      worldGroup.rotation.y += (pointerParallaxX * 0.08 - worldGroup.rotation.y) * 0.04;
      worldGroup.rotation.x += (pointerParallaxY * 0.04 - worldGroup.rotation.x) * 0.04;

      shafts.forEach((s, idx) => {
        s.mesh.rotation.z = s.baseRotZ + Math.sin(elapsed * 0.35 + idx) * 0.04;
        s.mesh.position.x = s.baseX + Math.cos(elapsed * 0.28 + idx) * 0.4;
      });
    }

    renderer.render(scene, camera);
  };
  animate();

  // Route-based continuous camera & mood transitions (without recreating the 3D scene!)
  const setRouteCamera = (routePath) => {
    const presets = {
      '/': { x: 0, y: 4.2, z: 20.5, boardY: -3.4, cpuX: -4.8, ramX: 5.4 },
      '/learn': { x: -2.2, y: 2.8, z: 16.5, boardY: -2.8, cpuX: -4.2, ramX: 5.2 },
      '/algorithm': { x: 2.0, y: 3.5, z: 17.2, boardY: -3.1, cpuX: -5.2, ramX: 4.8 },
      '/simulator': { x: 0, y: 5.4, z: 24.5, boardY: -4.4, cpuX: -7.0, ramX: 7.2 },
      '/analytics': { x: -1.4, y: 4.0, z: 19.0, boardY: -3.5, cpuX: -5.6, ramX: 5.8 },
      '/quiz': { x: 1.4, y: 3.4, z: 18.2, boardY: -3.2, cpuX: -5.4, ramX: 6.0 },
      '/about': { x: 0, y: 2.5, z: 15.8, boardY: -2.6, cpuX: -4.6, ramX: 5.0 }
    };
    const p = presets[routePath] || presets['/'];
    if (prefersReducedMotion) {
      camera.position.set(p.x, p.y, p.z);
      motherboardGroup.position.y = p.boardY;
      cpuGroup.position.x = p.cpuX;
      ramGroup.position.x = p.ramX;
      return;
    }

    gsap.to(camera.position, { x: p.x, y: p.y, z: p.z, duration: 1.15, ease: 'power3.out' });
    gsap.to(motherboardGroup.position, { y: p.boardY, duration: 1.15, ease: 'power3.out' });
    gsap.to(cpuGroup.position, { x: p.cpuX, duration: 1.15, ease: 'power3.out' });
    gsap.to(ramGroup.position, { x: p.ramX, duration: 1.15, ease: 'power3.out' });
  };

  const dispose = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);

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
    camera,
    worldGroup,
    motherboardGroup,
    cpuGroup,
    ramGroup,
    fanGroup,
    gpuGroup,
    pathwayMat,
    setRouteCamera,
    dispose
  };
}
