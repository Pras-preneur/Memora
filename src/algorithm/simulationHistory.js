/**
 * Deterministic Simulation History Manager.
 * Enables exact forward/backward stepping, timeline seeking, reset, post-simulation
 * deallocation with adjacent hole coalescing, and retrying rejected processes.
 */

import { runFirstFitFromState, runFirstFitSimulation } from './firstFit.js';
import { computeMetrics, deallocateProcess } from './memoryManager.js';

export class SimulationHistory {
  constructor(holes = [], processes = []) {
    this.holes = holes.map((h) => ({ ...h }));
    this.processes = processes.map((p) => ({ ...p }));
    this.steps = [];
    this.currentIndex = 0;
    this.rebuild(holes, processes);
  }

  rebuild(holes, processes) {
    this.holes = holes.map((h) => ({ ...h }));
    this.processes = processes.map((p) => ({ ...p }));
    const result = runFirstFitSimulation(this.holes, this.processes);
    this.steps = result.steps;
    this.currentIndex = 0;
    return this.getCurrentStep();
  }

  getTotalSteps() {
    return this.steps.length;
  }

  getCurrentIndex() {
    return this.currentIndex;
  }

  getCurrentStep() {
    return this.steps[this.currentIndex] || null;
  }

  getLogsUpToCurrent() {
    const entries = [];
    for (const s of this.steps.slice(0, this.currentIndex + 1)) {
      if (s.log?.message) {
        entries.push({ stepIndex: s.stepIndex, type: s.type, ...s.log });
      }
      if (Array.isArray(s.extraLogs)) {
        for (const extra of s.extraLogs) {
          entries.push({ stepIndex: s.stepIndex, type: s.type, ...extra });
        }
      }
    }
    return entries;
  }

  getUtilizationTimelineUpToCurrent() {
    return this.steps.slice(0, this.currentIndex + 1).map((s) => ({
      step: s.stepIndex,
      label: s.process ? `${s.process.name}` : `S${s.stepIndex}`,
      utilization: s.metrics.utilizationPercent,
      allocated: s.metrics.allocatedMemory,
      free: s.metrics.freeMemory
    }));
  }

  canStepForward() {
    return this.currentIndex < this.steps.length - 1;
  }

  canStepBackward() {
    return this.currentIndex > 0;
  }

  nextStep() {
    if (!this.canStepForward()) return null;
    this.currentIndex += 1;
    return this.getCurrentStep();
  }

  prevStep() {
    if (!this.canStepBackward()) return null;
    this.currentIndex -= 1;
    return this.getCurrentStep();
  }

  seek(index) {
    const clamped = Math.max(0, Math.min(index, this.steps.length - 1));
    this.currentIndex = clamped;
    return this.getCurrentStep();
  }

  reset() {
    return this.rebuild(this.holes, this.processes);
  }

  /**
   * Optional deallocation action on the current state.
   * Releases the process memory, coalesces adjacent free holes, and appends a
   * deterministic DEALLOCATE step so Previous Step can undo it cleanly.
   */
  deallocate(processId) {
    const current = this.getCurrentStep();
    if (!current) return null;

    const { segments, releasedSegment, mergedCount } = deallocateProcess(
      current.segments,
      processId
    );
    if (!releasedSegment) return null;

    const updatedProcesses = current.processesStatus.map((p) =>
      p.id === processId ? { ...p, status: 'deallocated', startAddress: null } : { ...p }
    );

    const mergeNote =
      mergedCount > 0
        ? ` Coalesced ${mergedCount} adjacent free hole${mergedCount > 1 ? 's' : ''}.`
        : '';

    const deallocStep = {
      stepIndex: this.currentIndex + 1,
      type: 'DEALLOCATE',
      process: {
        id: releasedSegment.processId,
        name: releasedSegment.processName,
        size: releasedSegment.size
      },
      hole: null,
      holeIndex: -1,
      allocatedSegment: null,
      remainingSegment: null,
      pseudocodeLine: 1,
      comparisons: current.comparisons || 0,
      log: {
        tag: 'DEALLOCATE',
        tone: 'cyan',
        message: `Released ${releasedSegment.processName} (${releasedSegment.size} KB at ${releasedSegment.hexStart}).${mergeNote}`
      },
      extraLogs: [],
      segments,
      processesStatus: updatedProcesses,
      metrics: computeMetrics(segments, updatedProcesses)
    };

    this.steps = this.steps.slice(0, this.currentIndex + 1);
    this.steps.push(deallocStep);
    this.currentIndex = this.steps.length - 1;
    return this.getCurrentStep();
  }

  /**
   * Retries any processes currently marked 'rejected' against the current memory map
   * (e.g., after deallocating and coalescing adjacent holes).
   * Returns the first step of the retry run so playback can animate through it.
   */
  retryRejected() {
    const current = this.getCurrentStep();
    if (!current) return null;

    const hasRejected = current.processesStatus.some((p) => p.status === 'rejected');
    if (!hasRejected) return null;

    const resetRejected = current.processesStatus.map((p) =>
      p.status === 'rejected' ? { ...p, status: 'pending', allocatedHoleLabel: null, startAddress: null } : { ...p }
    );

    const nextRun = runFirstFitFromState(current.segments, resetRejected, {
      startStepIndex: this.currentIndex + 1,
      initialComparisons: current.comparisons || 0
    });

    this.steps = this.steps.slice(0, this.currentIndex + 1).concat(nextRun.steps);
    if (this.canStepForward()) {
      this.currentIndex += 1;
    }
    return this.getCurrentStep();
  }
}
