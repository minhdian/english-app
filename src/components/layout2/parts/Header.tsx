/**
 * Header Component - VS Code style top bar
 */
import { Button } from "@/components/ui/button";
import type { HubInstance } from "@/core/stores/hubStore 1";
import {
  AlertCircle,
  GitBranch,
  Menu,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Search,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import React from "react";
import type { LayoutHandlers, LayoutStoreType } from "../model";

export type HeaderProps = {
  layoutHub: HubInstance<LayoutStoreType, LayoutHandlers>;
  children?: React.ReactNode;
  title?: string;
  showMenuButton?: boolean;
};

export const Header: React.FC<HeaderProps> = observer(
  ({ layoutHub, children, title = "English App", showMenuButton = true }) => {
    const store = layoutHub.store;
    const leftVisible = store?.visibility.left ?? true;
    const rightVisible = store?.visibility.right ?? true;
    const footerVisible = store?.visibility.footer ?? true;

    return (
      <header className="flex h-9 w-full shrink-0 items-center justify-between border-b border-border bg-[#323233] px-2 text-sm">
        {/* Left: Menu button + Title */}
        <div className="flex items-center gap-2">
          {showMenuButton && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-[#cccccc] hover:bg-[#2a2d2e] hover:text-white"
              onClick={() => layoutHub.handler.toggle("activity")}
              title="Toggle Activity Bar"
            >
              <Menu size={16} />
            </Button>
          )}

          <div className="flex items-center gap-1">
            <div className="text-[#cccccc]">{title}</div>
          </div>
        </div>

        {/* Center: Custom content or search */}
        <div className="flex flex-1 items-center justify-center px-4">
          {children || (
            <div className="flex w-full max-w-xl items-center gap-2 rounded bg-[#3c3c3c] px-3 py-1 text-[#cccccc]">
              <Search size={14} className="opacity-60" />
              <input
                type="text"
                placeholder="Search..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#888888]"
              />
            </div>
          )}
        </div>

        {/* Right: Panel toggles + Icons */}
        <div className="flex items-center gap-1">
          {/* Panel toggle buttons */}
          <div className="mr-2 flex items-center gap-0.5 border-r border-[#555555] pr-2">
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 w-7 p-0 transition-colors ${
                leftVisible
                  ? "text-[#007acc] hover:bg-[#2a2d2e] hover:text-[#1a9fff]"
                  : "text-[#888888] hover:bg-[#2a2d2e] hover:text-[#cccccc]"
              }`}
              onClick={() => layoutHub.handler.toggle("left")}
              title={leftVisible ? "Hide Left Sidebar" : "Show Left Sidebar"}
            >
              <PanelLeft size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 w-7 p-0 transition-colors ${
                rightVisible
                  ? "text-[#007acc] hover:bg-[#2a2d2e] hover:text-[#1a9fff]"
                  : "text-[#888888] hover:bg-[#2a2d2e] hover:text-[#cccccc]"
              }`}
              onClick={() => layoutHub.handler.toggle("right")}
              title={rightVisible ? "Hide Right Sidebar" : "Show Right Sidebar"}
            >
              <PanelRight size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`h-7 w-7 p-0 transition-colors ${
                footerVisible
                  ? "text-[#007acc] hover:bg-[#2a2d2e] hover:text-[#1a9fff]"
                  : "text-[#888888] hover:bg-[#2a2d2e] hover:text-[#cccccc]"
              }`}
              onClick={() => layoutHub.handler.toggle("footer")}
              title={footerVisible ? "Hide Footer" : "Show Footer"}
            >
              <PanelBottom size={16} />
            </Button>
          </div>

          {/* Other icons */}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-[#cccccc] hover:bg-[#2a2d2e] hover:text-white"
            title="Git"
          >
            <GitBranch size={16} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-[#cccccc] hover:bg-[#2a2d2e] hover:text-white"
            title="Notifications"
          >
            <AlertCircle size={16} />
          </Button>
        </div>
      </header>
    );
  }
);

Header.displayName = "Header";
