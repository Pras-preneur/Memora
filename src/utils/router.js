/**
 * Lightweight History API Client-Side Router with GSAP Page Transitions.
 * Supports clean paths: /, /learn, /simulator, /analytics, /algorithm, /quiz, /about.
 * Handles direct URL access, browser refresh, and back/forward navigation.
 */

import gsap from 'gsap';

export const ROUTES = [
  { path: '/', id: 'home', label: 'Home', title: 'MEMORA — Visualize. Allocate. Understand.' },
  { path: '/learn', id: 'learn', label: 'Learn', title: 'MEMORA — Understanding Memory' },
  { path: '/algorithm', id: 'algorithm', label: 'Algorithm', title: 'MEMORA — Algorithm Explorer' },
  { path: '/simulator', id: 'simulator', label: 'Simulator', title: 'MEMORA — 3D First Fit Simulator' },
  { path: '/analytics', id: 'analytics', label: 'Analytics', title: 'MEMORA — Memory Analytics' },
  { path: '/quiz', id: 'quiz', label: 'Quiz', title: 'MEMORA — Quiz & Challenges' },
  { path: '/about', id: 'about', label: 'About', title: 'MEMORA — About the Project' }
];

export function normalizePath(rawPath) {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  const match = ROUTES.find((r) => r.path === cleaned);
  return match ? match.path : '/';
}

export function createRouter({ outlet, onRouteWillChange, onRouteDidChange, renderPage }) {
  let activeCleanup = null;
  let activePath = null;
  let isTransitioning = false;

  const mountRoute = async (path, { animate = true } = {}) => {
    const normalized = normalizePath(path);
    if (normalized === activePath && !isTransitioning && activeCleanup) {
      return;
    }

    const route = ROUTES.find((r) => r.path === normalized) || ROUTES[0];
    document.title = route.title;
    onRouteWillChange?.(route);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (animate && !reduced && activePath !== null) {
      isTransitioning = true;
      await new Promise((resolve) => {
        gsap.to(outlet, {
          opacity: 0,
          y: -12,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: resolve
        });
      });
    }

    // Dispose previous page's Three.js scenes, Chart.js instances, timers & listeners
    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch (err) {
        console.error('Page cleanup error:', err);
      }
      activeCleanup = null;
    }

    outlet.innerHTML = '';
    activePath = normalized;

    window.scrollTo({ top: 0, behavior: 'auto' });

    activeCleanup = await renderPage(route, outlet);
    onRouteDidChange?.(route);

    if (animate && !reduced) {
      gsap.fromTo(
        outlet,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          onComplete: () => {
            isTransitioning = false;
          }
        }
      );
    } else {
      gsap.set(outlet, { opacity: 1, y: 0 });
      isTransitioning = false;
    }
  };

  const navigate = (path, { replace = false } = {}) => {
    const normalized = normalizePath(path);
    if (window.location.pathname !== normalized) {
      if (replace) {
        window.history.replaceState({ path: normalized }, '', normalized);
      } else {
        window.history.pushState({ path: normalized }, '', normalized);
      }
    }
    return mountRoute(normalized, { animate: true });
  };

  // Intercept internal <a data-route> clicks
  const onDocumentClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const anchor = e.target.closest('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    const targetPath = normalizePath(href);
    if (ROUTES.some((r) => r.path === targetPath)) {
      e.preventDefault();
      navigate(targetPath);
    }
  };

  const onPopState = () => {
    mountRoute(window.location.pathname, { animate: true });
  };

  document.addEventListener('click', onDocumentClick);
  window.addEventListener('popstate', onPopState);

  const start = () => {
    const initial = normalizePath(window.location.pathname);
    if (window.location.pathname !== initial) {
      window.history.replaceState({ path: initial }, '', initial);
    }
    return mountRoute(initial, { animate: false });
  };

  const destroy = () => {
    document.removeEventListener('click', onDocumentClick);
    window.removeEventListener('popstate', onPopState);
    if (typeof activeCleanup === 'function') activeCleanup();
  };

  return { navigate, start, destroy, getCurrentPath: () => activePath };
}
