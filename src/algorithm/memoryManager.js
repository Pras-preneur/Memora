/**
 * Variable-sized partition memory model for MEMORA.
 * Maintains an ordered list of contiguous segments (free holes & allocated regions)
 * with exact KB & hexadecimal byte address boundaries and deterministic coalescing.
 */

/**
 * Converts a KB offset into a formatted hexadecimal byte address (1 KB = 1024 B).
 * @param {number} addressKB
 * @returns {string}
 */
export function toHexAddress(addressKB) {
  const bytes = Math.max(0, Math.floor(Number(addressKB) * 1024));
  return `0x${bytes.toString(16).toUpperCase().padStart(6, '0')}`;
}

/**
 * Formats a KB address as a crisp KB + hex offset string.
 * @param {number} addressKB
 * @returns {string}
 */
export function formatAddress(addressKB) {
  return `${addressKB} KB (${toHexAddress(addressKB)})`;
}

/**
 * Creates the initial ordered memory segment list from configured holes.
 * @param {Array<{id?: string, label: string, size: number}>} holes
 * @returns {Array<object>}
 */
export function createInitialSegments(holes) {
  let cursor = 0;
  return holes.map((hole, idx) => {
    const size = Math.floor(Number(hole.size));
    const label = hole.label || `H${idx + 1}`;
    const startAddress = cursor;
    const endAddress = cursor + size;
    cursor = endAddress;
    return {
      id: `seg-${hole.id || label}-${idx}`,
      type: 'hole',
      label,
      originHoleLabel: label,
      startAddress,
      endAddress,
      hexStart: toHexAddress(startAddress),
      hexEnd: toHexAddress(endAddress),
      size,
      bytes: size * 1024,
      processId: null,
      processName: null
    };
  });
}

/**
 * Recomputes contiguous startAddress, endAddress, and hex bounds across all segments.
 * @param {Array<object>} segments
 * @returns {Array<object>}
 */
export function recalculateAddresses(segments) {
  let cursor = 0;
  return segments.map((seg) => {
    const startAddress = cursor;
    const endAddress = cursor + seg.size;
    cursor = endAddress;
    return {
      ...seg,
      startAddress,
      endAddress,
      hexStart: toHexAddress(startAddress),
      hexEnd: toHexAddress(endAddress),
      bytes: seg.size * 1024
    };
  });
}

/**
 * Deep-clones a segment array.
 * @param {Array<object>} segments
 * @returns {Array<object>}
 */
export function cloneSegments(segments) {
  return segments.map((seg) => ({ ...seg }));
}

/**
 * Computes memory utilization & fragmentation metrics from current segments and process states.
 * Variable-sized partitioning splits holes cleanly, so internal fragmentation is always 0 KB.
 * External fragmentation reflects non-contiguous free memory split across multiple holes.
 *
 * @param {Array<object>} segments
 * @param {Array<object>} processesStatus
 * @returns {object}
 */
export function computeMetrics(segments, processesStatus = []) {
  let totalMemory = 0;
  let allocatedMemory = 0;
  let freeMemory = 0;
  let freeHolesCount = 0;
  let largestFreeHole = 0;

  for (const seg of segments) {
    totalMemory += seg.size;
    if (seg.type === 'allocated') {
      allocatedMemory += seg.size;
    } else {
      freeMemory += seg.size;
      freeHolesCount += 1;
      if (seg.size > largestFreeHole) {
        largestFreeHole = seg.size;
      }
    }
  }

  const utilizationPercent =
    totalMemory > 0 ? Number(((allocatedMemory / totalMemory) * 100).toFixed(2)) : 0;

  const allocatedCount = processesStatus.filter((p) => p.status === 'allocated').length;
  const rejectedCount = processesStatus.filter((p) => p.status === 'rejected').length;
  const pendingCount = processesStatus.filter(
    (p) => p.status === 'pending' || p.status === 'searching'
  ).length;

  const externalFragmentationKB =
    freeMemory > 0 && freeHolesCount > 1 ? freeMemory - largestFreeHole : 0;

  const externalFragmentationRatio =
    freeMemory > 0 && freeHolesCount > 1
      ? Number(((externalFragmentationKB / freeMemory) * 100).toFixed(2))
      : 0;

  return {
    totalMemory,
    allocatedMemory,
    freeMemory,
    utilizationPercent,
    allocatedCount,
    rejectedCount,
    pendingCount,
    freeHolesCount,
    largestFreeHole,
    internalFragmentationKB: 0,
    externalFragmentationKB,
    externalFragmentationRatio
  };
}

