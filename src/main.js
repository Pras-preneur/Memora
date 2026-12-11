/**
 * MEMORA Multi-Page Application Entry Point.
 * Initializes the persistent 3D Computer Hardware Environment once, mounts global
 * floating navigation and footer, and coordinates GSAP + ScrollTrigger across all 7 routes.
 */

import './styles/tokens.css';
import './styles/global.css';
import './styles/navigation.css';
import './styles/landing.css';
import './styles/simulator.css';
import './styles/sections.css';
import './styles/pages.css';
import './styles/responsive.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createIcons, icons } from 'lucide';

import { createRouter } from './utils/router.js';
import { initGlobalHardwareWorld } from './three/hardwareWorld.js';
import { mountNavbar } from './components/navigation/navbar.js';
import { mountFooter } from './components/footer/footer.js';
import { renderHomePage } from './pages/home/homePage.js';
import { renderLearnPage } from './pages/learn/learnPage.js';
import { renderSimulatorPage } from './pages/simulator/simulatorPage.js';
import { renderAnalyticsPage } from './pages/analytics/analyticsPage.js';
import { renderAlgorithmPage } from './pages/algorithm/algorithmPage.js';
import { renderQuizPage } from './pages/quiz/quizPage.js';
import { renderAboutPage } from './pages/about/aboutPage.js';

gsap.registerPlugin(ScrollTrigger);

const PAGE_RENDERERS = {
  '/': renderHomePage,
  '/learn': renderLearnPage,
  '/simulator': renderSimulatorPage,
  '/analytics': renderAnalyticsPage,
  '/algorithm': renderAlgorithmPage,
  '/quiz': renderQuizPage,
  '/about': renderAboutPage
};

function applyInnerPageChoreography(pageOutlet) {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const header = pageOutlet.querySelector('.page-header');
    if (header) {
      gsap.from(header, {
        y: 20,
        opacity: 0,
        clipPath: 'inset(0 0 18% 0)',
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity,clipPath'
      });
    }

    const cardGroups = [
      '.theory-grid .theory-card',
      '.reference-grid .ref-card',
      '.kpi-grid .kpi-card',
      '.charts-grid .chart-card',
      '.about-grid .about-card'
    ];

    cardGroups.forEach((selector) => {
      const els = pageOutlet.querySelectorAll(selector);
      if (els.length === 0) return;
      gsap.from(els, {
        y: 22,
        scale: 0.96,
        opacity: 0,
        duration: 0.62,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: els[0].parentElement,
          start: 'top 84%',
          once: true
        }
      });
    });

    const horizontalBlocks = pageOutlet.querySelectorAll(
      '.learn-lab-grid, .algo-explorer-grid, .fragmentation-lab, .about-hero-split'
    );
    horizontalBlocks.forEach((block) => {
      gsap.from(block, {
        y: 24,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: block,
          start: 'top 84%',
          once: true
        }
      });
    });
  });

  return () => mm.revert();
}

function bootstrap() {
  const navRoot = document.getElementById('global-navbar');
  const footerRoot = document.getElementById('global-footer');
  const outlet = document.getElementById('page-outlet');
  const hwHoverPill = document.getElementById('hw-hover-pill');

  // Persistent 3D Computer Hardware Environment across the entire site
  const hardwareWorld = initGlobalHardwareWorld(document.getElementById('global-hardware-canvas'), {
    onHoverComponent: (info) => {
      if (!hwHoverPill) return;
      if (!info) {
        hwHoverPill.hidden = true;
        return;
      }
      hwHoverPill.textContent = info.label;
      hwHoverPill.hidden = false;
    }
  });

  const navbar = mountNavbar(navRoot);
  mountFooter(footerRoot);
  createIcons({ icons, root: navRoot });
  createIcons({ icons, root: footerRoot });

  const router = createRouter({
    outlet,
    onRouteWillChange: (route) => {
      navbar?.setActiveRoute(route.path);
      hardwareWorld?.setRouteCamera(route.path);
    },
    onRouteDidChange: () => {
      ScrollTrigger.refresh();
    },
    renderPage: (route, pageOutlet) => {
      const renderFn = PAGE_RENDERERS[route.path] || renderHomePage;
      const pageCleanup = renderFn(pageOutlet, { hardwareWorld });
      const innerMotionCleanup = route.path !== '/' ? applyInnerPageChoreography(pageOutlet) : null;

      return () => {
        innerMotionCleanup?.();
        pageCleanup?.();
        ScrollTrigger.getAll().forEach((t) => t.kill());
      };
    }
  });

  router.start();

  window.addEventListener('beforeunload', () => {
    router.destroy();
    hardwareWorld?.dispose();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
