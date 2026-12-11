/**
 * Live Algorithm Execution Console & Ordered Memory Map summary.
 */

export function renderExecutionConsole(history, currentStep) {
  const logContainer = document.getElementById('execution-console-log');
  const statusBadge = document.getElementById('console-status-badge');
  const chipsContainer = document.getElementById('console-segment-chips');
  const totalKbEl = document.getElementById('console-total-kb');

  if (!logContainer || !currentStep) return;

  const logs = history.getLogsUpToCurrent();
  logContainer.innerHTML = logs
    .map((entry, idx) => {
      const isLatest = idx === logs.length - 1;
      return `
        <div class="console-line ${isLatest ? 'is-latest' : ''}">
          <span class="console-tag tone-${entry.tone}">[${entry.tag}]</span>
          <span class="console-msg">${escapeHtml(entry.message)}</span>
        </div>
      `;
    })
    .join('');

  logContainer.scrollTop = logContainer.scrollHeight;

  if (statusBadge) {
    if (currentStep.type === 'COMPLETE') {
      statusBadge.className = 'badge badge-green';
      statusBadge.textContent = 'Completed';
    } else if (currentStep.type === 'INIT') {
      statusBadge.className = 'badge badge-neutral';
      statusBadge.textContent = 'Ready';
    } else if (currentStep.type === 'PROCESS_FAILED' || currentStep.type === 'HOLE_REJECT') {
      statusBadge.className = 'badge badge-amber';
      statusBadge.textContent = 'Scanning';
    } else {
      statusBadge.className = 'badge badge-cyan';
      statusBadge.textContent = currentStep.type.replace('_', ' ');
    }
  }

  if (totalKbEl) {
    totalKbEl.textContent = `${currentStep.metrics.totalMemory} KB`;
  }

  if (chipsContainer) {
    chipsContainer.innerHTML = currentStep.segments
      .map((seg) => {
        const isAlloc = seg.type === 'allocated';
        const title = isAlloc ? seg.processName : seg.label;
        return `<span class="segment-chip ${isAlloc ? 'is-allocated' : 'is-hole'}" title="${seg.startAddress}–${seg.endAddress} KB">
          ${escapeHtml(title)}: ${seg.size} KB
        </span>`;
      })
      .join('');
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
