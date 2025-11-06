import React from "react";
import { observer } from "mobx-react-lite";
import { layoutStore } from "./layoutStore";
import { ActivityBar } from "./parts/ActivityBar";
import { LeftSidebar } from "./parts/LeftSidebar";
import { RightSidebar } from "./parts/RightSidebar";
import { Footer } from "./parts/Footer";
import { ResizeHandle } from "./parts/ResizeHandle";
import { PanelBottom, PanelLeft, PanelRight, Sidebar } from "lucide-react";
import { Button } from "@/components/ui/button";

export const ResizableLayout: React.FC<React.PropsWithChildren<{ main?: React.ReactNode }>> = observer(({
  children,
  main,
}) => {
  return (
    <div className="relative flex h-screen w-full flex-col bg-background text-foreground">
      {/* Top row */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Activity Bar */}
        <ActivityBar />

        {/* Left Sidebar */}
        <LeftSidebar />

        {/* Main content */}
        <main className="min-w-0 flex-1 overflow-auto">
          {children ?? main ?? (
            <div className="p-6 text-sm opacity-70">
              Main Content
            </div>
          )}
        </main>

        {/* Right Sidebar */}
        <RightSidebar />
        
        {(!layoutStore.showActivity || layoutStore.activityWidth === 0) && (
          <ResizeHandle
            orientation="vertical"
            getSize={() => layoutStore.activityWidth}
            onResize={(size) => layoutStore.setSize("activity", size)}
            onDoubleClick={() => layoutStore.setSize("activity", 100)}
            className="absolute left-0 top-0 h-full"
            style={{ width: 8 }}
          />
        )}
        
        {(!layoutStore.showLeft || layoutStore.leftWidth === 0) && (
          <ResizeHandle
            orientation="vertical"
            getSize={() => layoutStore.leftWidth}
            onResize={(size) => layoutStore.setSize("left", size)}
            onDoubleClick={() => layoutStore.resetSize("left")}
            className="absolute top-0 h-full"
            style={{ left: layoutStore.showActivity && layoutStore.activityWidth > 0 ? layoutStore.activityWidth : 0, width: 8 }}
          />
        )}
        
        {(!layoutStore.showRight || layoutStore.rightWidth === 0) && (
          <ResizeHandle
            orientation="vertical"
            invert
            getSize={() => layoutStore.rightWidth}
            onResize={(size) => layoutStore.setSize("right", size)}
            onDoubleClick={() => layoutStore.resetSize("right")}
            className="absolute right-0 top-0 h-full"
            style={{ width: 8 }}
          />
        )}
      </div>

      {/* Footer */}
      <Footer />

      {/* Toggler when Activity Bar hidden */}
      {!layoutStore.showActivity && (
        <Button
          title="Show Activity Bar"
          onClick={() => layoutStore.togglePart("activity")}
          variant="outline"
          size="icon-sm"
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur"
        >
          <Sidebar size={16} />
        </Button>
      )}

      {/* Toggler when Left Sidebar hidden */}
      {!layoutStore.showLeft && (
        <Button
          title="Show Left Sidebar"
          onClick={() => layoutStore.togglePart("left")}
          variant="outline"
          size="sm"
          className="absolute left-14 top-2 bg-background/80 backdrop-blur"
        >
          <PanelLeft size={14} /> Show Left
        </Button>
      )}

      {/* Toggler when Right Sidebar hidden */}
      {!layoutStore.showRight && (
        <Button
          title="Show Right Sidebar"
          onClick={() => layoutStore.togglePart("right")}
          variant="outline"
          size="sm"
          className="absolute right-2 top-2 bg-background/80 backdrop-blur"
        >
          <PanelRight size={14} /> Show Right
        </Button>
      )}

      {/* Toggler when Footer hidden */}
      {!layoutStore.showFooter && (
        <Button
          title="Show Footer"
          onClick={() => layoutStore.togglePart("footer")}
          variant="outline"
          size="sm"
          className="absolute bottom-2 right-2 bg-background/80 backdrop-blur"
        >
          <PanelBottom size={14} /> Show Footer
        </Button>
      )}
      
      {(!layoutStore.showFooter || layoutStore.footerHeight === 0) && (
        <ResizeHandle
          orientation="horizontal"
          invert
          getSize={() => layoutStore.footerHeight}
          onResize={(size) => layoutStore.setSize("footer", size)}
          onDoubleClick={() => layoutStore.resetSize("footer")}
          className="absolute left-0 w-full"
          style={{ bottom: 0, height: 8 }}
        />
      )}
    </div>
  );
});

export default ResizableLayout;