/**
 * Allocates a process into a free hole segment at `holeIndex`, splitting any remaining free memory
 * into a new free hole immediately following the allocated region.
 *
 * @param {Array<object>} segments
 * @param {number} holeIndex
 * @param {{ id: string, name: string, size: number }} process
 * @returns {{ segments: Array<object>, allocatedSegment: object, remainingSegment: object|null }}
 */
export function allocateIntoHole(segments, holeIndex, process) {
  const nextSegments = cloneSegments(segments);
  const targetHole = nextSegments[holeIndex];
  if (!targetHole || targetHole.type !== 'hole' || targetHole.size < process.size) {
    throw new Error(`Invalid allocation into segment index ${holeIndex}`);
  }

  const remainingSize = targetHole.size - process.size;
  const allocatedSegment = {
    id: `alloc-${process.id}`,
    type: 'allocated',
    label: process.name,
    originHoleLabel: targetHole.originHoleLabel || targetHole.label,
    startAddress: targetHole.startAddress,
    endAddress: targetHole.startAddress + process.size,
    hexStart: toHexAddress(targetHole.startAddress),
    hexEnd: toHexAddress(targetHole.startAddress + process.size),
    size: process.size,
    bytes: process.size * 1024,
    processId: process.id,
    processName: process.name
  };

  let remainingSegment = null;
  if (remainingSize > 0) {
    const remStart = allocatedSegment.endAddress;
    const remEnd = remStart + remainingSize;
    remainingSegment = {
      id: `hole-${targetHole.originHoleLabel || targetHole.label}-rem-${process.id}`,
      type: 'hole',
      label: targetHole.label,
      originHoleLabel: targetHole.originHoleLabel || targetHole.label,
      startAddress: remStart,
      endAddress: remEnd,
      hexStart: toHexAddress(remStart),
      hexEnd: toHexAddress(remEnd),
      size: remainingSize,
      bytes: remainingSize * 1024,
      processId: null,
      processName: null
    };
    nextSegments.splice(holeIndex, 1, allocatedSegment, remainingSegment);
  } else {
    nextSegments.splice(holeIndex, 1, allocatedSegment);
  }

  return {
    segments: recalculateAddresses(nextSegments),
    allocatedSegment,
    remainingSegment
  };
}

/**
 * Deallocates an allocated process segment and coalesces any adjacent free holes.
 * Pure & deterministic (no timestamps in segment IDs).
 *
 * @param {Array<object>} segments
 * @param {string} processId
 * @returns {{ segments: Array<object>, releasedSegment: object|null, mergedCount: number }}
 */
export function deallocateProcess(segments, processId) {
  const nextSegments = cloneSegments(segments);
  const targetIdx = nextSegments.findIndex(
    (seg) => seg.type === 'allocated' && seg.processId === processId
  );

  if (targetIdx === -1) {
    return { segments: nextSegments, releasedSegment: null, mergedCount: 0 };
  }

  const target = nextSegments[targetIdx];
  const releasedHole = {
    id: `hole-rel-${target.processId}-${target.startAddress}`,
    type: 'hole',
    label: target.originHoleLabel || `F${targetIdx + 1}`,
    originHoleLabel: target.originHoleLabel || `F${targetIdx + 1}`,
    startAddress: target.startAddress,
    endAddress: target.endAddress,
    hexStart: toHexAddress(target.startAddress),
    hexEnd: toHexAddress(target.endAddress),
    size: target.size,
    bytes: target.size * 1024,
    processId: null,
    processName: null
  };

  nextSegments.splice(targetIdx, 1, releasedHole);

  // Coalesce adjacent free holes across the memory map
  const coalesced = [];
  let mergedCount = 0;

  for (const seg of nextSegments) {
    const prev = coalesced[coalesced.length - 1];
    if (prev && prev.type === 'hole' && seg.type === 'hole') {
      prev.size += seg.size;
      prev.endAddress = prev.startAddress + prev.size;
      prev.hexEnd = toHexAddress(prev.endAddress);
      prev.bytes = prev.size * 1024;
      prev.label = prev.originHoleLabel || prev.label;
      mergedCount += 1;
    } else {
      coalesced.push({ ...seg });
    }
  }

  return {
    segments: recalculateAddresses(coalesced),
    releasedSegment: target,
    mergedCount
  };
}
