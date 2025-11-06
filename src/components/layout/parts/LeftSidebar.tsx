import React from "react";
import { observer } from "mobx-react-lite";
import { layoutStore } from "../layoutStore";
import { ResizeHandle } from "./ResizeHandle";
import { PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const LeftSidebar: React.FC = observer(() => {
  if (!layoutStore.showLeft || layoutStore.leftWidth === 0) return null;

  return (
    <aside
      className="relative h-full shrink-0 border-r border-border bg-muted/20 transition-[width] duration-150 ease-out"
      style={{ width: layoutStore.leftWidth }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b px-2 py-1 text-xs">
          <div className="font-medium opacity-70">Left Sidebar</div>
          <Button
            title="Toggle Left Sidebar"
            onClick={() => layoutStore.togglePart("left")}
            variant="outline"
            size="sm"
          >
            <PanelLeft size={14} /> Hide
          </Button>
        </div>
        <div className="flex-1 overflow-auto p-2 text-xs opacity-70">Your left content</div>
      </div>

      <ResizeHandle
        orientation="vertical"
        getSize={() => layoutStore.leftWidth}
        onResize={(size) => layoutStore.setSize("left", size)}
        onDoubleClick={() => layoutStore.resetSize("left")}
        className="absolute right-0 top-0 h-full"
      />
    </aside>
  );
});
