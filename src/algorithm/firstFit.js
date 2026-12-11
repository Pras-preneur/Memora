/**
 * First Fit Memory Allocation Algorithm Engine.
 * Produces a deterministic, step-by-step execution trace with complete state snapshots
 * so the 3D scene, execution console, pseudocode highlighter, and analytics charts
 * remain 100% synchronized with real algorithm state.
 */

import {
  allocateIntoHole,
  cloneSegments,
  computeMetrics,
  createInitialSegments
} from './memoryManager.js';

export const FIRST_FIT_PSEUDOCODE = [
  'FIRST_FIT(memory_holes, processes)',
  '  FOR each process P',
  '    allocated = false',
  '    FOR each hole H from beginning',
  '      IF H.size >= P.size',
  '        Allocate P inside H',
  '        H.size = H.size - P.size',
  '        IF H.size == 0',
  '          Remove H from free holes',
  '        END IF',
  '        allocated = true',
  '        BREAK',
  '      END IF',
  '    END FOR',
  '    IF allocated == false',
  '      Mark P as Not Allocated',
  '    END IF',
  '  END FOR',
  'END'
];

function cloneProcesses(processes) {
  return processes.map((p) => ({ ...p }));
}

function createStep({
  stepIndex,
  type,
  process = null,
  hole = null,
  holeIndex = -1,
  allocatedSegment = null,
  remainingSegment = null,
  pseudocodeLine = 1,
  log = null,
  extraLogs = [],
  comparisons = 0,
  segments,
  processesStatus
}) {
  const clonedSegments = cloneSegments(segments);
  const clonedProcesses = cloneProcesses(processesStatus);
  return {
    stepIndex,
    type,
    process: process ? { ...process } : null,
    hole: hole ? { ...hole } : null,
    holeIndex,
    allocatedSegment: allocatedSegment ? { ...allocatedSegment } : null,
    remainingSegment: remainingSegment ? { ...remainingSegment } : null,
    pseudocodeLine,
    log,
    extraLogs,
    comparisons,
    segments: clonedSegments,
    processesStatus: clonedProcesses,
    metrics: computeMetrics(clonedSegments, clonedProcesses)
  };
}

/**
 * Executes First Fit starting from a provided `segments` list and `processesStatus` array,
 * supporting both fresh runs and retrying rejected processes after coalescing/deallocation.
 */
