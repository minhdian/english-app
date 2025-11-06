import React from "react";
import { observer } from "mobx-react-lite";
import { layoutStore } from "../layoutStore";
import { ResizeHandle } from "./ResizeHandle";
import { PanelRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const RightSidebar: React.FC = observer(() => {
  if (!layoutStore.showRight || layoutStore.rightWidth === 0) return null;

  return (
    <aside
      className="relative h-full shrink-0 border-l border-border bg-muted/20 transition-[width] duration-150 ease-out"
      style={{ width: layoutStore.rightWidth }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b px-2 py-1 text-xs">
          <div className="font-medium opacity-70">Right Sidebar</div>
          <Button
            title="Toggle Right Sidebar"
            onClick={() => layoutStore.togglePart("right")}
            variant="outline"
            size="sm"
          >
            <PanelRight size={14} /> Hide
          </Button>
        </div>
        <div className="flex-1 overflow-auto p-2 text-xs opacity-70">Your right content</div>
      </div>

      <ResizeHandle
        orientation="vertical"
        invert
        getSize={() => layoutStore.rightWidth}
        onResize={(size) => layoutStore.setSize("right", size)}
        onDoubleClick={() => layoutStore.resetSize("right")}
        className="absolute left-0 top-0 h-full"
      />
    </aside>
  );
});
