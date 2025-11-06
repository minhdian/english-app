/**
 * Layout2 Constants
 */

import type { LayoutPart } from "./model";

/**
 * Default sizes for layout parts (in pixels)
 */
export const DEFAULT_SIZES: Record<LayoutPart, number> = {
  activity: 48,
  left: 260,
  right: 320,
  footer: 220,
};

/**
 * Minimum sizes for layout parts (in pixels)
 */
export const MIN_SIZES: Record<LayoutPart, number> = {
  activity: 48,
  left: 200,
  right: 200,
  footer: 100,
};

/**
 * Maximum sizes for layout parts (in pixels)
 */
export const MAX_SIZES: Record<LayoutPart, number> = {
  activity: 48, // Activity bar is fixed width
  left: 600,
  right: 600,
  footer: 400,
};

/**
 * Default visibility state
 */
export const DEFAULT_VISIBILITY: Record<LayoutPart, boolean> = {
  activity: true,
  left: true,
  right: true,
  footer: false,
};

/**
 * Default storage key
 */
export const DEFAULT_STORAGE_KEY = "layout2_state_v1";

/**
 * Snap threshold for activity bar (in pixels)
 */
export const ACTIVITY_SNAP_THRESHOLD = 30;

/**
 * Transition duration (in ms)
 */
export const TRANSITION_DURATION = 150;
