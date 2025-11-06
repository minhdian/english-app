/**
 * Constants for ZpResizablePro component
 */

/**
 * Timing constants for animation and initialization
 */
export const RESIZE_TIMING = {
  /** Delay before fading out the hydration loader (ms) */
  HYDRATION_FADE_DELAY: 500,

  /** Delay before calling onReady callback (ms) */
  READY_CALLBACK_DELAY: 80,

  /** Debounce delay for initialization (ms) */
  INIT_DEBOUNCE: 0,

  /** Delay before restoring saved panel sizes (ms) */
  RESTORE_SIZE_DELAY: 0,
} as const;

/**
 * Validation thresholds
 */
export const VALIDATION = {
  /** Maximum allowed difference from 100% for total panel sizes */
  TOTAL_SIZE_TOLERANCE: 0.01,
} as const;
