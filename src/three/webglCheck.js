/**
 * WebGL capability check and graceful 2D proportional fallback renderer.
 */

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Renders a deterministic 2D proportional memory bar fallback inside `container`
 * when WebGL is unavailable.
 */
export function renderWebGLFallback(container, step, title = '2D Memory Map Fallback') {
  if (!container) return;
  const segments = step?.segments || [];
  const total = segments.reduce((sum, s) => sum + s.size, 0) || 1;
  const activeHoleId = step?.type === 'CHECK_HOLE' || step?.type === 'HOLE_REJECT' ? step?.hole?.id : null;

  const stripHtml = segments
    .map((seg) => {
      const pct = Math.max(4, (seg.size / total) * 100);
      const isInspecting = activeHoleId && seg.id === activeHoleId;
      const cls = isInspecting
        ? 'is-inspecting'
        : seg.type === 'allocated'
          ? 'is-allocated'
          : 'is-hole';
      return `<div class="fallback-segment ${cls}" style="width: ${pct.toFixed(2)}%" title="${seg.label}: ${seg.size} KB">
        <strong>${seg.label}</strong>
        <span>${seg.size} KB</span>
      </div>`;
    })
    .join('');

  container.innerHTML = `
    <div class="webgl-fallback">
      <span class="badge badge-amber">WebGL Unavailable — ${title}</span>
      <div class="fallback-memory-strip">${stripHtml}</div>
    </div>
  `;
}
