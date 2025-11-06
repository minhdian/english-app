/**
 * ActivityBar Component - Fixed width sidebar
 */
import type { HubInstance } from "@/core/stores/hubStore 1";
import { observer } from "mobx-react-lite";
import React from "react";
import type { LayoutHandlers, LayoutStoreType } from "../model";
import { ResizeHandle } from "./ResizeHandle";

export type ActivityBarProps = {
  layoutHub: HubInstance<LayoutStoreType, LayoutHandlers>;
  children?: React.ReactNode;
};

export const ActivityBar: React.FC<ActivityBarProps> = observer(
  ({ layoutHub, children }) => {
    const isVisible = layoutHub.handler.isVisible("activity");
    const width = layoutHub.handler.getSize("activity");

    if (!isVisible || width === 0) return null;

    return (
      <div
        className="relative h-full shrink-0 border-r border-border bg-background/80 backdrop-blur-sm transition-[width] duration-150 ease-out"
        style={{ width }}
      >
        <div className="flex h-full w-full flex-col items-center gap-2 p-2">
          {children || <div className="mt-2 text-xs opacity-60">Activity</div>}
        </div>

        <ResizeHandle
          orientation="vertical"
          getSize={() => layoutHub.handler.getSize("activity")}
          onResize={(size) => layoutHub.handler.setSize("activity", size)}
          onDoubleClick={() => layoutHub.handler.resetSize("activity")}
          className="absolute right-0 top-0 h-full"
        />
      </div>
    );
  }
);

ActivityBar.displayName = "ActivityBar";
