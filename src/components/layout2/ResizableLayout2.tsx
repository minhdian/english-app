/**
 * ResizableLayout2 Component
 * Simplified layout using hubStore pattern for state management
 *
 * Features:
 * - hubStore-based state management (no separate MobX store needed)
 * - localStorage persistence
 * - Toggle buttons in Header for all panels
 * - Double-click to reset
 * - Improved cursor behavior on resize handles
 *
 * Usage:
 * ```tsx
 * import { ResizableLayout2, createLayoutHub } from '@/components/layout2'
 *
 * const myLayoutHub = createLayoutHub('my-layout')
 *
 * function App() {
 *   return (
 *     <ResizableLayout2
 *       layoutHub={myLayoutHub}
 *       storageKey="my-app-layout"
 *     >
 *       <div>Main Content</div>
 *     </ResizableLayout2>
 *   )
 * }
 * ```
 */
import type { HubInstance } from "@/core/stores/hubStore 1";
import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import { DEFAULT_STORAGE_KEY } from "./constant";
import type {
  LayoutHandlers,
  LayoutPart,
  LayoutPartConfig,
  LayoutStoreType,
} from "./model";
import { ActivityBar } from "./parts/ActivityBar";
import { Footer } from "./parts/Footer";
import { Header } from "./parts/Header";
import { LeftSidebar } from "./parts/LeftSidebar";
import { ResizeHandle } from "./parts/ResizeHandle";
import { RightSidebar } from "./parts/RightSidebar";
import { StatusBar } from "./parts/StatusBar";

export type ResizableLayout2Props = {
  /** Layout hub instance */
  layoutHub: HubInstance<LayoutStoreType, LayoutHandlers>;
  /** localStorage key for persistence */
  storageKey?: string;
  /** Configuration for layout parts */
  config?: Partial<Record<LayoutPart, LayoutPartConfig>>;
  /** Main content */
  children?: React.ReactNode;
  /** Custom content for activity bar */
  activityContent?: React.ReactNode;
  /** Custom content for left sidebar */
  leftContent?: React.ReactNode;
  /** Custom content for right sidebar */
  rightContent?: React.ReactNode;
  /** Custom content for footer */
  footerContent?: React.ReactNode;
  /** Custom content for header */
  headerContent?: React.ReactNode;
  /** Custom content for status bar */
  statusBarContent?: React.ReactNode;
  /** Show header */
  showHeader?: boolean;
  /** Show status bar */
  showStatusBar?: boolean;
  /** Header title */
  headerTitle?: string;
  /** StatusBar props */
  statusBarProps?: {
    branch?: string;
    errors?: number;
    warnings?: number;
    line?: number;
    column?: number;
    language?: string;
    encoding?: string;
  };
};

export const ResizableLayout2: React.FC<ResizableLayout2Props> = observer(
  ({
    layoutHub,
    storageKey = DEFAULT_STORAGE_KEY,
    config = {},
    children,
    activityContent,
    leftContent,
    rightContent,
    footerContent,
    headerContent,
    statusBarContent,
    showHeader = true,
    showStatusBar = true,
    headerTitle,
    statusBarProps,
  }) => {
    // Initialize layout on mount
    useEffect(() => {
      layoutHub.handler.initialize(storageKey, config);
    }, [layoutHub, storageKey]);

    // Check if initialized
    const isInitialized = !!layoutHub.store;

    if (!isInitialized) {
      return (
        <div className="flex h-screen w-full items-center justify-center">
          <div className="text-sm opacity-70">Initializing layout...</div>
        </div>
      );
    }

    const activityVisible = layoutHub.handler.isVisible("activity");
    const leftVisible = layoutHub.handler.isVisible("left");
    const rightVisible = layoutHub.handler.isVisible("right");
    const footerVisible = layoutHub.handler.isVisible("footer");

    const activityWidth = layoutHub.handler.getSize("activity");
    const leftWidth = layoutHub.handler.getSize("left");
    const rightWidth = layoutHub.handler.getSize("right");
    const footerHeight = layoutHub.handler.getSize("footer");

    return (
      <div className="relative flex h-screen w-full flex-col bg-[#1e1e1e] text-foreground">
        {/* Header - VS Code style top bar */}
        {showHeader && (
          <Header layoutHub={layoutHub} title={headerTitle}>
            {headerContent}
          </Header>
        )}

        {/* Top row: Activity Bar + Left Sidebar + Main + Right Sidebar */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Activity Bar */}
          <ActivityBar layoutHub={layoutHub}>{activityContent}</ActivityBar>

          {/* Left Sidebar */}
          <LeftSidebar layoutHub={layoutHub}>{leftContent}</LeftSidebar>

          {/* Main Content Area + Footer */}
          <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
            {/* Main Content */}
            <main className="min-h-0 flex-1 overflow-auto bg-[#1e1e1e]">
              {children || (
                <div className="flex h-full items-center justify-center p-6 text-sm text-[#cccccc]">
                  Main Content Area
                </div>
              )}
            </main>

            {/* Footer - Now inside main content area */}
            <Footer layoutHub={layoutHub}>{footerContent}</Footer>

            {/* Footer resize handle when collapsed */}
            {(!footerVisible || footerHeight === 0) && (
              <ResizeHandle
                orientation="horizontal"
                invert
                getSize={() => layoutHub.handler.getSize("footer")}
                onResize={(size) => layoutHub.handler.setSize("footer", size)}
                onDoubleClick={() => layoutHub.handler.resetSize("footer")}
                className="absolute bottom-0 left-0 w-full"
                style={{ height: 8 }}
              />
            )}
          </div>

          {/* Right Sidebar */}
          <RightSidebar layoutHub={layoutHub}>{rightContent}</RightSidebar>

          {/* Resize handles for collapsed panels */}
          {(!activityVisible || activityWidth === 0) && (
            <ResizeHandle
              orientation="vertical"
              getSize={() => layoutHub.handler.getSize("activity")}
              onResize={(size) => layoutHub.handler.setSize("activity", size)}
              onDoubleClick={() => layoutHub.handler.resetSize("activity")}
              className="absolute left-0 top-0 h-full"
              style={{ width: 8 }}
            />
          )}

          {(!leftVisible || leftWidth === 0) && (
            <ResizeHandle
              orientation="vertical"
              getSize={() => layoutHub.handler.getSize("left")}
              onResize={(size) => layoutHub.handler.setSize("left", size)}
              onDoubleClick={() => layoutHub.handler.resetSize("left")}
              className="absolute top-0 h-full"
              style={{
                left: activityVisible && activityWidth > 0 ? activityWidth : 0,
                width: 8,
              }}
            />
          )}

          {(!rightVisible || rightWidth === 0) && (
            <ResizeHandle
              orientation="vertical"
              invert
              getSize={() => layoutHub.handler.getSize("right")}
              onResize={(size) => layoutHub.handler.setSize("right", size)}
              onDoubleClick={() => layoutHub.handler.resetSize("right")}
              className="absolute right-0 top-0 h-full"
              style={{ width: 8 }}
            />
          )}
        </div>

        {/* StatusBar - VS Code style bottom bar */}
        {showStatusBar && (
          <StatusBar layoutHub={layoutHub} {...statusBarProps}>
            {statusBarContent}
          </StatusBar>
        )}
      </div>
    );
  }
);

ResizableLayout2.displayName = "ResizableLayout2";
