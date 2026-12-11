/**
 * PAGE 3: FIRST FIT SIMULATOR (/simulator)
 * Full floating glass 3D laboratory powered by appStore.
 */

import gsap from 'gsap';
import { createIcons, icons } from 'lucide';
import { appStore } from '../../state/appStore.js';
import { createSimulator3DController } from '../../three/simulatorScene.js';
import { renderExecutionConsole } from '../../components/executionConsole.js';
import {
  MAX_PROCESSES,
  MAX_SEGMENTS,
  validateHoleLabel,
  validateProcessName,
  validateSizeKB
} from '../../utils/validation.js';
import { showToast } from '../../utils/toast.js';

export function renderSimulatorPage(outlet) {
  outlet.innerHTML = `
    <section class="page-shell simulator-section">
      <div class="container">
        <header class="page-header">
          <div class="page-header-copy">
            <span class="section-kicker">PAGE 03 // FIRST FIT SIMULATOR (/simulator)</span>
            <h1 class="page-title">3D Memory Allocation Laboratory</h1>
            <p class="page-subtitle">
              Configure memory partitions and processes, step deterministically through First Fit
              scans, and inspect live splits, hex bounds, and coalescing in 3D space.
            </p>
          </div>
          <div class="page-header-actions">
            <a href="/algorithm" class="btn btn-secondary" data-route="/algorithm">
              <span>Algorithm Trace</span>
            </a>
            <a href="/analytics" class="btn btn-cyan" data-route="/analytics">
              <span>View Analytics</span>
            </a>
          </div>
        </header>

        <div class="simulator-glass-shell">
          <div class="simulator-workbench">
            <!-- Left Floating Panel: Configuration -->
            <aside class="panel sim-panel-left" id="sim-panel-left" aria-label="Memory and Process Configuration">
              <div class="panel-header">
                <span class="panel-title">
                  <i data-lucide="sliders-horizontal" aria-hidden="true"></i>
                  <span>Configuration</span>
                </span>
                <div class="nav-actions">
                  <button
                    type="button"
                    class="btn btn-sm btn-ghost"
                    id="restore-defaults-btn"
                    title="Restore default test case"
                  >
                    <i data-lucide="rotate-ccw" aria-hidden="true"></i>
                    <span>Defaults</span>
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-ghost sim-collapse-toggle"
                    data-collapse-target="sim-panel-left"
                    aria-expanded="true"
                    aria-label="Toggle configuration panel"
                  >
                    <i data-lucide="chevron-down" aria-hidden="true"></i>
                  </button>
                </div>
              </div>

              <div class="sim-panel-body">
                <div class="config-group">
                  <div class="config-group-header">
                    <span class="config-group-title">Memory Holes (KB)</span>
                    <span class="badge badge-cyan tabular" id="total-holes-badge">4 holes · 1100 KB</span>
                  </div>

                  <form class="config-add-form" id="add-hole-form" novalidate>
                    <input
                      type="text"
                      class="input-field"
                      id="new-hole-label"
                      placeholder="H5"
                      aria-label="New memory hole label"
                      maxlength="10"
                    />
                    <input
                      type="number"
                      class="input-field"
                      id="new-hole-size"
                      placeholder="Size KB"
                      aria-label="New memory hole size in KB"
                      min="1"
                      step="1"
                    />
                    <button type="submit" class="btn btn-sm btn-cyan" aria-label="Add memory hole">
                      <i data-lucide="plus" aria-hidden="true"></i>
                    </button>
                  </form>
                  <div class="form-error" id="hole-form-error" role="alert"></div>

                  <ul class="config-list" id="holes-config-list" aria-label="Configured memory holes"></ul>
                </div>

                <div class="config-group">
                  <div class="config-group-header">
                    <span class="config-group-title">Process Queue (KB)</span>
                    <span class="badge badge-purple tabular" id="total-procs-badge">4 processes</span>
                  </div>

                  <form class="config-add-form" id="add-proc-form" novalidate>
                    <input
                      type="text"
                      class="input-field"
                      id="new-proc-name"
                      placeholder="P5"
                      aria-label="New process name"
                      maxlength="12"
                    />
                    <input
                      type="number"
                      class="input-field"
                      id="new-proc-size"
                      placeholder="Size KB"
                      aria-label="New process size in KB"
                      min="1"
                      step="1"
                    />
                    <button type="submit" class="btn btn-sm btn-cyan" aria-label="Add process">
                      <i data-lucide="plus" aria-hidden="true"></i>
                    </button>
                  </form>
                  <div class="form-error" id="proc-form-error" role="alert"></div>

                  <ul class="config-list" id="procs-config-list" aria-label="Configured processes"></ul>
                </div>

                <div class="config-footer-actions">
                  <button type="button" class="btn btn-sm btn-secondary" id="preset-fragmented-btn">
                    <i data-lucide="split" aria-hidden="true"></i>
                    <span>Fragmented</span>
                  </button>
                  <button type="button" class="btn btn-sm btn-secondary" id="preset-exact-btn">
                    <i data-lucide="check-circle-2" aria-hidden="true"></i>
                    <span>Exact Fit</span>
                  </button>
                </div>
              </div>
            </aside>

            <!-- Center: Central 3D Architectural Viewport -->
            <div class="sim-viewport-card" id="sim-viewport-card">
              <div class="sim-viewport-topbar">
                <div class="sim-legend" aria-label="3D Memory Legend">
                  <span class="legend-item"><span class="legend-swatch swatch-free"></span>Free</span>
                  <span class="legend-item"><span class="legend-swatch swatch-allocated"></span>Allocated</span>
                  <span class="legend-item"><span class="legend-swatch swatch-searching"></span>Scanning</span>
                  <span class="legend-item"><span class="legend-swatch swatch-rejected"></span>Rejected</span>
                </div>
                <div class="nav-actions">
                  <span class="badge badge-neutral mono" id="sim-hover-inspector">
                    Hover 3D block to inspect
                  </span>
                  <button
                    type="button"
                    class="btn btn-sm btn-ghost"
                    id="reset-camera-btn"
                    title="Reset 3D camera angle"
                  >
                    <i data-lucide="video" aria-hidden="true"></i>
                    <span>Reset View</span>
                  </button>
                </div>
              </div>

              <div class="sim-canvas-wrap" id="sim-3d-container">
                <div class="sim-scan-vignette" aria-hidden="true"></div>
              </div>

              <div class="sim-hud-overlay" aria-live="polite">
                <div class="hud-pill-group">
                  <span class="hud-metric">
                    <span>Step</span>
                    <strong class="tabular" id="hud-step-counter">0 / 0</strong>
                  </span>
                  <span class="hud-metric">
                    <span>Process</span>
                    <strong id="hud-active-proc">Idle</strong>
                  </span>
                  <span class="hud-metric">
                    <span>Hole</span>
                    <strong id="hud-active-hole">—</strong>
                  </span>
                </div>
                <div class="hud-pill-group">
                  <span class="hud-metric">
                    <span>Allocated</span>
                    <strong class="tabular" id="hud-allocated-kb">0 KB</strong>
                  </span>
                  <span class="hud-metric">
                    <span>Free</span>
                    <strong class="tabular" id="hud-free-kb">1100 KB</strong>
                  </span>
                  <span class="hud-metric">
                    <span>Utilization</span>
                    <strong class="tabular" id="hud-utilization">0%</strong>
                  </span>
                </div>
              </div>
            </div>

            <!-- Right Floating Panel: Live Execution Console -->
            <aside class="panel sim-panel-right" id="sim-panel-right" aria-label="Live Execution Console">
              <div class="panel-header">
                <span class="panel-title">
                  <i data-lucide="terminal" aria-hidden="true"></i>
                  <span>Execution Log</span>
                </span>
                <div class="nav-actions">
                  <span class="badge badge-neutral" id="console-status-badge">Ready</span>
                  <button
                    type="button"
                    class="btn btn-icon btn-ghost sim-collapse-toggle"
                    data-collapse-target="sim-panel-right"
                    aria-expanded="true"
                    aria-label="Toggle execution log panel"
                  >
                    <i data-lucide="chevron-down" aria-hidden="true"></i>
                  </button>
                </div>
              </div>

              <div class="console-stream" id="execution-console-log" aria-live="polite"></div>

              <div class="console-segments-summary">
                <div class="config-group-header">
                  <span class="readout-label">Ordered Address Map</span>
                  <span class="readout-label tabular" id="console-total-kb">1100 KB</span>
                </div>
                <div class="segment-chips" id="console-segment-chips"></div>
              </div>
            </aside>
          </div>

          <!-- Floating Playback & Timeline Bar -->
          <div class="panel sim-bottom-bar">
            <div class="playback-row">
              <div class="playback-buttons">
                <button type="button" class="btn btn-primary" id="btn-run">
                  <i data-lucide="play" aria-hidden="true"></i>
                  <span>Run Simulation</span>
                </button>
                <button type="button" class="btn btn-secondary" id="btn-pause" disabled>
                  <i data-lucide="pause" aria-hidden="true"></i>
                  <span>Pause</span>
                </button>
                <button type="button" class="btn btn-secondary" id="btn-prev" disabled>
                  <i data-lucide="skip-back" aria-hidden="true"></i>
                  <span>Previous Step</span>
                </button>
                <button type="button" class="btn btn-secondary" id="btn-next">
                  <i data-lucide="skip-forward" aria-hidden="true"></i>
                  <span>Next Step</span>
                </button>
                <button type="button" class="btn btn-danger" id="btn-reset">
                  <i data-lucide="rotate-ccw" aria-hidden="true"></i>
                  <span>Reset</span>
                </button>
              </div>

              <div class="speed-selector" role="group" aria-label="Animation Speed">
                <span class="readout-label" style="padding-inline: 10px">Speed</span>
                <button type="button" class="speed-btn" data-speed="0.5">0.5x</button>
                <button type="button" class="speed-btn is-active" data-speed="1">1x</button>
                <button type="button" class="speed-btn" data-speed="2">2x</button>
                <button type="button" class="speed-btn" data-speed="3">3x</button>
              </div>
            </div>

            <div class="timeline-row">
              <label class="readout-label" for="timeline-slider">Simulation Timeline</label>
              <input
                type="range"
                class="timeline-slider"
                id="timeline-slider"
                min="0"
                max="0"
                value="0"
                aria-label="Simulation step timeline"
              />
              <span class="mono" style="font-size: 12px" id="timeline-label">Step 0 / 0</span>
            </div>

            <div class="dealloc-strip">
              <span class="readout-label">Process Deallocation &amp; Hole Coalescing:</span>
              <div class="dealloc-actions">
                <div class="dealloc-actions" id="dealloc-buttons">
                  <span class="readout-label">Allocate processes first to enable deallocation.</span>
                </div>
                <button type="button" class="btn btn-sm btn-cyan" id="btn-retry-rejected" hidden>
                  <i data-lucide="refresh-cw" aria-hidden="true"></i>
                  <span>Retry Rejected</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  createIcons({ icons, root: outlet });

  const inspectorEl = document.getElementById('sim-hover-inspector');
  const updateInspector = (segment) => {
    if (!inspectorEl) return;
    if (!segment) {
      inspectorEl.className = 'badge badge-neutral mono';
      inspectorEl.textContent = 'Hover 3D block to inspect';
      return;
    }
    const isAlloc = segment.type === 'allocated';
    inspectorEl.className = `badge ${isAlloc ? 'badge-green' : 'badge-cyan'} mono`;
    const name = isAlloc ? segment.processName : segment.label;
    inspectorEl.textContent = `${name} · ${segment.size} KB · ${segment.hexStart}–${segment.hexEnd}`;
  };

  const scene3D = createSimulator3DController(document.getElementById('sim-3d-container'), {
    onInspectSegment: updateInspector
  });

  let isPlaying = false;
  let playTimer = null;
  let hudAnimState = { allocated: 0, free: 0, util: 0 };

  const viewportCard = document.getElementById('sim-viewport-card');
  const holesListEl = document.getElementById('holes-config-list');
  const procsListEl = document.getElementById('procs-config-list');
  const totalHolesBadge = document.getElementById('total-holes-badge');
  const totalProcsBadge = document.getElementById('total-procs-badge');

  const addHoleForm = document.getElementById('add-hole-form');
  const newHoleLabelInput = document.getElementById('new-hole-label');
  const newHoleSizeInput = document.getElementById('new-hole-size');
  const holeErrorEl = document.getElementById('hole-form-error');

  const addProcForm = document.getElementById('add-proc-form');
  const newProcNameInput = document.getElementById('new-proc-name');
  const newProcSizeInput = document.getElementById('new-proc-size');
  const procErrorEl = document.getElementById('proc-form-error');

  const restoreBtn = document.getElementById('restore-defaults-btn');
  const presetFragBtn = document.getElementById('preset-fragmented-btn');
  const presetExactBtn = document.getElementById('preset-exact-btn');
  const resetCamBtn = document.getElementById('reset-camera-btn');

  const btnRun = document.getElementById('btn-run');
  const btnPause = document.getElementById('btn-pause');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnReset = document.getElementById('btn-reset');
  const speedBtns = Array.from(document.querySelectorAll('.speed-btn[data-speed]'));
  const timelineSlider = document.getElementById('timeline-slider');
  const timelineLabel = document.getElementById('timeline-label');
  const deallocContainer = document.getElementById('dealloc-buttons');
  const retryRejectedBtn = document.getElementById('btn-retry-rejected');

  const hudStep = document.getElementById('hud-step-counter');
  const hudProc = document.getElementById('hud-active-proc');
  const hudHole = document.getElementById('hud-active-hole');
  const hudAllocated = document.getElementById('hud-allocated-kb');
  const hudFree = document.getElementById('hud-free-kb');
  const hudUtil = document.getElementById('hud-utilization');

  const stopPlayback = () => {
    isPlaying = false;
    if (playTimer) {
      clearTimeout(playTimer);
      playTimer = null;
    }
    viewportCard?.classList.remove('is-scanning');
    syncPlaybackButtons();
  };

  const syncPlaybackButtons = () => {
    const history = appStore.history;
    const canForward = history.canStepForward();
    const canBack = history.canStepBackward();

    if (btnRun) {
      btnRun.disabled = isPlaying || !canForward;
      const labelSpan = btnRun.querySelector('span');
      if (labelSpan) {
        labelSpan.textContent =
          !isPlaying && history.getCurrentIndex() > 0 && canForward ? 'Resume' : 'Run Simulation';
      }
    }
    if (btnPause) btnPause.disabled = !isPlaying;
    if (btnNext) btnNext.disabled = isPlaying || !canForward;
    if (btnPrev) btnPrev.disabled = isPlaying || !canBack;
    if (timelineSlider) {
      timelineSlider.max = String(Math.max(0, history.getTotalSteps() - 1));
      timelineSlider.value = String(history.getCurrentIndex());
    }
    if (timelineLabel) {
      timelineLabel.textContent = `Step ${history.getCurrentIndex()} / ${Math.max(
        0,
        history.getTotalSteps() - 1
      )}`;
    }
  };

  const updateHUD = (step) => {
    if (!step) return;
    if (hudStep) {
      hudStep.textContent = `${step.stepIndex} / ${Math.max(0, appStore.history.getTotalSteps() - 1)}`;
    }
    if (hudProc) {
      hudProc.textContent = step.process ? `${step.process.name} (${step.process.size} KB)` : 'Idle';
    }
    if (hudHole) {
      hudHole.textContent = step.hole ? `${step.hole.label} (${step.hole.size} KB)` : '—';
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      if (hudAllocated) hudAllocated.textContent = `${step.metrics.allocatedMemory} KB`;
      if (hudFree) hudFree.textContent = `${step.metrics.freeMemory} KB`;
      if (hudUtil) hudUtil.textContent = `${step.metrics.utilizationPercent}%`;
      return;
    }

    gsap.killTweensOf(hudAnimState);
    gsap.to(hudAnimState, {
      allocated: step.metrics.allocatedMemory,
      free: step.metrics.freeMemory,
      util: step.metrics.utilizationPercent,
      duration: Math.max(0.18, 0.42 / appStore.speed),
      ease: 'power2.out',
      onUpdate: () => {
        if (hudAllocated) hudAllocated.textContent = `${Math.round(hudAnimState.allocated)} KB`;
        if (hudFree) hudFree.textContent = `${Math.round(hudAnimState.free)} KB`;
        if (hudUtil) hudUtil.textContent = `${hudAnimState.util.toFixed(2).replace(/\.00$/, '')}%`;
      }
    });
  };

  const renderDeallocationStrip = (step) => {
    if (!deallocContainer || !step) return;
    const allocatedSegments = step.segments.filter((s) => s.type === 'allocated');
    const hasRejected = step.processesStatus.some((p) => p.status === 'rejected');

    if (retryRejectedBtn) retryRejectedBtn.hidden = !hasRejected;

    if (allocatedSegments.length === 0) {
      deallocContainer.innerHTML =
        '<span class="readout-label">Allocate processes first to enable deallocation.</span>';
      return;
    }

    deallocContainer.innerHTML = allocatedSegments
      .map(
        (seg) => `
          <button type="button" class="btn btn-sm btn-secondary" data-dealloc-id="${seg.processId}">
            <i data-lucide="trash-2" aria-hidden="true"></i>
            <span>Free ${seg.processName} (${seg.size} KB)</span>
          </button>
        `
      )
      .join('');

    createIcons({ icons, root: deallocContainer });

    deallocContainer.querySelectorAll('button[data-dealloc-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopPlayback();
        const pid = btn.dataset.deallocId;
        const updatedStep = appStore.deallocate(pid);
        if (updatedStep) {
          showToast(`Deallocated ${pid} and coalesced adjacent holes.`, 'info');
        }
      });
    });
  };

  const applyStep = (step, history) => {
    if (!step) return;
    scene3D?.renderStep(step, appStore.speed);
    renderExecutionConsole(history, step);
    updateHUD(step);
    renderDeallocationStrip(step);
    syncPlaybackButtons();
  };

  const renderConfigLists = () => {
    const holes = appStore.holes;
    const processes = appStore.processes;
    const totalKB = holes.reduce((acc, h) => acc + h.size, 0);

    if (totalHolesBadge) {
      totalHolesBadge.textContent = `${holes.length} hole${holes.length === 1 ? '' : 's'} · ${totalKB} KB`;
    }
    if (totalProcsBadge) {
      totalProcsBadge.textContent = `${processes.length} process${processes.length === 1 ? '' : 'es'}`;
    }

    if (holesListEl) {
      holesListEl.innerHTML = holes
        .map(
          (hole, idx) => `
            <li class="config-item">
              <span class="config-item-badge">${hole.label}</span>
              <input
                type="number"
                class="input-field config-item-input"
                value="${hole.size}"
                min="1"
                step="1"
                data-hole-index="${idx}"
                aria-label="Size in KB for ${hole.label}"
              />
              <button
                type="button"
                class="btn btn-icon btn-ghost"
                data-remove-hole="${idx}"
                aria-label="Remove ${hole.label}"
              >
                <i data-lucide="x" aria-hidden="true"></i>
              </button>
            </li>
          `
        )
        .join('');

      holesListEl.querySelectorAll('input[data-hole-index]').forEach((input) => {
        input.addEventListener('change', () => {
          const idx = Number(input.dataset.holeIndex);
          const nextHoles = holes.map((h) => ({ ...h }));
          const check = validateSizeKB(input.value, nextHoles[idx].label);
          if (!check.valid) {
            input.classList.add('is-invalid');
            if (holeErrorEl) holeErrorEl.textContent = check.error;
            input.value = String(nextHoles[idx].size);
            showToast(check.error, 'error');
            return;
          }
          input.classList.remove('is-invalid');
          if (holeErrorEl) holeErrorEl.textContent = '';
          nextHoles[idx].size = check.value;
          stopPlayback();
          appStore.rebuild(nextHoles, processes);
          renderConfigLists();
        });
      });

      holesListEl.querySelectorAll('button[data-remove-hole]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextHoles = holes.map((h) => ({ ...h }));
          nextHoles.splice(Number(btn.dataset.removeHole), 1);
          stopPlayback();
          appStore.rebuild(nextHoles, processes);
          renderConfigLists();
        });
      });
    }

    if (procsListEl) {
      procsListEl.innerHTML = processes
        .map(
          (proc, idx) => `
            <li class="config-item">
              <span class="config-item-badge is-process">${proc.name}</span>
              <input
                type="number"
                class="input-field config-item-input"
                value="${proc.size}"
                min="1"
                step="1"
                data-proc-index="${idx}"
                aria-label="Size in KB for ${proc.name}"
              />
              <button
                type="button"
                class="btn btn-icon btn-ghost"
                data-remove-proc="${idx}"
                aria-label="Remove ${proc.name}"
              >
                <i data-lucide="x" aria-hidden="true"></i>
              </button>
            </li>
          `
        )
        .join('');

      procsListEl.querySelectorAll('input[data-proc-index]').forEach((input) => {
        input.addEventListener('change', () => {
          const idx = Number(input.dataset.procIndex);
          const nextProcs = processes.map((p) => ({ ...p }));
          const check = validateSizeKB(input.value, nextProcs[idx].name);
          if (!check.valid) {
            input.classList.add('is-invalid');
            if (procErrorEl) procErrorEl.textContent = check.error;
            input.value = String(nextProcs[idx].size);
            showToast(check.error, 'error');
            return;
          }
          input.classList.remove('is-invalid');
          if (procErrorEl) procErrorEl.textContent = '';
          nextProcs[idx].size = check.value;
          stopPlayback();
          appStore.rebuild(holes, nextProcs);
          renderConfigLists();
        });
      });

      procsListEl.querySelectorAll('button[data-remove-proc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextProcs = processes.map((p) => ({ ...p }));
          nextProcs.splice(Number(btn.dataset.removeProc), 1);
          stopPlayback();
          appStore.rebuild(holes, nextProcs);
          renderConfigLists();
        });
      });
    }

    createIcons({ icons, root: outlet });
  };

  addHoleForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const holes = appStore.holes;
    if (holes.length >= MAX_SEGMENTS) {
      if (holeErrorEl) holeErrorEl.textContent = `Maximum of ${MAX_SEGMENTS} memory holes reached.`;
      return;
    }

    const existingLabels = holes.map((h) => h.label);
    let c = holes.length + 1;
    while (existingLabels.some((l) => l.toLowerCase() === `h${c}`)) c += 1;

    const labelCheck = validateHoleLabel(newHoleLabelInput?.value || `H${c}`, existingLabels);
    const sizeCheck = validateSizeKB(newHoleSizeInput?.value, 'Hole size');

    if (!labelCheck.valid) {
      if (holeErrorEl) holeErrorEl.textContent = labelCheck.error;
      return;
    }
    if (!sizeCheck.valid) {
      if (holeErrorEl) holeErrorEl.textContent = sizeCheck.error;
      return;
    }

    if (holeErrorEl) holeErrorEl.textContent = '';
    const nextHoles = holes.concat([{ id: `${labelCheck.value}-${c}`, label: labelCheck.value, size: sizeCheck.value }]);
    if (newHoleLabelInput) newHoleLabelInput.value = '';
    if (newHoleSizeInput) newHoleSizeInput.value = '';
    stopPlayback();
    appStore.rebuild(nextHoles, appStore.processes);
    renderConfigLists();
    showToast(`Added memory hole ${labelCheck.value} (${sizeCheck.value} KB).`, 'success');
  });

  addProcForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const processes = appStore.processes;
    if (processes.length >= MAX_PROCESSES) {
      if (procErrorEl) procErrorEl.textContent = `Maximum of ${MAX_PROCESSES} processes reached.`;
      return;
    }

    const existingNames = processes.map((p) => p.name);
    let c = processes.length + 1;
    while (existingNames.some((n) => n.toLowerCase() === `p${c}`)) c += 1;

    const nameCheck = validateProcessName(newProcNameInput?.value || `P${c}`, existingNames);
    const sizeCheck = validateSizeKB(newProcSizeInput?.value, 'Process size');

    if (!nameCheck.valid) {
      if (procErrorEl) procErrorEl.textContent = nameCheck.error;
      return;
    }
    if (!sizeCheck.valid) {
      if (procErrorEl) procErrorEl.textContent = sizeCheck.error;
      return;
    }

    if (procErrorEl) procErrorEl.textContent = '';
    const nextProcs = processes.concat([{ id: `${nameCheck.value}-${c}`, name: nameCheck.value, size: sizeCheck.value }]);
    if (newProcNameInput) newProcNameInput.value = '';
    if (newProcSizeInput) newProcSizeInput.value = '';
    stopPlayback();
    appStore.rebuild(appStore.holes, nextProcs);
    renderConfigLists();
    showToast(`Queued process ${nameCheck.value} (${sizeCheck.value} KB).`, 'success');
  });

  restoreBtn?.addEventListener('click', () => {
    stopPlayback();
    if (holeErrorEl) holeErrorEl.textContent = '';
    if (procErrorEl) procErrorEl.textContent = '';
    appStore.restoreDefaults();
    renderConfigLists();
    showToast('Restored default test case (1100 KB / 4 processes).', 'info');
  });

  presetFragBtn?.addEventListener('click', () => {
    stopPlayback();
    appStore.rebuild(
      [
        { id: 'H1', label: 'H1', size: 150 },
        { id: 'H2', label: 'H2', size: 180 },
        { id: 'H3', label: 'H3', size: 220 },
        { id: 'H4', label: 'H4', size: 190 }
      ],
      [
        { id: 'P1', name: 'P1', size: 100 },
        { id: 'P2', name: 'P2', size: 120 },
        { id: 'P3', name: 'P3', size: 350 }
      ]
    );
    renderConfigLists();
    showToast('Loaded External Fragmentation preset.', 'info');
  });

  presetExactBtn?.addEventListener('click', () => {
    stopPlayback();
    appStore.rebuild(
      [
        { id: 'H1', label: 'H1', size: 128 },
        { id: 'H2', label: 'H2', size: 256 },
        { id: 'H3', label: 'H3', size: 512 }
      ],
      [
        { id: 'P1', name: 'P1', size: 128 },
        { id: 'P2', name: 'P2', size: 256 },
        { id: 'P3', name: 'P3', size: 512 }
      ]
    );
    renderConfigLists();
    showToast('Loaded Exact Fit preset.', 'info');
  });

  resetCamBtn?.addEventListener('click', () => scene3D?.resetCamera());

  const scheduleNextTick = () => {
    if (!isPlaying) return;
    if (!appStore.history.canStepForward()) {
      stopPlayback();
      const done = appStore.getCurrentStep();
      if (done) {
        showToast(
          `Simulation complete: ${done.metrics.allocatedCount} allocated, ${done.metrics.rejectedCount} rejected (${done.metrics.utilizationPercent}% utilization).`,
          done.metrics.rejectedCount > 0 ? 'info' : 'success'
        );
      }
      return;
    }

    const current = appStore.getCurrentStep();
    const baseDelayMs =
      current?.type === 'ALLOCATE_SPLIT' || current?.type === 'PROCESS_FAILED' ? 1050 : 780;
    const delay = Math.max(220, Math.round(baseDelayMs / appStore.speed));

    playTimer = setTimeout(() => {
      if (!isPlaying) return;
      appStore.nextStep();
      scheduleNextTick();
    }, delay);
  };

  btnRun?.addEventListener('click', () => {
    if (appStore.holes.length === 0) {
      showToast('Add at least one memory hole before running.', 'error');
      return;
    }
    if (appStore.processes.length === 0) {
      showToast('Add at least one process to allocate.', 'error');
      return;
    }
    if (!appStore.history.canStepForward()) {
      appStore.seek(0);
    }
    isPlaying = true;
    viewportCard?.classList.add('is-scanning');
    syncPlaybackButtons();
    if (appStore.history.getCurrentIndex() === 0 && appStore.history.canStepForward()) {
      appStore.nextStep();
    }
    scheduleNextTick();
  });

  btnPause?.addEventListener('click', () => stopPlayback());
  btnNext?.addEventListener('click', () => {
    stopPlayback();
    appStore.nextStep();
  });
  btnPrev?.addEventListener('click', () => {
    stopPlayback();
    appStore.prevStep();
  });
  btnReset?.addEventListener('click', () => {
    stopPlayback();
    appStore.resetSimulation();
    showToast('Simulation reset to initial configuration.', 'info');
  });

  retryRejectedBtn?.addEventListener('click', () => {
    stopPlayback();
    const step = appStore.retryRejected();
    if (!step) return;
    isPlaying = true;
    viewportCard?.classList.add('is-scanning');
    syncPlaybackButtons();
    scheduleNextTick();
  });

  timelineSlider?.addEventListener('input', () => {
    stopPlayback();
    appStore.seek(Number(timelineSlider.value));
  });

  const syncSpeedButtons = () => {
    speedBtns.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.speed) === appStore.speed));
  };

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      appStore.setSpeed(Number(btn.dataset.speed) || 1);
      syncSpeedButtons();
    });
  });

  outlet.querySelectorAll('.sim-collapse-toggle[data-collapse-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetEl = document.getElementById(btn.dataset.collapseTarget);
      if (!targetEl) return;
      const collapsed = targetEl.classList.toggle('panel-is-collapsed');
      btn.setAttribute('aria-expanded', String(!collapsed));
    });
  });

  const unsubscribe = appStore.subscribe(applyStep);

  syncSpeedButtons();
  renderConfigLists();
  applyStep(appStore.getCurrentStep(), appStore.history);

  return () => {
    stopPlayback();
    gsap.killTweensOf(hudAnimState);
    unsubscribe();
    scene3D?.dispose();
  };
}
