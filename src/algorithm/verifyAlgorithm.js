/**
 * Automated verification script for MEMORA First Fit algorithm & edge cases.
 * Run via: node src/algorithm/verifyAlgorithm.js
 */

import assert from 'node:assert/strict';
import { runFirstFitSimulation } from './firstFit.js';
import { deallocateProcess, toHexAddress } from './memoryManager.js';
import { SimulationHistory } from './simulationHistory.js';
import { validateHoleLabel, validateProcessName } from '../utils/validation.js';

function testDefaultScenario() {
  const holes = [
    { id: 'H1', label: 'H1', size: 100 },
    { id: 'H2', label: 'H2', size: 500 },
    { id: 'H3', label: 'H3', size: 200 },
    { id: 'H4', label: 'H4', size: 300 }
  ];
  const processes = [
    { id: 'P1', name: 'P1', size: 212 },
    { id: 'P2', name: 'P2', size: 100 },
    { id: 'P3', name: 'P3', size: 417 },
    { id: 'P4', name: 'P4', size: 112 }
  ];

  const result = runFirstFitSimulation(holes, processes);
  const { finalSegments, finalProcesses, finalMetrics, comparisons } = result;

  // Comparisons: P1 checks H1,H2 (2); P2 checks H1 (1); P3 checks H2rem,H3,H4 (3); P4 checks H2rem (1) => 7
  assert.equal(comparisons, 7);
  assert.equal(finalMetrics.totalMemory, 1100);
  assert.equal(finalMetrics.allocatedMemory, 424);
  assert.equal(finalMetrics.freeMemory, 676);
  assert.equal(finalMetrics.allocatedCount, 3);
  assert.equal(finalMetrics.rejectedCount, 1);
  assert.equal(finalMetrics.freeHolesCount, 3);
  assert.equal(finalMetrics.utilizationPercent, 38.55);
  assert.equal(finalMetrics.internalFragmentationKB, 0);
  assert.equal(finalMetrics.externalFragmentationKB, 376); // 676 - largestFreeHole(300)

  assert.equal(finalProcesses[0].status, 'allocated');
  assert.equal(finalProcesses[0].allocatedHoleLabel, 'H2');
  assert.equal(finalProcesses[1].status, 'allocated');
  assert.equal(finalProcesses[1].allocatedHoleLabel, 'H1');
  assert.equal(finalProcesses[2].status, 'rejected');
  assert.equal(finalProcesses[3].status, 'allocated');
  assert.equal(finalProcesses[3].allocatedHoleLabel, 'H2');

  // Verify exact linear address order & hex offsets
  assert.deepEqual(
    finalSegments.map((s) => ({
      type: s.type,
      label: s.label,
      size: s.size,
      start: s.startAddress,
      hexStart: s.hexStart
    })),
    [
      { type: 'allocated', label: 'P2', size: 100, start: 0, hexStart: toHexAddress(0) },
      { type: 'allocated', label: 'P1', size: 212, start: 100, hexStart: toHexAddress(100) },
      { type: 'allocated', label: 'P4', size: 112, start: 312, hexStart: toHexAddress(312) },
      { type: 'hole', label: 'H2', size: 176, start: 424, hexStart: toHexAddress(424) },
      { type: 'hole', label: 'H3', size: 200, start: 600, hexStart: toHexAddress(600) },
      { type: 'hole', label: 'H4', size: 300, start: 800, hexStart: toHexAddress(800) }
    ]
  );

  // Verify deterministic step history navigation + [UPDATE] logs
  const history = new SimulationHistory(holes, processes);
  assert.equal(history.getCurrentIndex(), 0);
  while (history.canStepForward()) history.nextStep();
  assert.deepEqual(history.getCurrentStep().metrics, finalMetrics);
  const logs = history.getLogsUpToCurrent();
  assert.ok(logs.some((l) => l.tag === 'UPDATE'));
  history.prevStep();
  assert.equal(history.getCurrentIndex(), history.getTotalSteps() - 2);

  // Verify deallocate P1 + P4 coalesces adjacent free holes (212 + 112 + 176 + 200 + 300 = 1000 KB), then retryRejected allocates P3 (417 KB)
  history.seek(history.getTotalSteps() - 1);
  history.deallocate('P1');
  history.deallocate('P4');
  const afterDealloc = history.getCurrentStep();
  assert.equal(afterDealloc.segments[1].size, 1000);
  history.retryRejected();
  while (history.canStepForward()) history.nextStep();
  const afterRetry = history.getCurrentStep();
  assert.equal(afterRetry.processesStatus.find((p) => p.id === 'P3').status, 'allocated');
  assert.equal(afterRetry.metrics.rejectedCount, 0);

  history.reset();
  assert.equal(history.getCurrentIndex(), 0);
}

