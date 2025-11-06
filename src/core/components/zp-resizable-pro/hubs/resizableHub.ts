/**
 * Resizable Hub
 * Manages resizable panel sizes with localStorage persistence
 */
import { hub } from "@/core/stores/hubStore 1";

export type ResizableStoreType = {
  sizes: Record<string, number>;
  defaultSizes: Record<string, number>;
  storageKey: string;
} | null;

export type ResizableHandlers = {
  updateSize: (panelId: string, size: number) => void;
  resetSize: (panelId: string) => void;
  resetAllSizes: () => void;
  initializeSizes: (
    storageKey: string,
    defaultSizes: Record<string, number>
  ) => void;
};

/**
 * Create a resizable hub instance for a specific layout
 */
export const createResizableHub = (alias: string) => {
  return hub.use<ResizableStoreType, ResizableHandlers>(alias, null, {
    handler: (ctx) => {
      return {
        initializeSizes: (
          storageKey: string,
          defaultSizes: Record<string, number>
        ) => {
          // Try to load from localStorage
          let sizes = defaultSizes;
          try {
            const stored = localStorage.getItem(storageKey);
            if (stored) {
              const parsed = JSON.parse(stored);

              // Validate: Only keep sizes for panels that exist in defaultSizes
              const validatedSizes: Record<string, number> = {};
              Object.keys(defaultSizes).forEach((panelId) => {
                validatedSizes[panelId] =
                  typeof parsed[panelId] === "number"
                    ? parsed[panelId]
                    : defaultSizes[panelId];
              });
              sizes = validatedSizes;
            }
          } catch (error) {
            console.error(
              "❌ [ResizableHub] Failed to load panel sizes from localStorage:",
              error
            );
            // Fallback to defaultSizes on error
            sizes = defaultSizes;
          }

          ctx.syncStore({
            sizes,
            defaultSizes,
            storageKey,
          });
        },

        updateSize: (panelId: string, size: number) => {
          const currentStore = ctx.store;
          if (!currentStore) {
            // Harmless race condition: onResize fires before useEffect initializes store
            return;
          }

          const newSizes = {
            ...currentStore.sizes,
            [panelId]: size,
          };

          // Update store
          ctx.syncStore({
            ...currentStore,
            sizes: newSizes,
          });

          // Save to localStorage
          try {
            localStorage.setItem(
              currentStore.storageKey,
              JSON.stringify(newSizes)
            );
          } catch (error) {
            console.error(
              "[ResizableHub] Failed to save to localStorage:",
              error
            );
          }
        },

        resetSize: (panelId: string) => {
          const currentStore = ctx.store;
          if (!currentStore) return;

          const defaultSize = currentStore.defaultSizes[panelId];
          if (defaultSize !== undefined) {
            const newSizes = {
              ...currentStore.sizes,
              [panelId]: defaultSize,
            };

            ctx.syncStore({
              ...currentStore,
              sizes: newSizes,
            });

            // Save to localStorage using stored key
            try {
              localStorage.setItem(
                currentStore.storageKey,
                JSON.stringify(newSizes)
              );
            } catch (error) {
              console.error(
                "Failed to save panel sizes to localStorage:",
                error
              );
            }
          }
        },

        resetAllSizes: () => {
          const currentStore = ctx.store;
          if (!currentStore) return;

          ctx.syncStore({
            ...currentStore,
            sizes: { ...currentStore.defaultSizes },
          });

          // Save to localStorage using stored key
          try {
            localStorage.setItem(
              currentStore.storageKey,
              JSON.stringify(currentStore.defaultSizes)
            );
          } catch (error) {
            console.error("Failed to save panel sizes to localStorage:", error);
          }
        },
      };
    },
  });
};
