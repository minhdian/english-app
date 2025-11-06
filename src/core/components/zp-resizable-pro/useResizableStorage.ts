import { useEffect, useMemo, useRef, useState } from "react";
import type { ImperativePanelHandle } from "react-resizable-panels";
import { createResizableHub } from "./hubs/resizableHub";

type PanelSizes = Record<string, number>;

/**
 * Hook to manage resizable panels with hub structure
 */
export function useResizableStorage(
  storageKey: string,
  defaultSizes: PanelSizes,
  _layoutSignature: string // kept for backward compatibility, no longer used in key
) {
  // Unified storage key (layout signature removed) so sizes persist across minor panel arrangement changes
  const storageAlias = storageKey;

  // Create hub instance for this layout (memoized to prevent recreation)
  const hubAlias = `resizable-${storageAlias}`;
  const resizableHub = useMemo(() => createResizableHub(hubAlias), [hubAlias]);

  const panelRefs = useRef<Record<string, ImperativePanelHandle | null>>({});

  // Track if already initialized to prevent re-init
  const initializedKeyRef = useRef<string | null>(null);

  // Hydration state: show loading until we read and apply persisted sizes
  const [hydrating, setHydrating] = useState(true);

  // Initialize sizes ONLY once on mount with storageKey (async tick to allow loading frame)
  useEffect(() => {
    if (initializedKeyRef.current === storageAlias) return;
    const t = setTimeout(() => {
      let merged = defaultSizes;
      try {
        const raw = localStorage.getItem(storageAlias);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            merged = { ...defaultSizes, ...parsed };
          }
        }
      } catch {
        /* ignore parse errors */
      }
      resizableHub.handler.initializeSizes(storageAlias, merged);
      initializedKeyRef.current = storageAlias;
      setHydrating(false);
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageAlias]);

  const updateSize = (panelId: string, size: number) => {
    resizableHub.handler.updateSize(panelId, size);
  };

  const resetSize = (panelId: string) => {
    const defaultSize = defaultSizes[panelId];
    if (defaultSize !== undefined) {
      resizableHub.handler.resetSize(panelId);
      // Trigger resize on the panel ref
      panelRefs.current[panelId]?.resize(defaultSize);
    }
  };

  const resetAllSizes = () => {
    resizableHub.handler.resetAllSizes();
    // Trigger resize on all panel refs
    Object.keys(defaultSizes).forEach((panelId) => {
      panelRefs.current[panelId]?.resize(defaultSizes[panelId]);
    });
  };

  const setPanelRef = (panelId: string, ref: ImperativePanelHandle | null) => {
    panelRefs.current[panelId] = ref;
  };

  const sizes = resizableHub.store?.sizes || defaultSizes;

  return {
    sizes,
    updateSize,
    resetSize,
    resetAllSizes,
    setPanelRef,
    panelRefs,
    hub: resizableHub,
    hydrating,
  };
}
