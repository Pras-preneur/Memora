/**
 * PAGE 2: UNDERSTANDING MEMORY (/learn)
 * Covers all 9 core OS memory management topics + interactive 3D walkthrough example
 * + advantages/disadvantages, complexity, and fragmentation comparison.
 */

import { createIcons, icons } from 'lucide';
import { createLearn3DController } from '../../three/learnScene.js';
import { FIRST_FIT_PSEUDOCODE } from '../../algorithm/firstFit.js';
import { SimulationHistory } from '../../algorithm/simulationHistory.js';
import { cloneDefaults } from '../../utils/storage.js';

export function renderLearnPage(outlet) {
  outlet.innerHTML = `
    <section class="page-shell">
      <div class="container">
        <header class="page-header">
          <div class="page-header-copy">
            <span class="section-kicker">PAGE 02 // UNDERSTANDING MEMORY (/learn)</span>
            <h1 class="page-title">How Operating Systems Manage &amp; Allocate Memory</h1>
            <p class="page-subtitle">
              A complete conceptual guide to contiguous memory allocation, free holes, partition
              splitting, time complexity, and fragmentation — paired with an interactive 3D
              walkthrough.
            </p>
          </div>
          <div class="page-header-actions">
            <a href="/algorithm" class="btn btn-secondary" data-route="/algorithm">
              <span>Algorithm Explorer</span>
            </a>
            <a href="/simulator" class="btn btn-primary" data-route="/simulator">
              <i data-lucide="play" aria-hidden="true"></i>
              <span>Open 3D Simulator</span>
            </a>
          </div>
        </header>

        <div class="theory-grid">
          <article class="theory-card">
            <span class="theory-card-num">01 / OS MEMORY MANAGEMENT</span>
            <h2 class="theory-card-title">Introduction to OS Memory Management</h2>
            <p class="theory-card-body">
              Main memory (RAM) is a finite hardware resource shared by the kernel and user
              programs. The memory manager tracks which regions are in use, allocates space to new
              processes, and reclaims freed space upon termination.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">02 / MEMORY ALLOCATION</span>
            <h2 class="theory-card-title">What is Memory Allocation?</h2>
            <p class="theory-card-body">
              Memory allocation is the process of binding a program's memory requirement to a
              contiguous physical or logical address interval so instructions, stack, and heap have
              protected space.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">03 / MEMORY BLOCKS</span>
            <h2 class="theory-card-title">What are Memory Blocks?</h2>
            <p class="theory-card-body">
              Address space is partitioned into blocks. Unassigned blocks are called free holes,
              ordered sequentially from the lowest address upward.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">04 / PROCESSES</span>
            <h2 class="theory-card-title">What are Processes?</h2>
            <p class="theory-card-body">
              A process is an active execution unit requesting a specific amount of contiguous RAM
              (measured in KB) before the OS scheduler can admit it.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">05 / FIRST FIT</span>
            <h2 class="theory-card-title">What is First Fit?</h2>
            <p class="theory-card-body">
              First Fit assigns each arriving process to the very first free hole along the ordered
              memory address list whose capacity is at least the process size.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">06 / MECHANISM</span>
            <h2 class="theory-card-title">How Does First Fit Work?</h2>
            <p class="theory-card-body">
              Starting at address 0, it compares <span class="mono">hole.size &gt;= process.size</span>.
              On a match, it allocates the process and splits leftover memory (<span class="mono">H.size − P.size</span>)
              into a new free hole at <span class="mono">H.start + P.size</span>.
            </p>
          </article>
        </div>

        <div class="reference-grid">
          <article class="panel ref-card crystal-card">
            <h2 class="theory-card-title">Advantages &amp; Disadvantages</h2>
            <ul class="ref-list">
              <li><strong>Advantage:</strong> Fast search — terminates at the first viable hole instead of scanning all holes.</li>
              <li><strong>Advantage:</strong> Simple maintenance without sorting free lists by size.</li>
              <li><strong>Disadvantage:</strong> Concentrates small leftover fragments near lower memory addresses.</li>
              <li><strong>Disadvantage:</strong> Cannot prevent external fragmentation across non-contiguous holes.</li>
            </ul>
          </article>

          <article class="panel ref-card crystal-card">
            <h2 class="theory-card-title">Time Complexity</h2>
            <p class="theory-card-body">
              Worst-case search complexity is <span class="badge badge-cyan mono">O(P × H)</span>
              where <span class="mono">P</span> is the number of incoming processes and
              <span class="mono">H</span> is the number of available free holes.
            </p>
            <p class="theory-card-body">
              Best-case complexity is <span class="mono">O(P)</span> when the first inspected hole
              satisfies every request immediately.
            </p>
          </article>

          <article class="panel ref-card crystal-card">
            <h2 class="theory-card-title">Memory Fragmentation</h2>
            <p class="theory-card-body">
              In variable-sized partitions, holes split to exact process sizes, keeping
              <strong>internal fragmentation at 0 KB</strong>.
            </p>
            <p class="theory-card-body">
              <strong>External fragmentation</strong> occurs when sufficient total free memory exists
              across multiple non-contiguous holes, yet no single hole is large enough.
            </p>
          </article>
        </div>

        <div class="learn-lab-grid">
          <div class="panel learn-3d-panel">
            <div class="learn-process-bar">
              <span class="panel-title">
                <i data-lucide="mouse-pointer-click" aria-hidden="true"></i>
                <span>Interactive 3D Example (H1=100, H2=500, H3=200, H4=300 KB)</span>
              </span>
              <div class="learn-process-pills" id="learn-process-buttons">
                <button type="button" class="learn-proc-btn" data-process-id="P1">P1 (212 KB)</button>
                <button type="button" class="learn-proc-btn" data-process-id="P2">P2 (100 KB)</button>
                <button type="button" class="learn-proc-btn" data-process-id="P3">P3 (417 KB)</button>
                <button type="button" class="learn-proc-btn" data-process-id="P4">P4 (112 KB)</button>
                <button type="button" class="btn btn-sm btn-ghost" id="learn-reset-btn">
                  <i data-lucide="rotate-ccw" aria-hidden="true"></i>
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div class="learn-canvas-wrap" id="learn-3d-container"></div>

            <div class="learn-readout-grid" aria-live="polite">
              <div class="readout-cell">
                <span class="readout-label">Current Process</span>
                <span class="readout-value" id="learn-cur-proc">Click P1–P4</span>
              </div>
              <div class="readout-cell">
                <span class="readout-label">Current Hole</span>
                <span class="readout-value" id="learn-cur-hole">—</span>
              </div>
              <div class="readout-cell">
                <span class="readout-label">Required</span>
                <span class="readout-value" id="learn-req-mem">—</span>
              </div>
              <div class="readout-cell">
                <span class="readout-label">Available</span>
                <span class="readout-value" id="learn-avail-mem">—</span>
              </div>
              <div class="readout-cell">
                <span class="readout-label">Search Decision</span>
                <span class="readout-value" id="learn-decision">Waiting</span>
              </div>
              <div class="readout-cell">
                <span class="readout-label">Result</span>
                <span class="readout-value" id="learn-result">—</span>
              </div>
            </div>
          </div>

          <aside class="panel pseudocode-panel" aria-label="First Fit Pseudocode">
            <div class="panel-header">
              <span class="panel-title">
                <i data-lucide="code-2" aria-hidden="true"></i>
                <span>First Fit Pseudocode</span>
              </span>
              <span class="badge badge-cyan" id="learn-pseudo-badge">Line 1</span>
            </div>
            <ol class="pseudocode-list" id="learn-pseudocode-list"></ol>
          </aside>
        </div>
      </div>
    </section>
  `;

  createIcons({ icons, root: outlet });

  const learn3D = createLearn3DController(document.getElementById('learn-3d-container'));
  const pseudoList = document.getElementById('learn-pseudocode-list');
  const pseudoBadge = document.getElementById('learn-pseudo-badge');
  const procButtons = Array.from(
    document.querySelectorAll('#learn-process-buttons button[data-process-id]')
  );
  const resetBtn = document.getElementById('learn-reset-btn');

  const curProcEl = document.getElementById('learn-cur-proc');
  const curHoleEl = document.getElementById('learn-cur-hole');
  const reqMemEl = document.getElementById('learn-req-mem');
  const availMemEl = document.getElementById('learn-avail-mem');
  const decisionEl = document.getElementById('learn-decision');
  const resultEl = document.getElementById('learn-result');

  if (pseudoList) {
    pseudoList.innerHTML = FIRST_FIT_PSEUDOCODE.map(
      (line, idx) => `
        <li class="pseudo-line" data-pseudo-line="${idx + 1}">
          <span class="pseudo-line-num">${String(idx + 1).padStart(2, '0')}</span>
          <span>${line}</span>
        </li>
      `
    ).join('');
  }

  const defaults = cloneDefaults();
  const learnHistory = new SimulationHistory(defaults.holes, defaults.processes);
  let animTimer = null;

  const updateReadouts = (step) => {
    if (!step) return;
    const lineNum = step.pseudocodeLine || 1;
    pseudoList?.querySelectorAll('.pseudo-line').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.pseudoLine) === lineNum);
    });
    if (pseudoBadge) pseudoBadge.textContent = `Line ${lineNum}`;
    if (curProcEl) curProcEl.textContent = step.process ? `${step.process.name}` : 'Ready (Click P1–P4)';
    if (curHoleEl) curHoleEl.textContent = step.hole ? `${step.hole.label}` : '—';
    if (reqMemEl) reqMemEl.textContent = step.process ? `${step.process.size} KB` : '—';
    if (availMemEl) availMemEl.textContent = step.hole ? `${step.hole.size} KB` : '—';

    if (decisionEl) {
      if (step.type === 'CHECK_HOLE') {
        decisionEl.textContent = `Comparing ${step.hole.size} >= ${step.process.size}?`;
        decisionEl.style.color = 'var(--color-amber)';
      } else if (step.type === 'HOLE_REJECT') {
        decisionEl.textContent = `${step.hole.label} too small — Next hole`;
        decisionEl.style.color = 'var(--color-red)';
      } else if (step.type === 'HOLE_MATCH') {
        decisionEl.textContent = `${step.hole.label} fits! Allocating`;
        decisionEl.style.color = 'var(--color-green)';
      } else if (step.type === 'ALLOCATE_SPLIT') {
        const rem = step.remainingSegment ? `${step.remainingSegment.size} KB free` : '0 KB left';
        decisionEl.textContent = `Split complete (${rem})`;
        decisionEl.style.color = 'var(--color-green)';
      } else if (step.type === 'PROCESS_FAILED') {
        decisionEl.textContent = 'No hole fits request';
        decisionEl.style.color = 'var(--color-red)';
      } else {
        decisionEl.textContent = 'Waiting';
        decisionEl.style.color = 'var(--color-text)';
      }
    }

    if (resultEl) {
      if (step.type === 'ALLOCATE_SPLIT' && step.process) {
        resultEl.textContent = `${step.process.name} -> ${step.hole.label} (${step.process.size} KB)`;
        resultEl.style.color = 'var(--color-green)';
      } else if (step.type === 'PROCESS_FAILED' && step.process) {
        resultEl.textContent = `${step.process.name} Not Allocated`;
        resultEl.style.color = 'var(--color-red)';
      } else {
        resultEl.textContent = 'In Progress';
        resultEl.style.color = 'var(--color-text-muted)';
      }
    }
  };

  const stopAnim = () => {
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
  };

  procButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAnim();
      const pid = btn.dataset.processId;
      procButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.processId === pid));
      const steps = learnHistory.steps;
      const enterIdx = steps.findIndex((s) => s.type === 'PROCESS_ENTER' && s.process?.id === pid);
      if (enterIdx === -1) return;

      let endIdx = enterIdx;
      for (let i = enterIdx + 1; i < steps.length; i++) {
        endIdx = i;
        if (
          (steps[i].type === 'ALLOCATE_SPLIT' || steps[i].type === 'PROCESS_FAILED') &&
          steps[i].process?.id === pid
        ) {
          break;
        }
      }

      let cursor = Math.max(0, enterIdx - 1);
      const tick = () => {
        if (cursor > endIdx) return;
        const step = learnHistory.seek(cursor);
        learn3D?.renderStep(step, 1);
        updateReadouts(step);
        cursor += 1;
        if (cursor <= endIdx) animTimer = setTimeout(tick, 880);
      };
      tick();
    });
  });

  resetBtn?.addEventListener('click', () => {
    stopAnim();
    procButtons.forEach((b) => b.classList.remove('is-active'));
    const initial = learnHistory.reset();
    learn3D?.renderStep(initial, 1);
    updateReadouts(initial);
  });

  const initStep = learnHistory.getCurrentStep();
  learn3D?.renderStep(initStep, 1);
  updateReadouts(initStep);

  return () => {
    stopAnim();
    learn3D?.dispose();
  };
}
