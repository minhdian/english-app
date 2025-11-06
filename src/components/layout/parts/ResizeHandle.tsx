import React from "react";
import { useResizable } from "../hooks/useResizable";

export type ResizeHandleProps = {
  orientation: "vertical" | "horizontal";
  invert?: boolean;
  getSize: () => number;
  onResize: (size: number) => void;
  onDoubleClick?: () => void;
  className?: string;
  // position styles are provided by parent (e.g., absolute right-0)
};

export const ResizeHandle: React.FC<ResizeHandleProps> = ({
  orientation,
  invert,
  getSize,
  onResize,
  onDoubleClick,
  className,
}) => {
  const { onMouseDown } = useResizable({
    orientation,
    invert,
    getSize,
    onChange: onResize,
  });

  const base =
    "z-10 select-none transition-colors duration-150 bg-transparent hover:bg-muted/50";
  const size = orientation === "vertical" ? "w-1 cursor-col-resize" : "h-1 cursor-row-resize";

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      className={[base, size, className].filter(Boolean).join(" ")}
    />
  );
};
