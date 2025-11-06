import { useCallback } from "react";

export type UseResizableParams = {
  orientation: "vertical" | "horizontal";
  invert?: boolean;
  getSize: () => number;
  onChange: (size: number) => void;
  onEnd?: () => void;
};

export function useResizable({
  orientation,
  invert,
  getSize,
  onChange,
  onEnd,
}: UseResizableParams) {
  const onMouseDown = useCallback(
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
        onChange(next);
      };

      const onUp = () => {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        document.body.style.cursor = prevCursor;
        (document.body.style as any).userSelect = prevUserSelect;
        onEnd?.();
      };

      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    },
    [getSize, invert, onChange, orientation, onEnd]
  );

  return { onMouseDown };
}
