/**
 * Global Floating Pill Navbar Component across all 7 pages.
 */

import { ROUTES } from '../../utils/router.js';

export function mountNavbar(container, { onNavigate } = {}) {
  if (!container) return;

  const navLinksHtml = ROUTES.map(
    (r) => `<li><a href="${r.path}" class="nav-link" data-route="${r.path}">${r.label}</a></li>`
  ).join('');

  const drawerLinksHtml = ROUTES.map(
    (r) => `<a href="${r.path}" class="nav-link" data-route="${r.path}">${r.label}</a>`
  ).join('');

  container.innerHTML = `
    <header class="site-nav" id="site-nav">
      <div class="nav-pill">
        <a href="/" class="brand-mark" data-route="/" aria-label="MEMORA Home">
          <span class="brand-cube" aria-hidden="true">
            <i data-lucide="cpu"></i>
          </span>
          <span>MEMORA</span>
        </a>

        <nav aria-label="Primary Navigation">
          <ul class="nav-links" id="nav-links">
            ${navLinksHtml}
          </ul>
        </nav>

        <div class="nav-actions">
          <a href="/simulator" class="btn btn-sm btn-primary" data-route="/simulator">
            <i data-lucide="play" aria-hidden="true"></i>
            <span>Launch Simulator</span>
          </a>
          <button
            type="button"
            class="btn btn-icon btn-secondary nav-toggle"
            id="mobile-menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="mobile-drawer"
          >
            <i data-lucide="menu" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </header>

    <div class="mobile-drawer" id="mobile-drawer" hidden>
      ${drawerLinksHtml}
    </div>
  `;

  const nav = document.getElementById('site-nav');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  const setDrawerOpen = (open) => {
    if (!drawer || !toggleBtn) return;
    if (open) {
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('is-open'));
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', 'Close navigation menu');
    } else {
      drawer.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'Open navigation menu');
      setTimeout(() => {
        if (!drawer.classList.contains('is-open')) drawer.hidden = true;
      }, 220);
    }
  };

  toggleBtn?.addEventListener('click', () => {
    const isOpen = drawer?.classList.contains('is-open');
    setDrawerOpen(!isOpen);
  });

  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      setDrawerOpen(false);
      toggleBtn?.focus();
    }
  });

  const onScroll = () => {
    nav?.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setActiveRoute = (path) => {
    container.querySelectorAll('.nav-link[data-route]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.route === path);
    });
    setDrawerOpen(false);
  };

  return { setActiveRoute };
}
