import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { FullScreenLoader } from "@/core/components/fullscreen-loader";
import { observer } from "mobx-react-lite";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ImperativePanelHandle } from "react-resizable-panels";
import type { ZpResizableProProps } from "./types";
import { useResizableStorage } from "./useResizableStorage";

export const ZpResizablePro = observer(function ZpResizablePro({
  storageKey,
  direction = "horizontal",
  panels,
  className,
  onReady,
}: ZpResizableProProps) {
  const panelsSerialized = useMemo(
    () => panels.map((p) => `${p.id}:${p.defaultSize}`).join(","),
    [panels]
  );

  const defaultSizes = useMemo(
    () =>
      panels.reduce((acc, panel) => {
        acc[panel.id] = panel.defaultSize;
        return acc;
      }, {} as Record<string, number>),
    [panelsSerialized]
  );

  const layoutSignature = useMemo(
    () => panels.map((panel) => panel.id).join("|"),
    [panelsSerialized]
  );

  const panelIds = useMemo(
    () => layoutSignature.split("|").filter(Boolean),
    [layoutSignature]
  );

  const { sizes, updateSize, setPanelRef, panelRefs, hydrating } =
    useResizableStorage(storageKey, defaultSizes, layoutSignature);

  // Fade-in state: keep rendering layout underneath while loader fades out
  const [showLoader, setShowLoader] = useState(true);

  // When hydration completes trigger fade sequence
  useEffect(() => {
    if (!hydrating) {
      // Keep loader for at least 500ms then fade out smoothly.
      const timeout = setTimeout(() => {
        // One more rAF to ensure layout painted before removing overlay
        const r = requestAnimationFrame(() => setShowLoader(false));
        return () => cancelAnimationFrame(r);
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [hydrating]);

  const readyRef = useRef(false);
  const restoredRef = useRef(false);
  const initialSizesRef = useRef<Record<string, number>>({});
  const dragSessionRef = useRef<{
    active: boolean;
    panelId: string | null;
    startSizes: Record<string, number>;
    changed: Set<string>;
  }>({ active: false, panelId: null, startSizes: {}, changed: new Set() });

  const commitDragSizes = () => {
    const session = dragSessionRef.current;
    if (!session.active) return;
    session.changed.forEach((panelId) => {
      const size = panelRefs.current[panelId]?.getSize?.() ?? sizes[panelId];
      if (typeof size === "number") updateSize(panelId, size);
    });
    session.active = false;
    session.panelId = null;
    session.changed.clear();
  };

  useEffect(() => {
    const handlePointerUp = () => commitDragSizes();
    window.addEventListener("pointerup", handlePointerUp);
    return () => window.removeEventListener("pointerup", handlePointerUp);
  }, []);

  useEffect(() => {
    Object.keys(panelRefs.current).forEach((panelId) => {
      if (!panelIds.includes(panelId)) delete panelRefs.current[panelId];
    });
  }, [panelIds]);

  useEffect(() => {
    if (restoredRef.current) return;
    const timer = setTimeout(() => {
      panels.forEach((panel) => {
        const savedSize = sizes[panel.id];
        const target =
          typeof savedSize === "number" ? savedSize : panel.defaultSize;
        panelRefs.current[panel.id]?.resize(target);
        initialSizesRef.current[panel.id] = target;
      });
      restoredRef.current = true;
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sizes, panelsSerialized]);

  useEffect(() => {
    readyRef.current = false;
    restoredRef.current = false;
    const t = setTimeout(() => {
      readyRef.current = true;
      if (onReady) {
        onReady({
          resize: (panelId: string, size: number) => {
            panelRefs.current[panelId]?.resize(size);
          },
          getSize: (panelId: string) => sizes[panelId],
          commitBaseline: () => {
            panelIds.forEach((id) => {
              const current = sizes[id];
              if (typeof current === "number")
                initialSizesRef.current[id] = current;
            });
          },
        });
      }
    }, 80);
    return () => clearTimeout(t);
  }, [panelsSerialized, onReady, sizes, panelIds]);

  return (
    <div className={"relative h-full w-full " + (className || "")}>
      {/* Loader Overlay */}
      <div
        className={
          "pointer-events-none absolute inset-0 z-[50] flex items-center justify-center transition-opacity duration-300 " +
          (showLoader ? "opacity-100" : "opacity-0")
        }
      >
        {showLoader && <FullScreenLoader message="Đang khởi tạo layout..." />}
      </div>
      {/* Layout container with fade-in */}
      <div
        className={
          "h-full w-full transition-opacity duration-300 " +
          (showLoader ? "opacity-0" : "opacity-100")
        }
      >
        <ResizablePanelGroup direction={direction}>
          {panels.map((panel, index) => (
            <Fragment key={panel.id}>
              <ResizablePanel
                ref={(ref: ImperativePanelHandle | null) =>
                  setPanelRef(panel.id, ref)
                }
                defaultSize={panel.defaultSize}
                // Simplified: if panel.resizable === false keep fixed size; else allow full 0-100
                minSize={panel.resizable === false ? panel.defaultSize : 0}
                maxSize={panel.resizable === false ? panel.defaultSize : 100}
                collapsible={panel.collapsible}
                onResize={() => {
                  if (!readyRef.current) return;
                  const session = dragSessionRef.current;
                  if (!session.active) {
                    session.active = true;
                    session.panelId = panel.id;
                    session.startSizes = { ...sizes };
                    session.changed.clear();
                  }
                  session.changed.add(panel.id);
                }}
              >
                <div
                  className={
                    "h-full w-full overflow-hidden transition-opacity duration-150 " +
                    (sizes[panel.id] === 0 ? "opacity-0" : "opacity-100")
                  }
                >
                  {panel.content}
                </div>
              </ResizablePanel>
              {index < panels.length - 1 &&
                !(
                  panel.resizable === false &&
                  panels[index + 1].resizable === false
                ) && (
                  <ResizableHandle
                    onDoubleClick={() => {
                      panels.forEach((p) => {
                        panelRefs.current[p.id]?.resize(p.defaultSize);
                        updateSize(p.id, p.defaultSize);
                      });
                    }}
                  />
                )}
            </Fragment>
          ))}
        </ResizablePanelGroup>
      </div>
    </div>
  );
});
