import React from "react";
import { observer } from "mobx-react-lite";
import { layoutStore } from "../layoutStore";
import { ResizeHandle } from "./ResizeHandle";
import { SidebarClose } from "lucide-react";
import { Button } from "@/components/ui/button";

export const ActivityBar: React.FC = observer(() => {
  if (!layoutStore.showActivity || layoutStore.activityWidth === 0) return null;

  return (
    <div
      className="relative h-full shrink-0 border-r border-border bg-background/80 backdrop-blur-sm transition-[width] duration-150 ease-out"
      style={{ width: layoutStore.activityWidth }}
    >
      <div className="flex h-full w-full flex-col items-center gap-2 p-2">
        <Button
          title="Toggle Activity Bar"
          onClick={() => layoutStore.togglePart("activity")}
          variant="outline"
          size="icon-sm"
        >
          <SidebarClose size={16} />
        </Button>
        <div className="mt-2 text-xs opacity-60">Activity</div>
      </div>

      <ResizeHandle
        orientation="vertical"
        getSize={() => layoutStore.activityWidth}
        onResize={(size) => layoutStore.setSize("activity", size)}
        onDoubleClick={() => layoutStore.setSize("activity", 100)}
        className="absolute right-0 top-0 h-full"
      />
    </div>
  );
});
