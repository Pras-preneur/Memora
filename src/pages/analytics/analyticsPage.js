/**
 * PAGE 4: MEMORY ANALYTICS (/analytics)
 * Derives 100% of KPIs, Chart.js charts, Allocation History table, and
 * 3D External Fragmentation view directly from the active simulator state (appStore).
 */

import Chart from 'chart.js/auto';
import gsap from 'gsap';
import { createIcons, icons } from 'lucide';
import { appStore } from '../../state/appStore.js';
import { initFragmentationScene } from '../../three/fragmentationScene.js';

Chart.defaults.color = '#A6A6B0';
Chart.defaults.borderColor = 'rgba(244, 240, 237, 0.08)';
Chart.defaults.font.family = "'Manrope', system-ui, sans-serif";

export function renderAnalyticsPage(outlet) {
  const step = appStore.getCurrentStep();
  const history = appStore.history;
  const m = step.metrics;
  const maxStep = Math.max(0, history.getTotalSteps() - 1);
  const atInitial = history.getCurrentIndex() === 0 && maxStep > 0;

  outlet.innerHTML = `
    <section class="page-shell">
      <div class="container">
        <header class="page-header">
          <div class="page-header-copy">
            <span class="section-kicker">PAGE 04 // MEMORY ANALYTICS (/analytics)</span>
            <h1 class="page-title">Memory Utilization &amp; Fragmentation Telemetry</h1>
            <p class="page-subtitle">
              All statistics, charts, and segment histories below derive directly from your active
              First Fit simulator state — zero hardcoded sample metrics.
            </p>
          </div>
          <div class="page-header-actions">
            <a href="/simulator" class="btn btn-primary" data-route="/simulator">
              <span>Configure in Simulator</span>
            </a>
          </div>
        </header>

        <div class="sync-banner">
          <div>
            <strong style="color: var(--color-ice);">Live Simulator Source of Truth:</strong>
            <span class="mono" style="font-size: 13px; margin-left: 8px;" id="analytics-sync-label">
              Step ${history.getCurrentIndex()} / ${maxStep} · ${m.totalMemory} KB Total
            </span>
          </div>
          <div class="nav-actions">
            ${
              atInitial
                ? `<button type="button" class="btn btn-sm btn-cyan" id="analytics-run-all-btn">
                    <i data-lucide="fast-forward" aria-hidden="true"></i>
                    <span>Evaluate Full Simulation</span>
                  </button>`
                : ''
            }
            <button type="button" class="btn btn-sm btn-secondary" id="analytics-reset-btn">
              <i data-lucide="rotate-ccw" aria-hidden="true"></i>
              <span>Reset to Step 0</span>
            </button>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-label">Total Memory</span>
            <span class="kpi-value tabular" id="kpi-total">${m.totalMemory} KB</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Allocated Memory</span>
            <span class="kpi-value tabular" id="kpi-allocated" style="color: var(--color-green)">${m.allocatedMemory} KB</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Free Memory</span>
            <span class="kpi-value tabular" id="kpi-free" style="color: var(--color-ice)">${m.freeMemory} KB</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Utilization</span>
            <span class="kpi-value tabular" id="kpi-utilization">${m.utilizationPercent}%</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Allocated Processes</span>
            <span class="kpi-value tabular" id="kpi-alloc-procs">${m.allocatedCount}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Failed Processes</span>
            <span class="kpi-value tabular" id="kpi-failed-procs" style="color: var(--color-red)">${m.rejectedCount}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Available Free Holes</span>
            <span class="kpi-value tabular" id="kpi-free-holes">${m.freeHolesCount}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">External Frag</span>
            <span class="kpi-value tabular" id="kpi-ext-frag" style="color: var(--color-amber)">${m.externalFragmentationKB} KB</span>
          </div>
        </div>

        <div class="charts-grid">
          <article class="panel chart-card">
            <div class="chart-header">
              <h2 class="panel-title">Allocated vs Free Memory</h2>
              <span class="badge badge-cyan">KB Split</span>
            </div>
            <div class="chart-canvas-box">
              <canvas id="chart-memory-split" aria-label="Allocated vs Free Memory chart"></canvas>
            </div>
          </article>

          <article class="panel chart-card">
            <div class="chart-header">
              <h2 class="panel-title">Process Allocation Status</h2>
              <span class="badge badge-purple">Queue Outcome</span>
            </div>
            <div class="chart-canvas-box">
              <canvas id="chart-process-status" aria-label="Process Allocation Status chart"></canvas>
            </div>
          </article>

          <article class="panel chart-card">
            <div class="chart-header">
              <h2 class="panel-title">Memory Utilization Over Steps</h2>
              <span class="badge badge-green">% Trend</span>
            </div>
            <div class="chart-canvas-box">
              <canvas id="chart-utilization-trend" aria-label="Memory Utilization trend chart"></canvas>
            </div>
          </article>

          <article class="panel chart-card">
            <div class="chart-header">
              <h2 class="panel-title">Ordered Partition Map</h2>
              <span class="badge badge-amber">Address Order</span>
            </div>
            <div class="chart-canvas-box">
              <canvas id="chart-allocation-history" aria-label="Ordered Partition Map chart"></canvas>
            </div>
          </article>
        </div>

        <div class="panel" style="padding: var(--space-4); margin-bottom: var(--space-6);">
          <div class="config-group-header" style="margin-bottom: var(--space-3);">
            <h2 class="panel-title">Allocation History Log (Active Simulation)</h2>
            <span class="badge badge-neutral mono" id="analytics-history-count">0 events</span>
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Step</th>
                  <th>Event</th>
                  <th>Details</th>
                  <th>Utilization</th>
                </tr>
              </thead>
              <tbody id="analytics-history-tbody"></tbody>
            </table>
          </div>
        </div>

        <div class="panel fragmentation-lab">
          <div class="frag-copy">
            <span class="section-kicker">External Fragmentation 3D Visualization</span>
            <h2 style="font-size: var(--text-h2); font-weight: 300;">
              Why Total Free Memory Can Still Reject a Process
            </h2>
            <p class="theory-card-body">
              External fragmentation arises when free memory is scattered across non-contiguous
              holes. Even when combined free memory exceeds a request, First Fit must reject the
              process if no single contiguous hole is large enough.
            </p>
            <p class="theory-card-body">
              Because variable-sized partitions split holes cleanly, internal fragmentation remains
              <strong>0 KB</strong>. Current largest contiguous free hole:
              <strong class="mono" style="color: var(--color-ice);" id="analytics-largest-hole">${m.largestFreeHole} KB</strong>.
            </p>
            <div>
              <button type="button" class="btn btn-sm btn-cyan" id="frag-replay-btn">
                <i data-lucide="play" aria-hidden="true"></i>
                <span>Animate Fragmentation Check</span>
              </button>
            </div>
          </div>
          <div class="frag-3d-box" id="frag-3d-container" aria-label="3D External Fragmentation Visualization"></div>
        </div>
      </div>
    </section>
  `;

  createIcons({ icons, root: outlet });

  const fragScene = initFragmentationScene(document.getElementById('frag-3d-container'));
  document.getElementById('frag-replay-btn')?.addEventListener('click', () => fragScene?.replay());

  const splitChart = new Chart(document.getElementById('chart-memory-split'), {
    type: 'doughnut',
    data: {
      labels: ['Allocated (KB)', 'Free (KB)'],
      datasets: [
        {
          data: [m.allocatedMemory, m.freeMemory],
          backgroundColor: ['rgba(255, 143, 145, 0.78)', 'rgba(169, 221, 242, 0.56)'],
          borderColor: ['#FF8F91', '#A9DDF2'],
          borderWidth: 1.5
        }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'bottom' } } }
  });

  const statusChart = new Chart(document.getElementById('chart-process-status'), {
    type: 'bar',
    data: {
      labels: ['Allocated', 'Pending', 'Rejected'],
      datasets: [
        {
          label: 'Processes',
          data: [m.allocatedCount, m.pendingCount, m.rejectedCount],
          backgroundColor: ['rgba(169, 221, 242, 0.76)', 'rgba(184, 165, 232, 0.72)', 'rgba(255, 143, 145, 0.76)'],
          borderColor: ['#A9DDF2', '#B8A5E8', '#FF8F91'],
          borderWidth: 1.2,
          borderRadius: 6
        }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
  });

  const trendChart = new Chart(document.getElementById('chart-utilization-trend'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Utilization (%)',
          data: [],
          borderColor: '#FF8F91',
          backgroundColor: 'rgba(255, 143, 145, 0.14)',
          fill: true,
          tension: 0.28,
          pointRadius: 3,
          pointBackgroundColor: '#A9DDF2'
        }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }
  });

  const historyChart = new Chart(document.getElementById('chart-allocation-history'), {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{ label: 'KB', data: [], backgroundColor: [], borderColor: [], borderWidth: 1.2, borderRadius: 5 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
  });

  const animCounters = { total: m.totalMemory, alloc: m.allocatedMemory, free: m.freeMemory, util: m.utilizationPercent };

  const renderAnalytics = (curStep, simHistory) => {
    if (!curStep) return;
    const cm = curStep.metrics;

    const syncLabel = document.getElementById('analytics-sync-label');
    if (syncLabel) {
      syncLabel.textContent = `Step ${simHistory.getCurrentIndex()} / ${Math.max(0, simHistory.getTotalSteps() - 1)} · ${cm.totalMemory} KB Total`;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const kpiTotal = document.getElementById('kpi-total');
    const kpiAlloc = document.getElementById('kpi-allocated');
    const kpiFree = document.getElementById('kpi-free');
    const kpiUtil = document.getElementById('kpi-utilization');

    if (reduced) {
      if (kpiTotal) kpiTotal.textContent = `${cm.totalMemory} KB`;
      if (kpiAlloc) kpiAlloc.textContent = `${cm.allocatedMemory} KB`;
      if (kpiFree) kpiFree.textContent = `${cm.freeMemory} KB`;
      if (kpiUtil) kpiUtil.textContent = `${cm.utilizationPercent}%`;
    } else {
      gsap.killTweensOf(animCounters);
      gsap.to(animCounters, {
        total: cm.totalMemory,
        alloc: cm.allocatedMemory,
        free: cm.freeMemory,
        util: cm.utilizationPercent,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          if (kpiTotal) kpiTotal.textContent = `${Math.round(animCounters.total)} KB`;
          if (kpiAlloc) kpiAlloc.textContent = `${Math.round(animCounters.alloc)} KB`;
          if (kpiFree) kpiFree.textContent = `${Math.round(animCounters.free)} KB`;
          if (kpiUtil) kpiUtil.textContent = `${animCounters.util.toFixed(2).replace(/\.00$/, '')}%`;
        }
      });
    }

    const elAllocProcs = document.getElementById('kpi-alloc-procs');
    const elFailProcs = document.getElementById('kpi-failed-procs');
    const elFreeHoles = document.getElementById('kpi-free-holes');
    const elExtFrag = document.getElementById('kpi-ext-frag');
    const elLargest = document.getElementById('analytics-largest-hole');
    if (elAllocProcs) elAllocProcs.textContent = String(cm.allocatedCount);
    if (elFailProcs) elFailProcs.textContent = String(cm.rejectedCount);
    if (elFreeHoles) elFreeHoles.textContent = String(cm.freeHolesCount);
    if (elExtFrag) elExtFrag.textContent = `${cm.externalFragmentationKB} KB`;
    if (elLargest) elLargest.textContent = `${cm.largestFreeHole} KB`;

    splitChart.data.datasets[0].data = [cm.allocatedMemory, cm.freeMemory];
    splitChart.update('none');

    statusChart.data.datasets[0].data = [cm.allocatedCount, cm.pendingCount, cm.rejectedCount];
    statusChart.update('none');

    const timeline = simHistory.getUtilizationTimelineUpToCurrent();
    trendChart.data.labels = timeline.map((t) => `S${t.step}`);
    trendChart.data.datasets[0].data = timeline.map((t) => t.utilization);
    trendChart.update('none');

    historyChart.data.labels = curStep.segments.map((s) =>
      s.type === 'allocated' ? `${s.processName} (Alloc)` : `${s.label} (Free)`
    );
    historyChart.data.datasets[0].data = curStep.segments.map((s) => s.size);
    historyChart.data.datasets[0].backgroundColor = curStep.segments.map((s) =>
      s.type === 'allocated' ? 'rgba(255, 143, 145, 0.74)' : 'rgba(169, 221, 242, 0.56)'
    );
    historyChart.data.datasets[0].borderColor = curStep.segments.map((s) =>
      s.type === 'allocated' ? '#FF8F91' : '#A9DDF2'
    );
    historyChart.update('none');

    const tbody = document.getElementById('analytics-history-tbody');
    const countBadge = document.getElementById('analytics-history-count');
    const slice = simHistory.steps.slice(0, simHistory.getCurrentIndex() + 1);
    if (countBadge) countBadge.textContent = `${slice.length} events`;
    if (tbody) {
      tbody.innerHTML = slice
        .map(
          (s) => `
          <tr>
            <td>#${String(s.stepIndex).padStart(2, '0')}</td>
            <td class="tone-${s.log?.tone || 'info'}">[${s.log?.tag || s.type}]</td>
            <td style="white-space: normal;">${escapeHtml(s.log?.message || '')}</td>
            <td>${s.metrics.utilizationPercent}%</td>
          </tr>
        `
        )
        .join('');
    }
  };

  document.getElementById('analytics-run-all-btn')?.addEventListener('click', () => {
    appStore.seek(appStore.history.getTotalSteps() - 1);
    document.getElementById('analytics-run-all-btn')?.remove();
  });

  document.getElementById('analytics-reset-btn')?.addEventListener('click', () => {
    appStore.resetSimulation();
  });

  const unsubscribe = appStore.subscribe(renderAnalytics);
  renderAnalytics(step, history);

  return () => {
    gsap.killTweensOf(animCounters);
    unsubscribe();
    splitChart.destroy();
    statusChart.destroy();
    trendChart.destroy();
    historyChart.destroy();
    fragScene?.dispose();
  };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
