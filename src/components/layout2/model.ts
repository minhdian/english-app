/**
 * Layout2 Model - Type definitions
 * Using hubStore pattern for simpler state management
 */

export type LayoutPart = "activity" | "left" | "right" | "footer";

/**
 * Layout configuration for each part
 */
export type LayoutPartConfig = {
  /** Unique identifier for the layout part */
  id: LayoutPart;
  /** Default size (width for vertical, height for horizontal) */
  defaultSize: number;
  /** Minimum size */
  minSize?: number;
  /** Maximum size */
  maxSize?: number;
  /** Whether the part can be collapsed to 0 */
  collapsible?: boolean;
  /** Whether the part can be resized */
  resizable?: boolean;
  /** Show/hide state */
  visible?: boolean;
  /**
   * Snap to edges mode - When enabled, resize will only snap to minSize or maxSize
   * No intermediate values allowed. Useful for toggle-like behavior (e.g., collapsed/expanded only)
   * Default: false (smooth resize)
   */
  snapToEdges?: boolean;
};

/**
 * Store type for layout hub
 */
export type LayoutStoreType = {
  /** Current sizes for each part */
  sizes: Record<LayoutPart, number>;
  /** Visibility state for each part */
  visibility: Record<LayoutPart, boolean>;
  /** Default sizes for reset functionality */
  defaultSizes: Record<LayoutPart, number>;
  /** Configuration for each part (includes minSize, maxSize, etc.) */
  config: Partial<Record<LayoutPart, LayoutPartConfig>>;
  /** LocalStorage key for persistence */
  storageKey: string;
} | null;

/**
 * Handler methods for layout control
 */
export type LayoutHandlers = {
  /** Initialize layout with default configuration */
  initialize: (
    storageKey: string,
    config: Partial<Record<LayoutPart, LayoutPartConfig>>
  ) => void;
  /** Update size of a layout part */
  setSize: (part: LayoutPart, size: number) => void;
  /** Toggle visibility of a layout part */
  toggle: (part: LayoutPart) => void;
  /** Reset size to default */
  resetSize: (part: LayoutPart) => void;
  /** Reset all sizes to default */
  resetAll: () => void;
  /** Get current size of a part */
  getSize: (part: LayoutPart) => number;
  /** Check if part is visible */
  isVisible: (part: LayoutPart) => boolean;
};

/**
 * Layout snapshot for localStorage persistence
 */
export type LayoutSnapshot = {
  sizes: Record<LayoutPart, number>;
  visibility: Record<LayoutPart, boolean>;
};
