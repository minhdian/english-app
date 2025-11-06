import React from "react";
import { observer } from "mobx-react-lite";
import { layoutStore } from "../layoutStore";
import { ResizeHandle } from "./ResizeHandle";
import { PanelBottom } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Footer: React.FC = observer(() => {
  if (!layoutStore.showFooter || layoutStore.footerHeight === 0) return null;

  return (
    <footer
      className="relative w-full shrink-0 border-t border-border bg-background transition-[height] duration-150 ease-out"
      style={{ height: layoutStore.footerHeight }}
    >
      <ResizeHandle
        orientation="horizontal"
        invert
        getSize={() => layoutStore.footerHeight}
        onResize={(size) => layoutStore.setSize("footer", size)}
        onDoubleClick={() => layoutStore.resetSize("footer")}
        className="absolute left-0 top-0 w-full"
      />

      <div className="flex h-full items-center justify-between px-3 py-2 text-xs">
        <div className="opacity-70">Footer</div>
        <Button
          title="Toggle Footer"
          onClick={() => layoutStore.togglePart("footer")}
          variant="outline"
          size="sm"
        >
          <PanelBottom size={14} /> Hide
        </Button>
      </div>
    </footer>
  );
});
