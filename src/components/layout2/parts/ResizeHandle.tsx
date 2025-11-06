/**
 * ResizeHandle Component for Layout2
 * Improved version with correct cursor behavior
 */
import React, { useCallback } from "react";

export type ResizeHandleProps = {
  orientation: "vertical" | "horizontal";
  invert?: boolean;
  getSize: () => number;
  onResize: (size: number) => void;
  onDoubleClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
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
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const startSize = getSize();

      // vertical orientation = resize width → ew-resize cursor
      // horizontal orientation = resize height → ns-resize cursor
      const cursor = orientation === "vertical" ? "ew-resize" : "ns-resize";
      const prevCursor = document.body.style.cursor;
      const prevUserSelect = (document.body.style as any).userSelect;
      document.body.style.cursor = cursor;
      (document.body.style as any).userSelect = "none";

      const onMove = (ev: MouseEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const delta = orientation === "vertical" ? dx : dy;
        const next = invert ? startSize - delta : startSize + delta;
        onResize(next);
      };

      const onUp = () => {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        document.body.style.cursor = prevCursor;
        (document.body.style as any).userSelect = prevUserSelect;
      };

      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    },
    [getSize, invert, onResize, orientation]
  );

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
      onMouseDown={handleMouseDown}
      onDoubleClick={onDoubleClick}
      className={[base, thickness, after, className].filter(Boolean).join(" ")}
      style={style}
    />
  );
};
