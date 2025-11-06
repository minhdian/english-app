import type { ReactNode } from "react";

export type PanelConfig = {
  id: string;
  defaultSize: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  resizable?: boolean; // ✅ New: Cho phép tắt resize hoàn toàn
  content: ReactNode;
};

export type ZpResizableProProps = {
  storageKey: string;
  direction?: "horizontal" | "vertical";
  panels: PanelConfig[];
  className?: string;
  onReady?: (api: {
    resize: (panelId: string, size: number) => void;
    getSize: (panelId: string) => number | undefined;
    commitBaseline: () => void;
  }) => void;
};
