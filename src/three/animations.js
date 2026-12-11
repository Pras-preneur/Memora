/**
 * Smooth GSAP 3D allocation choreography with Crystal Coral / Soft Green / Muted Red accents.
 */

import gsap from 'gsap';

export function animateSimulationStep({
  step,
  blocksLookup,
  processResult,
  scanningBeam,
  burstSystem,
  cameraController,
  speed = 1
}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur = (base) => (reduced ? 0.01 : Math.max(0.08, base / speed));

  gsap.killTweensOf(scanningBeam.group.position);
  gsap.killTweensOf(scanningBeam.group.scale);

  const activeCube = processResult?.activeCube;
  if (activeCube) {
    gsap.killTweensOf(activeCube.group.position);
    gsap.killTweensOf(activeCube.group.scale);
  }

  if (!step || step.type === 'INIT' || step.type === 'COMPLETE') {
    scanningBeam.group.visible = false;
    return;
  }

  if (step.type === 'DEALLOCATE') {
    scanningBeam.group.visible = false;
    cameraController?.focusX(0, dur(0.65));
    burstSystem?.trigger(0, 0.4, 0, 0xa9ddf2);
    return;
  }

  if (step.type === 'PROCESS_ENTER' && activeCube) {
    scanningBeam.group.visible = false;
    if (!reduced) {
      gsap.fromTo(
        activeCube.group.position,
        { y: activeCube.homePosition.y + 1.6 },
        { y: activeCube.homePosition.y, duration: dur(0.6), ease: 'power3.out' }
      );
      gsap.fromTo(
        activeCube.group.scale,
        { x: 0.45, y: 0.45, z: 0.45 },
        { x: 1, y: 1, z: 1, duration: dur(0.5), ease: 'power3.out' }
      );
    }
    return;
  }

  if (
    (step.type === 'CHECK_HOLE' || step.type === 'HOLE_REJECT' || step.type === 'HOLE_MATCH') &&
    step.hole
  ) {
    const holeRecord = blocksLookup.byId.get(step.hole.id);
    if (holeRecord) {
      scanningBeam.group.visible = true;
      const beamColor =
        step.type === 'HOLE_REJECT'
          ? 0xe07a82
          : step.type === 'HOLE_MATCH'
            ? 0x7ed9a0
            : 0xff8f91;
      scanningBeam.setColor(beamColor);

      gsap.to(scanningBeam.group.position, {
        x: holeRecord.centerX,
        y: 0,
        z: 0,
        duration: dur(0.5),
        ease: 'power2.out'
      });

      if (activeCube) {
        gsap.to(activeCube.group.position, {
          x: holeRecord.centerX,
          z: 3.35,
          duration: dur(0.5),
          ease: 'power2.out'
        });
      }

      if (!reduced) {
        if (step.type === 'HOLE_REJECT') {
          burstSystem?.trigger(holeRecord.centerX, 0.5, 0, 0xe07a82);
          gsap.fromTo(
            holeRecord.group.position,
            { x: holeRecord.centerX - 0.1 },
            { x: holeRecord.centerX, duration: dur(0.32), ease: 'power2.out' }
          );
        } else if (step.type === 'HOLE_MATCH') {
          burstSystem?.trigger(holeRecord.centerX, 0.8, 0, 0x7ed9a0);
          gsap.fromTo(
            holeRecord.group.scale,
            { y: 1.08 },
            { y: 1, duration: dur(0.45), ease: 'power2.out' }
          );
        }
      }

      cameraController?.focusX(holeRecord.centerX, dur(0.6));
    }
    return;
  }

  if (step.type === 'ALLOCATE_SPLIT' && step.allocatedSegment) {
    scanningBeam.group.visible = false;
    const allocRecord = blocksLookup.byId.get(step.allocatedSegment.id);
    const remRecord = step.remainingSegment
      ? blocksLookup.byId.get(step.remainingSegment.id)
      : null;

    if (allocRecord && !reduced) {
      burstSystem?.trigger(allocRecord.centerX, 0.5, 0, 0x7ed9a0);
      gsap.fromTo(
        allocRecord.group.position,
        { z: 3.1, y: 0.6 },
        { z: 0, y: 0, duration: dur(0.7), ease: 'power3.out' }
      );
    }

    if (remRecord && !reduced) {
      gsap.fromTo(
        remRecord.group.position,
        { x: remRecord.centerX - Math.min(1.6, remRecord.width * 0.65) },
        { x: remRecord.centerX, duration: dur(0.75), ease: 'power3.out' }
      );
      gsap.fromTo(
        remRecord.group.scale,
        { x: 0.55 },
        { x: 1, duration: dur(0.75), ease: 'power2.out' }
      );
    }

    if (allocRecord) {
      cameraController?.focusX(allocRecord.centerX, dur(0.65));
    }
    return;
  }

  if (step.type === 'PROCESS_FAILED') {
    scanningBeam.group.visible = false;
    if (activeCube && !reduced) {
      burstSystem?.trigger(activeCube.group.position.x, 0.4, 3.4, 0xe07a82);
      gsap.fromTo(
        activeCube.group.position,
        { z: 3.35 },
        { z: 6.4, y: -0.35, duration: dur(0.6), ease: 'power2.inOut' }
      );
    }
  }
}
