/**
 * Footer Component
 */
import type { HubInstance } from "@/core/stores/hubStore 1";
import { observer } from "mobx-react-lite";
import React from "react";
import type { LayoutHandlers, LayoutStoreType } from "../model";
import { ResizeHandle } from "./ResizeHandle";

export type FooterProps = {
  layoutHub: HubInstance<LayoutStoreType, LayoutHandlers>;
  children?: React.ReactNode;
};

export const Footer: React.FC<FooterProps> = observer(
  ({ layoutHub, children }) => {
    const isVisible = layoutHub.handler.isVisible("footer");
    const height = layoutHub.handler.getSize("footer");

    if (!isVisible || height === 0) return null;

    return (
      <footer
        className="relative w-full shrink-0 border-t border-border bg-muted/20 transition-[height] duration-150 ease-out"
        style={{ height }}
      >
        <ResizeHandle
          orientation="horizontal"
          invert
          getSize={() => layoutHub.handler.getSize("footer")}
          onResize={(size) => layoutHub.handler.setSize("footer", size)}
          onDoubleClick={() => layoutHub.handler.resetSize("footer")}
          className="absolute left-0 top-0 w-full"
        />

        <div className="flex h-full w-full overflow-auto">
          {children || (
            <div className="p-4 text-sm opacity-70">Footer content</div>
          )}
        </div>
      </footer>
    );
  }
);

Footer.displayName = "Footer";
