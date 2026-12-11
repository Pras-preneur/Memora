/**
 * PAGE 1: HOME (/)
 * 5-Stage Scroll-Driven Journey through MEMORA's 3D Computer Hardware Environment:
 *   1. Cinematic Hero (CPU, RAM, volumetric lights, staggered editorial reveal)
 *   2. Introduction to Memory Management (camera pushes toward motherboard & CPU)
 *   3. Memory Allocation Assembly (blocks assemble into ordered layout)
 *   4. Sticky Scroll-Driven First Fit Walkthrough (real SimulationHistory steps for P1)
 *   5. Simulator Introduction (camera pulls back, floating glass simulator preview & Launch CTA)
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createIcons, icons } from 'lucide';
import { initHeroScene } from '../../three/heroScene.js';
import { initMiniFeatureScene } from '../../three/miniScenes.js';
import { createLearn3DController } from '../../three/learnScene.js';
import { SimulationHistory } from '../../algorithm/simulationHistory.js';
import { cloneDefaults } from '../../utils/storage.js';
import { appStore } from '../../state/appStore.js';

export function renderHomePage(outlet, { hardwareWorld } = {}) {
  const step = appStore.getCurrentStep();
  const total = step?.metrics?.totalMemory ?? 1100;
  const alloc = step?.metrics?.allocatedMemory ?? 0;

  const stripHtml = (step?.segments || [])
    .map((seg) => {
      const pct = Math.max(4, (seg.size / Math.max(1, total)) * 100);
      const isAlloc = seg.type === 'allocated';
      const name = isAlloc ? seg.processName : seg.label;
      return `<div class="preview-seg ${isAlloc ? 'is-alloc' : 'is-hole'}" style="width: ${pct.toFixed(1)}%">${name} · ${seg.size}</div>`;
    })
    .join('');

  outlet.innerHTML = `
    <!-- STAGE 1: CINEMATIC HERO -->
    <section class="hero" id="home-hero-stage" aria-labelledby="hero-heading">
      <div class="hero-canvas-layer" id="hero-3d-container" aria-hidden="true"></div>
      <div class="hero-scrim" aria-hidden="true"></div>

      <div class="container hero-content">
        <div class="hero-copy">
          <div class="hero-kicker" id="hero-pill">
            <span>MEMORA</span>
            <span style="opacity: 0.45">//</span>
            <span>VISUALIZE. ALLOCATE. UNDERSTAND.</span>
          </div>

          <h1 class="hero-title" id="hero-heading">
            MEMORY IS A RESOURCE.
            <span class="hero-title-subline">ALLOCATION IS AN ART.</span>
          </h1>

          <p class="hero-subtitle" id="hero-subtitle">
            Step inside a living 3D computer architecture. Watch CPUs, RAM banks, circuit buses,
            and variable memory partitions collaborate through the First Fit allocation algorithm.
          </p>

          <div class="hero-cta-row" id="hero-ctas">
            <a href="/learn" class="btn btn-secondary" data-route="/learn">
              <span>Explore Memory</span>
            </a>
            <a href="/simulator" class="btn btn-primary" data-route="/simulator">
              <i data-lucide="box" aria-hidden="true"></i>
              <span>Launch Simulator</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- STAGE 2: INTRODUCTION TO MEMORY MANAGEMENT -->
    <section class="story-band" id="home-intro-mm" aria-labelledby="home-intro-heading">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">01 // Introduction to Memory Management</span>
          <h2 class="section-title" id="home-intro-heading">
            From silicon bus traces to ordered OS partitions.
          </h2>
          <p class="section-subtitle">
            As programs execute, the operating system bridges physical RAM hardware with logical
            partition tables — assigning contiguous blocks without collisions.
          </p>
        </div>

        <div class="bento-features">
          <article class="feature-card span-7 crystal-card">
            <div class="feature-card-top">
              <span class="feature-index">01 / FIRST FIT ALGORITHM</span>
              <h3 class="feature-title">Linear Address Scan</h3>
              <p class="feature-body">
                Evaluates free memory holes strictly from the lowest address upward, committing
                each process to the first partition that satisfies its capacity.
              </p>
            </div>
            <div class="mini-3d-stage" id="mini-3d-scan" aria-label="Interactive 3D scan preview"></div>
          </article>

          <article class="feature-card span-5 crystal-card">
            <div class="feature-card-top">
              <span class="feature-index">02 / VARIABLE PARTITIONS</span>
              <h3 class="feature-title">Clean Partition Splitting</h3>
              <p class="feature-body">
                Allocating into a larger hole isolates the occupied region while keeping leftover
                space available as a contiguous free hole.
              </p>
            </div>
            <div class="mini-3d-stage" id="mini-3d-split" aria-label="Interactive 3D split preview"></div>
          </article>
        </div>
      </div>
    </section>

    <!-- STAGE 3: MEMORY ALLOCATION ASSEMBLY -->
    <section class="story-band" id="home-assembly" aria-labelledby="home-assembly-heading">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">02 // Contiguous Memory Assembly</span>
          <h2 class="section-title" id="home-assembly-heading">
            Organized memory holes scaled by true capacity.
          </h2>
          <p class="section-subtitle">
            Before allocation begins, the operating system maintains free partitions in ascending
            memory-address order. Here is our classic 1100 KB benchmark layout:
          </p>
        </div>

        <div class="assembly-grid">
          <div class="assembly-block-card crystal-card">
            <span class="feature-index">0x000000 – 0x019000</span>
            <h3 class="feature-title">Hole H1 · 100 KB</h3>
            <p class="feature-body">Available free partition (9.1% of RAM).</p>
          </div>
          <div class="assembly-block-card crystal-card">
            <span class="feature-index">0x019000 – 0x096000</span>
            <h3 class="feature-title">Hole H2 · 500 KB</h3>
            <p class="feature-body">Largest contiguous free region (45.5% of RAM).</p>
          </div>
          <div class="assembly-block-card crystal-card">
            <span class="feature-index">0x096000 – 0x0C8000</span>
            <h3 class="feature-title">Hole H3 · 200 KB</h3>
            <p class="feature-body">Mid-range free memory partition (18.2% of RAM).</p>
          </div>
          <div class="assembly-block-card crystal-card">
            <span class="feature-index">0x0C8000 – 0x113000</span>
            <h3 class="feature-title">Hole H4 · 300 KB</h3>
            <p class="feature-body">Upper-address free partition (27.2% of RAM).</p>
          </div>
        </div>
      </div>
    </section>

    <!-- STAGE 4: STICKY SCROLL-DRIVEN FIRST FIT STORYTELLING -->
    <section class="story-band" id="home-story" aria-labelledby="home-story-heading">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">03 // Scroll-Driven First Fit Execution</span>
          <h2 class="section-title" id="home-story-heading">
            Watch Process P1 (212 KB) navigate real memory state.
          </h2>
          <p class="section-subtitle">
            Scroll through each step below to drive the 3D First Fit engine step by step.
          </p>
        </div>

        <div class="story-split">
          <div class="story-sticky-stage">
            <div class="config-group-header">
              <span class="panel-title">Sticky 3D First Fit Stage</span>
              <span class="badge badge-coral mono" id="story-step-badge">Step 01 // P1 Enters</span>
            </div>
            <div class="story-canvas-box" id="home-story-3d"></div>
            <div class="readout-cell">
              <span class="readout-label">Synchronized Algorithm State</span>
              <span class="readout-value" id="story-state-log">Process P1 requests 212 KB.</span>
            </div>
          </div>

          <div class="story-steps-col">
            <article class="story-step-card crystal-card is-active" data-story-step="1">
              <span class="theory-card-num">STEP 01 // PROCESS ARRIVAL</span>
              <h3 class="theory-card-title">Process P1 (212 KB) enters the staging bus</h3>
              <p class="theory-card-body">
                P1 requests 212 KB of contiguous memory. First Fit initializes its pointer at the
                lowest address free hole (H1).
              </p>
            </article>

            <article class="story-step-card crystal-card" data-story-step="3">
              <span class="theory-card-num">STEP 02 // CORAL REJECTION</span>
              <h3 class="theory-card-title">H1 (100 KB) is insufficient</h3>
              <p class="theory-card-body">
                The scanning light evaluates H1 (100 KB &lt; 212 KB). H1 flashes soft coral to
                signal rejection, and the scan advances to H2.
              </p>
            </article>

            <article class="story-step-card crystal-card" data-story-step="5">
              <span class="theory-card-num">STEP 03 // CRYSTAL MATCH</span>
              <h3 class="theory-card-title">H2 (500 KB) satisfies P1</h3>
              <p class="theory-card-body">
                H2 provides 500 KB (&gt;= 212 KB). First Fit stops scanning immediately upon finding
                this first viable hole.
              </p>
            </article>

            <article class="story-step-card crystal-card" data-story-step="6">
              <span class="theory-card-num">STEP 04 // ALLOCATE &amp; SPLIT</span>
              <h3 class="theory-card-title">212 KB allocated · 288 KB free remainder</h3>
              <p class="theory-card-body">
                P1 occupies 212 KB inside H2, while the leftover 288 KB separates into a new
                crystal-blue free hole at address 312 KB (0x04E000).
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- STAGE 5: SIMULATOR INTRODUCTION & MULTI-PAGE DIRECTORY -->
    <section class="story-band" id="home-sim-intro" aria-labelledby="home-sim-heading">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">04 // Enter the Interactive Laboratory</span>
          <h2 class="section-title" id="home-sim-heading">
            Ready to test custom memory partitions?
          </h2>
          <p class="section-subtitle">
            Launch the full 3D First Fit Simulator to customize holes and processes, scrub timelines,
            deallocate memory, or inspect live analytics.
          </p>
        </div>

        <div class="hero-preview-frame" id="home-sim-preview" aria-label="Simulator Preview">
          <div class="hero-preview-bar">
            <div class="config-group-header">
              <span class="readout-label">ACTIVE SIMULATOR SNAPSHOT</span>
              <a href="/simulator" class="btn btn-sm btn-primary" data-route="/simulator">
                <i data-lucide="play" aria-hidden="true"></i>
                <span>Launch Simulator</span>
              </a>
            </div>
            <div class="hero-preview-strip">${stripHtml}</div>
          </div>

          <div class="hero-preview-meta">
            <div class="preview-stat">
              <span class="preview-stat-label">Total Memory</span>
              <span class="preview-stat-val tabular">${total} KB</span>
            </div>
            <div class="preview-stat">
              <span class="preview-stat-label">Allocated</span>
              <span class="preview-stat-val tabular">${alloc} KB</span>
            </div>
            <div class="preview-stat">
              <span class="preview-stat-label">Complexity</span>
              <span class="preview-stat-val mono">O(P × H)</span>
            </div>
          </div>
        </div>

        <div class="home-nav-grid" aria-label="Explore MEMORA Pages">
          <a href="/learn" class="home-route-card" data-route="/learn">
            <div>
              <span class="feature-index">PAGE 02 // /learn</span>
              <h3 class="feature-title" style="margin-top: 6px;">Understanding Memory</h3>
              <p class="feature-body" style="margin-top: 6px;">
                Foundational concepts, advantages, disadvantages, and an interactive 3D walkthrough.
              </p>
            </div>
            <span class="badge badge-cyan" style="width: fit-content;">Open Guide</span>
          </a>

          <a href="/simulator" class="home-route-card" data-route="/simulator">
            <div>
              <span class="feature-index">PAGE 03 // /simulator</span>
              <h3 class="feature-title" style="margin-top: 6px;">First Fit 3D Simulator</h3>
              <p class="feature-body" style="margin-top: 6px;">
                Configure custom blocks, step forward/back, deallocate processes, and inspect hex addresses.
              </p>
            </div>
            <span class="badge badge-coral" style="width: fit-content;">Launch Lab</span>
          </a>

          <a href="/analytics" class="home-route-card" data-route="/analytics">
            <div>
              <span class="feature-index">PAGE 04 // /analytics</span>
              <h3 class="feature-title" style="margin-top: 6px;">Memory Analytics</h3>
              <p class="feature-body" style="margin-top: 6px;">
                Live Chart.js utilization telemetry and 3D external fragmentation driven by simulator state.
              </p>
            </div>
            <span class="badge badge-purple" style="width: fit-content;">View Telemetry</span>
          </a>

          <a href="/algorithm" class="home-route-card" data-route="/algorithm">
            <div>
              <span class="feature-index">PAGE 05 // /algorithm</span>
              <h3 class="feature-title" style="margin-top: 6px;">Algorithm Explorer</h3>
              <p class="feature-body" style="margin-top: 6px;">
                Synchronized pseudocode line highlighting, deterministic step trace, and complexity analysis.
              </p>
            </div>
            <span class="badge badge-cyan" style="width: fit-content;">Inspect Logic</span>
          </a>

          <a href="/quiz" class="home-route-card" data-route="/quiz">
            <div>
              <span class="feature-index">PAGE 06 // /quiz</span>
              <h3 class="feature-title" style="margin-top: 6px;">Quiz &amp; Challenges</h3>
              <p class="feature-body" style="margin-top: 6px;">
                Difficulty-tiered problems, interactive memory diagrams, and predict-the-allocation tests.
              </p>
            </div>
            <span class="badge badge-green" style="width: fit-content;">Start Challenge</span>
          </a>

          <a href="/about" class="home-route-card" data-route="/about">
            <div>
              <span class="feature-index">PAGE 07 // /about</span>
              <h3 class="feature-title" style="margin-top: 6px;">About the Project</h3>
              <p class="feature-body" style="margin-top: 6px;">
                OSPP problem statement, objectives, methodology, learning outcomes, and credits.
              </p>
            </div>
            <span class="badge badge-neutral" style="width: fit-content;">Read Overview</span>
          </a>
        </div>
      </div>
    </section>
  `;

  createIcons({ icons, root: outlet });

  const heroScene = initHeroScene(document.getElementById('hero-3d-container'));
  const miniScan = initMiniFeatureScene(document.getElementById('mini-3d-scan'), 'scan');
  const miniSplit = initMiniFeatureScene(document.getElementById('mini-3d-split'), 'split');
  const story3D = createLearn3DController(document.getElementById('home-story-3d'));

  // Real First Fit SimulationHistory driving Stage 4 sticky 3D walkthrough
  const defs = cloneDefaults();
  const storyHistory = new SimulationHistory(defs.holes, defs.processes);
  const storyBadge = document.getElementById('story-step-badge');
  const storyLog = document.getElementById('story-state-log');
  const storyCards = Array.from(outlet.querySelectorAll('.story-step-card[data-story-step]'));

  const setStoryStep = (idx) => {
    const s = storyHistory.seek(idx);
    if (!s) return;
    story3D?.renderStep(s, 1);
    if (storyBadge) storyBadge.textContent = `Step ${idx} // ${s.log?.tag || s.type}`;
    if (storyLog) storyLog.textContent = s.log?.message || '';
    storyCards.forEach((c) => c.classList.toggle('is-active', Number(c.dataset.storyStep) === idx));
  };
  setStoryStep(1);

  storyCards.forEach((card) => {
    card.addEventListener('click', () => setStoryStep(Number(card.dataset.storyStep)));
  });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Stage 1: Hero entrance
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('#hero-pill', { y: 16, opacity: 0, duration: 0.6, delay: 0.15, clearProps: 'transform,opacity' })
      .from('#hero-heading', { y: 22, opacity: 0, duration: 0.78, clearProps: 'transform,opacity' }, '-=0.4')
      .from('#hero-subtitle', { y: 16, opacity: 0, duration: 0.65, clearProps: 'transform,opacity' }, '-=0.45')
      .from('#hero-ctas', { y: 14, opacity: 0, duration: 0.6, clearProps: 'transform,opacity' }, '-=0.4');

    // Stage 2: Scroll-driven camera approach toward motherboard & CPU
    if (hardwareWorld?.camera) {
      gsap.to(hardwareWorld.camera.position, {
        x: -2.2,
        y: 2.6,
        z: 14.8,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#home-intro-mm',
          start: 'top bottom',
          end: 'bottom center',
          scrub: 0.9
        }
      });

      // Stage 5: Camera pulls back cleanly for Simulator Introduction
      gsap.to(hardwareWorld.camera.position, {
        x: 0,
        y: 4.8,
        z: 22.5,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#home-sim-intro',
          start: 'top bottom',
          end: 'center center',
          scrub: 0.9
        }
      });
    }

    if (hardwareWorld?.pathwayMat) {
      gsap.to(hardwareWorld.pathwayMat, {
        emissiveIntensity: 0.85,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#home-intro-mm',
          start: 'top 80%',
          end: 'bottom 40%',
          scrub: true
        }
      });
    }

    // Stage 2 cards: Alternating horizontal + scale reveal
    gsap.from('.bento-features .feature-card', {
      x: (i) => (i % 2 === 0 ? -28 : 28),
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '#home-intro-mm',
        start: 'top 76%',
        once: true
      }
    });

    // Stage 3: Memory assembly clip-path + scale stagger
    gsap.from('.assembly-block-card', {
      scale: 0.88,
      y: 24,
      opacity: 0,
      duration: 0.65,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '#home-assembly',
        start: 'top 78%',
        once: true
      }
    });

    // Stage 4: ScrollTrigger binds each milestone card to real SimulationHistory step
    storyCards.forEach((card) => {
      const targetIdx = Number(card.dataset.storyStep);
      ScrollTrigger.create({
        trigger: card,
        start: 'top 62%',
        end: 'bottom 42%',
        onEnter: () => setStoryStep(targetIdx),
        onEnterBack: () => setStoryStep(targetIdx)
      });
    });

    // Stage 5: Simulator preview glass emerges with scale & fade
    gsap.from('#home-sim-preview', {
      scale: 0.94,
      y: 28,
      opacity: 0,
      duration: 0.78,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '#home-sim-intro',
        start: 'top 78%',
        once: true
      }
    });

    gsap.from('.home-nav-grid .home-route-card', {
      y: 22,
      opacity: 0,
      duration: 0.6,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.home-nav-grid',
        start: 'top 84%',
        once: true
      }
    });
  });

  return () => {
    mm.revert();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    heroScene?.dispose();
    miniScan?.dispose();
    miniSplit?.dispose();
    story3D?.dispose();
  };
}
