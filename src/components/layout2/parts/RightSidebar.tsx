/**
 * RightSidebar Component
 */
import type { HubInstance } from "@/core/stores/hubStore 1";
import { observer } from "mobx-react-lite";
import React from "react";
import type { LayoutHandlers, LayoutStoreType } from "../model";
import { ResizeHandle } from "./ResizeHandle";

export type RightSidebarProps = {
  layoutHub: HubInstance<LayoutStoreType, LayoutHandlers>;
  children?: React.ReactNode;
};

export const RightSidebar: React.FC<RightSidebarProps> = observer(
  ({ layoutHub, children }) => {
    const isVisible = layoutHub.handler.isVisible("right");
    const width = layoutHub.handler.getSize("right");

    if (!isVisible || width === 0) return null;

    return (
      <aside
        className="relative h-full shrink-0 border-l border-border bg-muted/20 transition-[width] duration-150 ease-out"
        style={{ width }}
      >
        <ResizeHandle
          orientation="vertical"
          invert
          getSize={() => layoutHub.handler.getSize("right")}
          onResize={(size) => layoutHub.handler.setSize("right", size)}
          onDoubleClick={() => layoutHub.handler.resetSize("right")}
          className="absolute left-0 top-0 h-full"
        />

        <div className="flex h-full flex-col overflow-auto">
          {children || (
            <div className="p-4 text-sm opacity-70">Right sidebar content</div>
          )}
        </div>
      </aside>
    );
  }
);

RightSidebar.displayName = "RightSidebar";
