/**
 * PAGE 7: ABOUT THE PROJECT (/about)
 * Academic OSPP presentation with Cormorant Garamond editorial typography,
 * complete problem statement, and subtle floating 3D crystal geometric showcase.
 */

import { createIcons, icons } from 'lucide';
import { initCrystalAccentScene } from '../../three/crystalDecor.js';

export function renderAboutPage(outlet) {
  outlet.innerHTML = `
    <section class="page-shell">
      <div class="container">
        <header class="page-header">
          <div class="page-header-copy">
            <span class="section-kicker">PAGE 07 // ABOUT THE PROJECT (/about)</span>
            <h1 class="page-title">Design and Development of an Interactive 3D First Fit Memory Allocation Simulator</h1>
            <p class="page-subtitle">
              An academic project for <strong>Operating Systems and System Programming (OSPP)</strong>
              translating contiguous memory management into an interactive 3D crystal laboratory.
            </p>
          </div>
          <div class="page-header-actions">
            <a href="/simulator" class="btn btn-primary" data-route="/simulator">
              <span>Launch Simulator</span>
            </a>
          </div>
        </header>

        <div class="about-hero-split">
          <article class="panel about-statement-card crystal-card" style="margin-bottom: 0;">
            <span class="section-kicker" style="margin-bottom: 12px;">Problem Statement</span>
            <div class="about-prose">
              <p>
                In an operating system, memory management plays an essential role in allocating and
                deallocating main memory to different processes. When multiple processes request
                memory, the operating system must identify an available memory block that can
                accommodate each process efficiently.
              </p>
              <p>
                The First Fit memory allocation algorithm allocates a process to the first available
                memory block that is large enough to satisfy its memory requirement. Although the
                algorithm is relatively simple, understanding its searching mechanism, allocation
                decisions, memory utilization, and fragmentation can be challenging through
                traditional theoretical explanations and static diagrams.
              </p>
              <p>
                The objective of this project is to design and develop an interactive, animated, 3D
                web-based simulation of the First Fit memory allocation algorithm. The application
                visually represents memory blocks and processes, demonstrates the allocation process
                step by step, dynamically updates available memory, provides feedback regarding
                successful and unsuccessful allocations, demonstrates memory fragmentation, maintains
                allocation history, displays memory utilization statistics, and allows users to enter
                custom memory block sizes and process requirements.
              </p>
            </div>
          </article>

          <div class="about-crystal-box" id="about-crystal-stage" aria-label="Decorative 3D crystal structure"></div>
        </div>

        <div class="about-two-col">
          <article class="panel about-card crystal-card">
            <span class="theory-card-num">01 / PROJECT OBJECTIVES</span>
            <h2 class="theory-card-title">Core Educational &amp; Technical Goals</h2>
            <ul class="ref-list">
              <li>Model variable-sized partitions with ordered address boundaries and clean hole splitting.</li>
              <li>Visualize linear address scanning, match/reject checks, and partition splits in proportional 3D space.</li>
              <li>Guarantee 100% synchronization between deterministic algorithm snapshots and 3D/Chart.js views.</li>
              <li>Support custom configurations, forward/backward stepping, timeline scrubbing, and deallocation coalescing.</li>
            </ul>
          </article>

          <article class="panel about-card crystal-card">
            <span class="theory-card-num">02 / WORKING METHODOLOGY</span>
            <h2 class="theory-card-title">Decoupled Simulation Pipeline</h2>
            <ul class="ref-list">
              <li><strong>Memory Model:</strong> Ordered contiguous segment array tracking KB and hex byte offsets.</li>
              <li><strong>Algorithm Engine:</strong> Pure ES6+ First Fit generator producing atomic immutable snapshots.</li>
              <li><strong>Shared App Store:</strong> Central state &amp; LocalStorage persistence linking Simulator, Analytics, and Algorithm Explorer.</li>
              <li><strong>3D Renderer:</strong> Three.js proportional crystal monoliths driven by GSAP timelines.</li>
            </ul>
          </article>
        </div>

        <div class="about-grid">
          <article class="panel about-card crystal-card">
            <span class="theory-card-num">03 / TECHNOLOGIES USED</span>
            <h2 class="theory-card-title">Browser-Native Stack</h2>
            <ul class="ref-list">
              <li>HTML5 Semantic Structure &amp; CSS3 Crystal Glassmorphism</li>
              <li>Vanilla JavaScript (ES6+ Modules &amp; History API Router)</li>
              <li>Three.js WebGL 3D Worlds &amp; Crystal Lighting</li>
              <li>GSAP + ScrollTrigger Motion Choreography</li>
              <li>Chart.js Telemetry, Lucide Icons, Vite &amp; LocalStorage</li>
            </ul>
          </article>

          <article class="panel about-card crystal-card">
            <span class="theory-card-num">04 / LEARNING OUTCOMES</span>
            <h2 class="theory-card-title">What Students Master</h2>
            <ul class="ref-list">
              <li>Tracing First Fit search order and calculating remaining hole sizes accurately.</li>
              <li>Distinguishing external fragmentation from internal fragmentation in variable partitions.</li>
              <li>Understanding worst-case <span class="mono">O(P × H)</span> search scaling and hole coalescing.</li>
            </ul>
          </article>

          <article class="panel about-card crystal-card">
            <span class="theory-card-num">05 / PROJECT INFORMATION &amp; CREDITS</span>
            <h2 class="theory-card-title">MEMORA — OSPP Laboratory</h2>
            <p class="theory-card-body">
              <strong>Brand Identity:</strong> MEMORA — Visualize. Allocate. Understand.
            </p>
            <p class="theory-card-body">
              <strong>Subject:</strong> Operating Systems and System Programming (OSPP)
            </p>
            <p class="theory-card-body">
              <strong>Execution:</strong> Runs 100% client-side in modern browsers with WebGL and
              accessible 2D fallback support.
            </p>
          </article>
        </div>
      </div>
    </section>
  `;

  createIcons({ icons, root: outlet });
  const crystalScene = initCrystalAccentScene(document.getElementById('about-crystal-stage'));

  return () => {
    crystalScene?.dispose();
  };
}
