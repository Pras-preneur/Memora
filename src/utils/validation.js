/**
 * Input validation utilities for MEMORA memory holes and process configurations.
 */

export const MAX_MEMORY_KB = 100000;
export const MAX_SEGMENTS = 24;
export const MAX_PROCESSES = 24;

/**
 * Validates a positive integer size in KB.
 * @param {string|number} rawValue
 * @param {string} fieldLabel
 * @returns {{ valid: boolean, value: number|null, error: string|null }}
 */
export function validateSizeKB(rawValue, fieldLabel = 'Size') {
  if (rawValue === null || rawValue === undefined) {
    return { valid: false, value: null, error: `${fieldLabel} cannot be empty.` };
  }

  const trimmed = String(rawValue).trim();
  if (trimmed.length === 0) {
    return { valid: false, value: null, error: `${fieldLabel} cannot be empty.` };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      value: null,
      error: `${fieldLabel} must be a positive whole number in KB.`
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return {
      valid: false,
      value: null,
      error: `${fieldLabel} must be greater than 0 KB.`
    };
  }

  if (parsed > MAX_MEMORY_KB) {
    return {
      valid: false,
      value: null,
      error: `${fieldLabel} cannot exceed ${MAX_MEMORY_KB.toLocaleString()} KB.`
    };
  }

  return { valid: true, value: parsed, error: null };
}

/**
 * Validates a process name and optionally checks uniqueness.
 * @param {string} rawName
 * @param {Array<string>} existingNames
 * @returns {{ valid: boolean, value: string, error: string|null }}
 */
export function validateProcessName(rawName, existingNames = []) {
  const trimmed = String(rawName ?? '').trim();
  if (!trimmed) {
    return { valid: false, value: '', error: 'Process name cannot be empty.' };
  }
  if (trimmed.length > 12) {
    return { valid: false, value: trimmed, error: 'Process name must be 12 characters or fewer.' };
  }
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: 'Use only letters, numbers, hyphens, or underscores.'
    };
  }
  if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
    return {
      valid: false,
      value: trimmed,
      error: `Process "${trimmed}" already exists in queue.`
    };
  }
  return { valid: true, value: trimmed, error: null };
}

/**
 * Validates a hole label and optionally checks uniqueness.
 * @param {string} rawLabel
 * @param {Array<string>} existingLabels
 * @returns {{ valid: boolean, value: string, error: string|null }}
 */
export function validateHoleLabel(rawLabel, existingLabels = []) {
  const trimmed = String(rawLabel ?? '').trim();
  if (!trimmed) {
    return { valid: false, value: '', error: 'Hole label cannot be empty.' };
  }
  if (trimmed.length > 10) {
    return { valid: false, value: trimmed, error: 'Hole label must be 10 characters or fewer.' };
  }
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: 'Use only letters, numbers, hyphens, or underscores.'
    };
  }
  if (existingLabels.some((l) => l.toLowerCase() === trimmed.toLowerCase())) {
    return {
      valid: false,
      value: trimmed,
      error: `Hole "${trimmed}" already exists.`
    };
  }
  return { valid: true, value: trimmed, error: null };
}
