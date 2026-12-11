/**
 * Consistent Multi-Page Footer Component.
 */

import { ROUTES } from '../../utils/router.js';

export function mountFooter(container) {
  if (!container) return;

  const linksHtml = ROUTES.map(
    (r) => `<a href="${r.path}" class="footer-link" data-route="${r.path}">${r.label}</a>`
  ).join('');

  container.innerHTML = `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <span style="color: var(--color-text); font-family: var(--font-display); letter-spacing: 0.08em;">
            MEMORA <span style="color: var(--color-ice); font-size: 12px; letter-spacing: 0.04em;">// VISUALIZE. ALLOCATE. UNDERSTAND.</span>
          </span>
          <span style="font-size: 13px; color: var(--color-text-dim);">
            Operating Systems &amp; System Programming (OSPP) — Interactive 3D First Fit Laboratory
          </span>
        </div>

        <nav class="footer-nav" aria-label="Footer Navigation">
          ${linksHtml}
        </nav>
      </div>
    </footer>
  `;
}
