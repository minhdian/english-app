/**
 * StatusBar Component - VS Code style bottom bar
 */
import { Button } from "@/components/ui/button";
import type { HubInstance } from "@/core/stores/hubStore 1";
import {
  AlertTriangle,
  Bell,
  GitBranch,
  GitCommit,
  Settings,
  Wifi,
  XCircle,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import React from "react";
import type { LayoutHandlers, LayoutStoreType } from "../model";

export type StatusBarProps = {
  layoutHub: HubInstance<LayoutStoreType, LayoutHandlers>;
  children?: React.ReactNode;
  branch?: string;
  errors?: number;
  warnings?: number;
  line?: number;
  column?: number;
  language?: string;
  encoding?: string;
  showToggleButton?: boolean;
};

export const StatusBar: React.FC<StatusBarProps> = observer(
  ({
    layoutHub,
    children,
    branch = "main",
    errors = 0,
    warnings = 0,
    line = 1,
    column = 1,
    language = "TypeScript",
    encoding = "UTF-8",
    showToggleButton = true,
  }) => {
    return (
      <footer className="flex h-6 w-full shrink-0 items-center justify-between border-t border-border bg-[#007acc] px-2 text-xs text-white">
        {/* Left section */}
        <div className="flex items-center gap-3">
          {/* Git branch */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 gap-1 px-2 py-0 text-white hover:bg-white/10"
            title="Source Control"
          >
            <GitBranch size={12} />
            <span>{branch}</span>
          </Button>

          {/* Sync */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 gap-1 px-2 py-0 text-white hover:bg-white/10"
            title="Synchronize Changes"
          >
            <GitCommit size={12} />
            <span>0 ↓ 0 ↑</span>
          </Button>

          {/* Errors and Warnings */}
          {(errors > 0 || warnings > 0) && (
            <div className="flex items-center gap-2">
              {errors > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 gap-1 px-2 py-0 text-white hover:bg-white/10"
                  title="Errors"
                >
                  <XCircle size={12} />
                  <span>{errors}</span>
                </Button>
              )}
              {warnings > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 gap-1 px-2 py-0 text-white hover:bg-white/10"
                  title="Warnings"
                >
                  <AlertTriangle size={12} />
                  <span>{warnings}</span>
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Center: Custom content */}
        {children && (
          <div className="flex items-center gap-2 text-white/90">
            {children}
          </div>
        )}

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Position */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-2 py-0 text-white hover:bg-white/10"
            title="Go to Line/Column"
          >
            Ln {line}, Col {column}
          </Button>

          {/* Language */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-2 py-0 text-white hover:bg-white/10"
            title="Select Language Mode"
          >
            {language}
          </Button>

          {/* Encoding */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-2 py-0 text-white hover:bg-white/10"
            title="Select Encoding"
          >
            {encoding}
          </Button>

          {/* Connection status */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-1 py-0 text-white hover:bg-white/10"
            title="Connected"
          >
            <Wifi size={12} />
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-1 py-0 text-white hover:bg-white/10"
            title="Notifications"
          >
            <Bell size={12} />
          </Button>

          {/* Settings */}
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-1 py-0 text-white hover:bg-white/10"
            title="Settings"
            onClick={() =>
              showToggleButton && layoutHub.handler.toggle("footer")
            }
          >
            <Settings size={12} />
          </Button>
        </div>
      </footer>
    );
  }
);

StatusBar.displayName = "StatusBar";
