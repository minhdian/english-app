import { useEffect } from "react";
import type { PanelConfig } from "./types";

/**
 * Development-only validation hook for panel configurations
 * Warns about common mistakes that could cause issues
 */
export function useValidatePanels(panels: PanelConfig[]) {
  useEffect(() => {
    // Only run in development mode
    if (import.meta.env.DEV !== true) return;

    // Validate total size should equal 100
    const total = panels.reduce((sum, p) => sum + p.defaultSize, 0);
    const TOLERANCE = 0.01;
    if (Math.abs(total - 100) > TOLERANCE) {
      console.warn(
        `[ZpResizablePro] Warning: Total defaultSize should be 100, got ${total.toFixed(
          2
        )}. ` + `This may cause unexpected layout behavior.`
      );
    }

    // Validate unique panel IDs
    const ids = panels.map((p) => p.id);
    const uniqueIds = new Set(ids);
    if (ids.length !== uniqueIds.size) {
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      console.error(
        `[ZpResizablePro] Error: Duplicate panel IDs detected: ${[
          ...new Set(duplicates),
        ].join(", ")}. ` + `Each panel must have a unique ID.`
      );
    }

    // Validate min/max size constraints
    panels.forEach((p) => {
      if (p.minSize !== undefined && p.maxSize !== undefined) {
        if (p.minSize > p.maxSize) {
          console.error(
            `[ZpResizablePro] Error: Panel "${p.id}" has minSize (${p.minSize}) > maxSize (${p.maxSize}). ` +
              `This will prevent the panel from being resized.`
          );
        }
      }

      if (p.minSize !== undefined && p.defaultSize < p.minSize) {
        console.warn(
          `[ZpResizablePro] Warning: Panel "${p.id}" has defaultSize (${p.defaultSize}) < minSize (${p.minSize}). ` +
            `The panel will start at minSize.`
        );
      }

      if (p.maxSize !== undefined && p.defaultSize > p.maxSize) {
        console.warn(
          `[ZpResizablePro] Warning: Panel "${p.id}" has defaultSize (${p.defaultSize}) > maxSize (${p.maxSize}). ` +
            `The panel will start at maxSize.`
        );
      }
    });

    // Validate resizable panels have reasonable sizes
    const resizablePanels = panels.filter((p) => p.resizable !== false);
    if (resizablePanels.length > 0) {
      const totalResizable = resizablePanels.reduce(
        (sum, p) => sum + p.defaultSize,
        0
      );
      if (totalResizable < 20) {
        console.warn(
          `[ZpResizablePro] Warning: Total resizable panel size is only ${totalResizable.toFixed(
            2
          )}%. ` +
            `Consider allocating more space to resizable panels for better UX.`
        );
      }
    }
  }, [panels]);
}