function testExactMatchAndZeroRemaining() {
  const holes = [{ id: 'H1', label: 'H1', size: 256 }];
  const processes = [{ id: 'P1', name: 'P1', size: 256 }];
  const { finalSegments, finalMetrics } = runFirstFitSimulation(holes, processes);

  assert.equal(finalSegments.length, 1);
  assert.equal(finalSegments[0].type, 'allocated');
  assert.equal(finalMetrics.freeMemory, 0);
  assert.equal(finalMetrics.freeHolesCount, 0);
  assert.equal(finalMetrics.utilizationPercent, 100);
}

function testProcessLargerThanEveryHole() {
  const holes = [
    { id: 'H1', label: 'H1', size: 100 },
    { id: 'H2', label: 'H2', size: 200 }
  ];
  const processes = [{ id: 'P1', name: 'P1', size: 250 }];
  const { finalProcesses, finalMetrics } = runFirstFitSimulation(holes, processes);

  assert.equal(finalProcesses[0].status, 'rejected');
  assert.equal(finalMetrics.allocatedMemory, 0);
  assert.equal(finalMetrics.freeMemory, 300);
}

function testMultipleAllocationsInOneHole() {
  const holes = [{ id: 'H1', label: 'H1', size: 1000 }];
  const processes = [
    { id: 'P1', name: 'P1', size: 200 },
    { id: 'P2', name: 'P2', size: 300 },
    { id: 'P3', name: 'P3', size: 500 }
  ];
  const { finalSegments, finalMetrics } = runFirstFitSimulation(holes, processes);

  assert.equal(finalSegments.length, 3);
  assert.equal(finalMetrics.allocatedCount, 3);
  assert.equal(finalMetrics.freeMemory, 0);
}

function testEmptyInputs() {
  const emptyHoles = runFirstFitSimulation([], [{ id: 'P1', name: 'P1', size: 50 }]);
  assert.equal(emptyHoles.finalMetrics.totalMemory, 0);
  assert.equal(emptyHoles.finalMetrics.rejectedCount, 1);

  const emptyProcs = runFirstFitSimulation([{ id: 'H1', label: 'H1', size: 100 }], []);
  assert.equal(emptyProcs.finalMetrics.totalMemory, 100);
  assert.equal(emptyProcs.finalMetrics.allocatedCount, 0);
  assert.equal(emptyProcs.finalMetrics.utilizationPercent, 0);
}

function testAllRejectedAndAllAllocated() {
  const holes = [
    { id: 'H1', label: 'H1', size: 50 },
    { id: 'H2', label: 'H2', size: 60 }
  ];
  const allRejected = runFirstFitSimulation(holes, [
    { id: 'P1', name: 'P1', size: 100 },
    { id: 'P2', name: 'P2', size: 70 }
  ]);
  assert.equal(allRejected.finalMetrics.rejectedCount, 2);
  assert.equal(allRejected.finalMetrics.allocatedCount, 0);

  const allAllocated = runFirstFitSimulation(holes, [
    { id: 'P1', name: 'P1', size: 40 },
    { id: 'P2', name: 'P2', size: 50 }
  ]);
  assert.equal(allAllocated.finalMetrics.allocatedCount, 2);
  assert.equal(allAllocated.finalMetrics.rejectedCount, 0);
}

function testDeallocationAndCoalescing() {
  const holes = [{ id: 'H1', label: 'H1', size: 500 }];
  const processes = [
    { id: 'P1', name: 'P1', size: 100 },
    { id: 'P2', name: 'P2', size: 150 }
  ];
  const { finalSegments } = runFirstFitSimulation(holes, processes);
  const res1 = deallocateProcess(finalSegments, 'P2');
  assert.equal(res1.mergedCount, 1);
  assert.equal(res1.segments.length, 2);
  assert.equal(res1.segments[1].size, 400);

  const res2 = deallocateProcess(res1.segments, 'P1');
  assert.equal(res2.mergedCount, 1);
  assert.equal(res2.segments.length, 1);
  assert.equal(res2.segments[0].size, 500);
}

function testDuplicateValidation() {
  assert.equal(validateHoleLabel('h1', ['H1', 'H2']).valid, false);
  assert.equal(validateHoleLabel('H5', ['H1', 'H2']).valid, true);
  assert.equal(validateProcessName('p1', ['P1']).valid, false);
  assert.equal(validateProcessName('P5', ['P1']).valid, true);
}

testDefaultScenario();
testExactMatchAndZeroRemaining();
testProcessLargerThanEveryHole();
testMultipleAllocationsInOneHole();
testEmptyInputs();
testAllRejectedAndAllAllocated();
testDeallocationAndCoalescing();
testDuplicateValidation();

console.log('ALL FIRST FIT ALGORITHM & EDGE CASE TESTS PASSED.');
