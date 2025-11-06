/**
 * Layout2 - Exports
 * Main entry point for ResizableLayout2
 */

// Main component
export { ResizableLayout2 } from "./ResizableLayout2";
export type { ResizableLayout2Props } from "./ResizableLayout2";

// Hub creator
export { createLayoutHub } from "./hubs/layoutHub";

// Parts (if needed for custom usage)
export { ActivityBar } from "./parts/ActivityBar";
export { Footer } from "./parts/Footer";
export { Header } from "./parts/Header";
export { LeftSidebar } from "./parts/LeftSidebar";
export { ResizeHandle } from "./parts/ResizeHandle";
export { RightSidebar } from "./parts/RightSidebar";
export { StatusBar } from "./parts/StatusBar";

export type { ActivityBarProps } from "./parts/ActivityBar";
export type { FooterProps } from "./parts/Footer";
export type { HeaderProps } from "./parts/Header";
export type { LeftSidebarProps } from "./parts/LeftSidebar";
export type { ResizeHandleProps } from "./parts/ResizeHandle";
export type { RightSidebarProps } from "./parts/RightSidebar";
export type { StatusBarProps } from "./parts/StatusBar";

// Types
export type {
  LayoutHandlers,
  LayoutPart,
  LayoutPartConfig,
  LayoutSnapshot,
  LayoutStoreType,
} from "./model";

// Constants (if needed)
export {
  DEFAULT_SIZES,
  DEFAULT_STORAGE_KEY,
  DEFAULT_VISIBILITY,
  MAX_SIZES,
  MIN_SIZES,
} from "./constant";

// Examples (for reference)
export {
  BasicExample,
  ConfiguredExample,
  ControlledExample,
  CustomExample,
} from "./example";