export function runFirstFitFromState(initialSegments, initialProcesses, { startStepIndex = 0, initialComparisons = 0 } = {}) {
  let segments = cloneSegments(initialSegments);
  const processesStatus = cloneProcesses(initialProcesses);

  const steps = [];
  let stepIndex = startStepIndex;
  let comparisons = initialComparisons;

  if (startStepIndex === 0) {
    steps.push(
      createStep({
        stepIndex: stepIndex++,
        type: 'INIT',
        pseudocodeLine: 1,
        comparisons,
        log: {
          tag: 'INIT',
          tone: 'info',
          message: `Initialized ${segments.length} memory hole${segments.length === 1 ? '' : 's'} (${segments.reduce((acc, s) => acc + s.size, 0)} KB total) and ${processesStatus.length} process${processesStatus.length === 1 ? '' : 'es'}.`
        },
        segments,
        processesStatus
      })
    );
  }

  for (let pIdx = 0; pIdx < processesStatus.length; pIdx++) {
    const proc = processesStatus[pIdx];
    if (proc.status !== 'pending' && proc.status !== 'searching') {
      continue;
    }

    proc.status = 'searching';

    steps.push(
      createStep({
        stepIndex: stepIndex++,
        type: 'PROCESS_ENTER',
        process: proc,
        pseudocodeLine: 2,
        comparisons,
        log: {
          tag: 'SEARCH',
          tone: 'cyan',
          message: `Process ${proc.name} requests ${proc.size} KB.`
        },
        segments,
        processesStatus
      })
    );

    let allocated = false;

    // Collect current free holes in strict memory-address order
    const freeHoleIndices = [];
    for (let sIdx = 0; sIdx < segments.length; sIdx++) {
      if (segments[sIdx].type === 'hole') {
        freeHoleIndices.push(sIdx);
      }
    }

    for (let fIdx = 0; fIdx < freeHoleIndices.length; fIdx++) {
      const segIdx = freeHoleIndices[fIdx];
      const hole = segments[segIdx];
      comparisons += 1;

      steps.push(
        createStep({
          stepIndex: stepIndex++,
          type: 'CHECK_HOLE',
          process: proc,
          hole,
          holeIndex: segIdx,
          pseudocodeLine: 5,
          comparisons,
          log: {
            tag: 'CHECK',
            tone: 'amber',
            message: `Inspecting ${hole.label}: ${hole.size} KB (at ${hole.hexStart} / ${hole.startAddress} KB).`
          },
          segments,
          processesStatus
        })
      );

      if (hole.size >= proc.size) {
        steps.push(
          createStep({
            stepIndex: stepIndex++,
            type: 'HOLE_MATCH',
            process: proc,
            hole,
            holeIndex: segIdx,
            pseudocodeLine: 6,
            comparisons,
            log: {
              tag: 'MATCH',
              tone: 'green',
              message: `Suitable memory hole found (${hole.label}: ${hole.size} KB >= ${proc.size} KB).`
            },
            segments,
            processesStatus
          })
        );

        const allocResult = allocateIntoHole(segments, segIdx, proc);
        segments = allocResult.segments;
        proc.status = 'allocated';
        proc.allocatedHoleLabel = hole.label;
        proc.startAddress = allocResult.allocatedSegment.startAddress;
        allocated = true;

        const remainingSize = allocResult.remainingSegment
          ? allocResult.remainingSegment.size
          : 0;

        const updateMsg =
          remainingSize > 0
            ? `Remaining memory in ${hole.label}: ${remainingSize} KB (at ${allocResult.remainingSegment.hexStart}).`
            : `${hole.label} completely consumed (0 KB remaining; removed from free holes).`;

        steps.push(
          createStep({
            stepIndex: stepIndex++,
            type: 'ALLOCATE_SPLIT',
            process: proc,
            hole,
            holeIndex: segIdx,
            allocatedSegment: allocResult.allocatedSegment,
            remainingSegment: allocResult.remainingSegment,
            pseudocodeLine: remainingSize === 0 ? 9 : 7,
            comparisons,
            log: {
              tag: 'ALLOCATE',
              tone: 'green',
              message: `${proc.name} allocated ${proc.size} KB in ${hole.label}.`
            },
            extraLogs: [
              {
                tag: 'UPDATE',
                tone: 'cyan',
                message: updateMsg
              }
            ],
            segments,
            processesStatus
          })
        );

        break;
      } else {
        steps.push(
          createStep({
            stepIndex: stepIndex++,
            type: 'HOLE_REJECT',
            process: proc,
            hole,
            holeIndex: segIdx,
            pseudocodeLine: 4,
            comparisons,
            log: {
              tag: 'REJECT',
              tone: 'red',
              message: `${hole.label} (${hole.size} KB) is insufficient for ${proc.name} (${proc.size} KB).`
            },
            segments,
            processesStatus
          })
        );
      }
    }

    if (!allocated) {
      proc.status = 'rejected';
      steps.push(
        createStep({
          stepIndex: stepIndex++,
          type: 'PROCESS_FAILED',
          process: proc,
          pseudocodeLine: 16,
          comparisons,
          log: {
            tag: 'FAILED',
            tone: 'red',
            message: `No suitable hole available for ${proc.name} (${proc.size} KB). Marked Not Allocated.`
          },
          segments,
          processesStatus
        })
      );
    }
  }

  const finalMetrics = computeMetrics(segments, processesStatus);
  steps.push(
    createStep({
      stepIndex: stepIndex++,
      type: 'COMPLETE',
      pseudocodeLine: 19,
      comparisons,
      log: {
        tag: 'COMPLETE',
        tone: 'info',
        message: `Simulation finished in ${comparisons} hole check${comparisons === 1 ? '' : 's'}: ${finalMetrics.allocatedCount} allocated (${finalMetrics.allocatedMemory} KB), ${finalMetrics.rejectedCount} rejected, utilization ${finalMetrics.utilizationPercent}%.`
      },
      segments,
      processesStatus
    })
  );

  return {
    steps,
    finalSegments: cloneSegments(segments),
    finalProcesses: cloneProcesses(processesStatus),
    finalMetrics,
    comparisons
  };
}

/**
 * Runs a fresh First Fit simulation from configured holes and processes.
 */
export function runFirstFitSimulation(holes, processes) {
  const segments = createInitialSegments(holes);
  const processesStatus = processes.map((p, idx) => ({
    id: p.id || `P${idx + 1}`,
    name: p.name || `P${idx + 1}`,
    size: Math.floor(Number(p.size)),
    status: 'pending',
    allocatedHoleLabel: null,
    startAddress: null
  }));

  return runFirstFitFromState(segments, processesStatus, {
    startStepIndex: 0,
    initialComparisons: 0
  });
}
