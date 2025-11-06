/**
 * LeftSidebar Component
 */
import type { HubInstance } from "@/core/stores/hubStore 1";
import { observer } from "mobx-react-lite";
import React from "react";
import type { LayoutHandlers, LayoutStoreType } from "../model";
import { ResizeHandle } from "./ResizeHandle";

export type LeftSidebarProps = {
  layoutHub: HubInstance<LayoutStoreType, LayoutHandlers>;
  children?: React.ReactNode;
};

export const LeftSidebar: React.FC<LeftSidebarProps> = observer(
  ({ layoutHub, children }) => {
    const isVisible = layoutHub.handler.isVisible("left");
    const width = layoutHub.handler.getSize("left");

    if (!isVisible || width === 0) return null;

    return (
      <aside
        className="relative h-full shrink-0 border-r border-border bg-muted/20 transition-[width] duration-150 ease-out"
        style={{ width }}
      >
        <div className="flex h-full flex-col overflow-auto">
          {children || (
            <div className="p-4 text-sm opacity-70">Left sidebar content</div>
          )}
        </div>

        <ResizeHandle
          orientation="vertical"
          getSize={() => layoutHub.handler.getSize("left")}
          onResize={(size) => layoutHub.handler.setSize("left", size)}
          onDoubleClick={() => layoutHub.handler.resetSize("left")}
          className="absolute right-0 top-0 h-full"
        />
      </aside>
    );
  }
);

LeftSidebar.displayName = "LeftSidebar";
