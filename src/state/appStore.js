/**
 * Shared Application State Store (Single Source of Truth across all 7 pages).
 * Persists custom configuration, active simulation step index, and post-simulation
 * deallocation/retry actions in LocalStorage so Analytics and Algorithm Explorer
 * stay synchronized across page navigation and browser refreshes.
 */

import { SimulationHistory } from '../algorithm/simulationHistory.js';
import {
  cloneDefaults,
  loadConfig,
  loadSettings,
  saveConfig,
  saveSettings
} from '../utils/storage.js';

const STEP_STORAGE_KEY = 'memora.simulator.session.v1';

class MemoraStore {
  constructor() {
    const config = loadConfig();
    const settings = loadSettings();
    this.holes = config.holes;
    this.processes = config.processes;
    this.speed = settings.speed;
    this.history = new SimulationHistory(this.holes, this.processes);
    this.listeners = new Set();

    this.restoreSessionState();
  }

  restoreSessionState() {
    try {
      const raw = window.localStorage.getItem(STEP_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed?.actions)) {
        for (const action of parsed.actions) {
          if (action.type === 'deallocate' && action.processId) {
            this.history.deallocate(action.processId);
          } else if (action.type === 'retryRejected') {
            this.history.retryRejected();
          }
        }
      }

      if (typeof parsed?.stepIndex === 'number') {
        this.history.seek(parsed.stepIndex);
      }
    } catch {
      // Ignore corrupt session storage
    }
  }

  persistSessionState(actions = null) {
    try {
      const existing = JSON.parse(window.localStorage.getItem(STEP_STORAGE_KEY) || '{}');
      const next = {
        stepIndex: this.history.getCurrentIndex(),
        actions: actions !== null ? actions : existing.actions || []
      };
      window.localStorage.setItem(STEP_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }

  appendSessionAction(action) {
    try {
      const existing = JSON.parse(window.localStorage.getItem(STEP_STORAGE_KEY) || '{}');
      const actions = Array.isArray(existing.actions) ? existing.actions : [];
      actions.push(action);
      this.persistSessionState(actions);
    } catch {
      // Ignore
    }
  }

  clearSessionActions() {
    this.persistSessionState([]);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    const step = this.getCurrentStep();
    for (const fn of this.listeners) {
      fn(step, this.history);
    }
  }

  getCurrentStep() {
    return this.history.getCurrentStep();
  }

  setSpeed(speed) {
    this.speed = speed;
    saveSettings({ speed });
  }

  rebuild(holes, processes) {
    this.holes = holes.map((h) => ({ ...h }));
    this.processes = processes.map((p) => ({ ...p }));
    saveConfig(this.holes, this.processes);
    const step = this.history.rebuild(this.holes, this.processes);
    this.clearSessionActions();
    this.notify();
    return step;
  }

  restoreDefaults() {
    const defs = cloneDefaults();
    return this.rebuild(defs.holes, defs.processes);
  }

  nextStep() {
    const step = this.history.nextStep();
    if (step) {
      this.persistSessionState();
      this.notify();
    }
    return step;
  }

  prevStep() {
    const step = this.history.prevStep();
    if (step) {
      this.persistSessionState();
      this.notify();
    }
    return step;
  }

  seek(index) {
    const step = this.history.seek(index);
    if (step) {
      this.persistSessionState();
      this.notify();
    }
    return step;
  }

  resetSimulation() {
    const step = this.history.reset();
    this.clearSessionActions();
    this.notify();
    return step;
  }

  deallocate(processId) {
    const step = this.history.deallocate(processId);
    if (step) {
      this.appendSessionAction({ type: 'deallocate', processId });
      this.notify();
    }
    return step;
  }

  retryRejected() {
    const step = this.history.retryRejected();
    if (step) {
      this.appendSessionAction({ type: 'retryRejected' });
      this.notify();
    }
    return step;
  }
}

export const appStore = new MemoraStore();
