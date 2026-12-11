/**
 * PAGE 5: ALGORITHM EXPLORER (/algorithm)
 * Interactive First Fit pseudocode highlighter, live step-by-step execution trace,
 * splitting & failure mechanics, and time/space complexity breakdown — synced directly
 * with appStore (the active simulator configuration & step state).
 */

import { createIcons, icons } from 'lucide';
import { FIRST_FIT_PSEUDOCODE } from '../../algorithm/firstFit.js';
import { appStore } from '../../state/appStore.js';

export function renderAlgorithmPage(outlet) {
  outlet.innerHTML = `
    <section class="page-shell">
      <div class="container">
        <header class="page-header">
          <div class="page-header-copy">
            <span class="section-kicker">PAGE 05 // ALGORITHM EXPLORER (/algorithm)</span>
            <h1 class="page-title">First Fit Internals &amp; Execution Trace</h1>
            <p class="page-subtitle">
              Step through the real execution trace of your active simulator configuration. Watch
              every pseudocode line highlight alongside hole comparisons, partition splits, and
              failed-allocation decisions.
            </p>
          </div>
          <div class="page-header-actions">
            <button type="button" class="btn btn-secondary" id="algo-prev-btn">
              <i data-lucide="skip-back" aria-hidden="true"></i>
              <span>Prev Step</span>
            </button>
            <button type="button" class="btn btn-cyan" id="algo-play-btn">
              <i data-lucide="play" aria-hidden="true"></i>
              <span>Play Trace</span>
            </button>
            <button type="button" class="btn btn-secondary" id="algo-next-btn">
              <i data-lucide="skip-forward" aria-hidden="true"></i>
              <span>Next Step</span>
            </button>
            <button type="button" class="btn btn-ghost" id="algo-reset-btn">
              <i data-lucide="rotate-ccw" aria-hidden="true"></i>
              <span>Reset</span>
            </button>
            <a href="/simulator" class="btn btn-primary" data-route="/simulator">
              <span>Open in 3D Simulator</span>
            </a>
          </div>
        </header>

        <div class="algo-step-inspector" aria-live="polite">
          <div class="readout-cell">
            <span class="readout-label">Active Step</span>
            <span class="readout-value tabular" id="algo-step-idx">0 / 0</span>
          </div>
          <div class="readout-cell">
            <span class="readout-label">Operation Type</span>
            <span class="readout-value" id="algo-step-type">INIT</span>
          </div>
          <div class="readout-cell">
            <span class="readout-label">Hole Inspections</span>
            <span class="readout-value tabular" id="algo-comparisons">0</span>
          </div>
          <div class="readout-cell" style="border-color: var(--color-border-coral);">
            <span class="readout-label" style="color: var(--color-coral);">Execution Decision</span>
            <span class="readout-value" id="algo-decision" style="color: var(--color-coral);">—</span>
          </div>
        </div>

        <div class="algo-explorer-grid">
          <aside class="panel pseudocode-panel" aria-label="First Fit Pseudocode">
            <div class="panel-header">
              <span class="panel-title">
                <i data-lucide="code-2" aria-hidden="true"></i>
                <span>Step-by-Step Pseudocode</span>
              </span>
              <span class="badge badge-cyan" id="algo-pseudo-badge">Line 1</span>
            </div>
            <ol class="pseudocode-list" id="algo-pseudocode-list"></ol>
          </aside>

          <div class="panel pseudocode-panel">
            <div class="panel-header">
              <span class="panel-title">
                <i data-lucide="list-ordered" aria-hidden="true"></i>
                <span>Live Deterministic Execution Trace (Click any row)</span>
              </span>
              <span class="badge badge-neutral tabular" id="algo-trace-count">0 steps</span>
            </div>
            <div class="trace-table-wrap" id="algo-trace-list"></div>
          </div>
        </div>

        <div class="panel" style="padding: var(--space-4); margin-bottom: var(--space-6);">
          <div class="config-group-header" style="margin-bottom: var(--space-2);">
            <span class="panel-title">Live Address Partition State at Selected Step</span>
            <span class="badge badge-cyan tabular" id="algo-mem-util">0% Utilized</span>
          </div>
          <div class="segment-chips" id="algo-segment-chips"></div>
        </div>

        <div class="theory-grid">
          <article class="theory-card">
            <span class="theory-card-num">01 / SEARCHING MECHANISM</span>
            <h2 class="theory-card-title">Lowest-Address Linear Scan</h2>
            <p class="theory-card-body">
              For each process <span class="mono">P</span>, First Fit iterates over free holes
              ordered strictly by starting address. Unlike Best Fit (which scans every hole to
              minimize remainder), First Fit halts immediately on the first hole with
              <span class="mono">H.size &gt;= P.size</span>.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">02 / MEMORY SPLITTING</span>
            <h2 class="theory-card-title">Exact Partition Remainder</h2>
            <p class="theory-card-body">
              When <span class="mono">H.size &gt; P.size</span>, the hole splits into an
              allocated segment <span class="mono">[H.start, H.start + P.size)</span> and a free
              remainder <span class="mono">[H.start + P.size, H.end)</span>. On an exact fit, the
              hole is removed completely.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">03 / FAILED ALLOCATION</span>
            <h2 class="theory-card-title">Non-Contiguous Rejection</h2>
            <p class="theory-card-body">
              If the inner loop inspects all <span class="mono">H</span> holes without finding a
              single contiguous block of size <span class="mono">&gt;= P.size</span>,
              <span class="mono">allocated</span> remains <span class="mono">false</span> and
              <span class="mono">P</span> is marked Not Allocated.
            </p>
          </article>

          <article class="theory-card">
            <span class="theory-card-num">04 / COMPLEXITY ANALYSIS</span>
            <h2 class="theory-card-title">Time &amp; Space Complexity</h2>
            <p class="theory-card-body">
              <strong>Time:</strong> Worst-case <span class="mono">O(P × H)</span> when each of
              <span class="mono">P</span> processes scans up to <span class="mono">H</span> holes.
              <strong>Space:</strong> <span class="mono">O(H + P)</span> to maintain the ordered
              segment list and process table.
            </p>
          </article>
        </div>
      </div>
    </section>
  `;

  createIcons({ icons, root: outlet });

  const pseudoList = document.getElementById('algo-pseudocode-list');
  const pseudoBadge = document.getElementById('algo-pseudo-badge');
  const traceList = document.getElementById('algo-trace-list');
  const traceCount = document.getElementById('algo-trace-count');
  const stepIdxEl = document.getElementById('algo-step-idx');
  const stepTypeEl = document.getElementById('algo-step-type');
  const compsEl = document.getElementById('algo-comparisons');
  const decisionEl = document.getElementById('algo-decision');
  const utilEl = document.getElementById('algo-mem-util');
  const chipsEl = document.getElementById('algo-segment-chips');

  const prevBtn = document.getElementById('algo-prev-btn');
  const nextBtn = document.getElementById('algo-next-btn');
  const playBtn = document.getElementById('algo-play-btn');
  const resetBtn = document.getElementById('algo-reset-btn');

  if (pseudoList) {
    pseudoList.innerHTML = FIRST_FIT_PSEUDOCODE.map(
      (line, idx) => `
        <li class="pseudo-line" data-algo-line="${idx + 1}">
          <span class="pseudo-line-num">${String(idx + 1).padStart(2, '0')}</span>
          <span>${line}</span>
        </li>
      `
    ).join('');
  }

  let playTimer = null;
  let isPlaying = false;

  const stopPlay = () => {
    isPlaying = false;
    if (playTimer) {
      clearTimeout(playTimer);
      playTimer = null;
    }
    const span = playBtn?.querySelector('span');
    if (span) span.textContent = 'Play Trace';
  };

  const renderState = (step, history) => {
    if (!step || !history) return;
    const totalSteps = Math.max(0, history.getTotalSteps() - 1);
    const curIdx = history.getCurrentIndex();
    const lineNum = step.pseudocodeLine || 1;

    pseudoList?.querySelectorAll('.pseudo-line').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.algoLine) === lineNum);
    });
    if (pseudoBadge) pseudoBadge.textContent = `Line ${lineNum}`;
    if (traceCount) traceCount.textContent = `${history.getTotalSteps()} steps`;
    if (stepIdxEl) stepIdxEl.textContent = `${curIdx} / ${totalSteps}`;
    if (stepTypeEl) stepTypeEl.textContent = step.type;
    if (compsEl) compsEl.textContent = String(step.comparisons ?? 0);
    if (decisionEl) decisionEl.textContent = step.log?.message || '—';
    if (utilEl) utilEl.textContent = `${step.metrics.utilizationPercent}% Utilized (${step.metrics.allocatedMemory}/${step.metrics.totalMemory} KB)`;

    if (prevBtn) prevBtn.disabled = !history.canStepBackward();
    if (nextBtn) nextBtn.disabled = !history.canStepForward();

    if (chipsEl) {
      chipsEl.innerHTML = step.segments
        .map((seg) => {
          const isAlloc = seg.type === 'allocated';
          const title = isAlloc ? seg.processName : seg.label;
          return `<span class="segment-chip ${isAlloc ? 'is-allocated' : 'is-hole'}">${title}: ${seg.size} KB (${seg.hexStart})</span>`;
        })
        .join('');
    }

    if (traceList) {
      traceList.innerHTML = history.steps
        .map((s) => {
          const isCur = s.stepIndex === curIdx;
          const tag = s.log?.tag || s.type;
          const tone = s.log?.tone || 'info';
          const msg = s.log?.message || '';
          return `
            <button
              type="button"
              class="trace-step-row ${isCur ? 'is-current' : ''}"
              data-trace-idx="${s.stepIndex}"
              style="text-align: left; cursor: pointer; color: inherit;"
            >
              <span style="color: var(--color-text-dim)">#${String(s.stepIndex).padStart(2, '0')}</span>
              <span class="console-tag tone-${tone}">[${tag}]</span>
              <span class="console-msg">${escapeHtml(msg)}</span>
            </button>
          `;
        })
        .join('');

      traceList.querySelectorAll('button[data-trace-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopPlay();
          appStore.seek(Number(btn.dataset.traceIdx));
        });
      });

      const activeRow = traceList.querySelector('.trace-step-row.is-current');
      activeRow?.scrollIntoView({ block: 'nearest' });
    }
  };

  const unsubscribe = appStore.subscribe(renderState);

  prevBtn?.addEventListener('click', () => {
    stopPlay();
    appStore.prevStep();
  });

  nextBtn?.addEventListener('click', () => {
    stopPlay();
    appStore.nextStep();
  });

  resetBtn?.addEventListener('click', () => {
    stopPlay();
    appStore.resetSimulation();
  });

  const scheduleTick = () => {
    if (!isPlaying) return;
    if (!appStore.history.canStepForward()) {
      stopPlay();
      return;
    }
    playTimer = setTimeout(() => {
      if (!isPlaying) return;
      appStore.nextStep();
      scheduleTick();
    }, 650);
  };

  playBtn?.addEventListener('click', () => {
    if (isPlaying) {
      stopPlay();
      return;
    }
    if (!appStore.history.canStepForward()) {
      appStore.seek(0);
    }
    isPlaying = true;
    const span = playBtn.querySelector('span');
    if (span) span.textContent = 'Pause Trace';
    scheduleTick();
  });

  renderState(appStore.getCurrentStep(), appStore.history);

  return () => {
    stopPlay();
    unsubscribe();
  };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
