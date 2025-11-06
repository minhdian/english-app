import React from "react";
import { useResizable } from "../hooks/useResizable";

export type ResizeHandleProps = {
  orientation: "vertical" | "horizontal";
  invert?: boolean;
  getSize: () => number;
  onResize: (size: number) => void;
  onDoubleClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  // position styles are provided by parent (e.g., absolute right-0)
};

export const ResizeHandle: React.FC<ResizeHandleProps> = ({
  orientation,
  invert,
  getSize,
  onResize,
  onDoubleClick,
  className,
  style,
}) => {
  const { onMouseDown } = useResizable({
    orientation,
    invert,
    getSize,
    onChange: onResize,
  });

  // Base styles với transition mượt hơn và active state
  const base =
    "z-10 select-none transition-all duration-200 bg-transparent hover:bg-primary/50 active:bg-primary/60 dark:hover:bg-primary/40 dark:active:bg-primary/50";
  // vertical = handle dọc (resize width) → cursor ew-resize (east-west)
  // horizontal = handle ngang (resize height) → cursor ns-resize (north-south)
  const thickness =
    orientation === "vertical"
      ? "w-1 cursor-ew-resize hover:w-1.5"
      : "h-1 cursor-ns-resize hover:h-1.5";
  // Expanded hitbox for better UX
  const after =
    orientation === "vertical"
      ? "after:content-[''] after:absolute after:inset-y-0 after:-left-2 after:-right-2 after:cursor-ew-resize"
      : "after:content-[''] after:absolute after:inset-x-0 after:-top-2 after:-bottom-2 after:cursor-ns-resize";

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      className={[base, thickness, after, className].filter(Boolean).join(" ")}
      style={style}
    />
  );
};
