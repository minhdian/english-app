/**
 * Layout Hub - State management using hubStore pattern
 * Manages layout parts sizes and visibility with localStorage persistence
 */
import type { HandlerContext } from "@/core/stores/hubStore 1";
import { hub } from "@/core/stores/hubStore 1";
import { DEFAULT_SIZES, DEFAULT_VISIBILITY } from "../constant";
import type {
  LayoutHandlers,
  LayoutPart,
  LayoutPartConfig,
  LayoutSnapshot,
  LayoutStoreType,
} from "../model";

/**
 * Create a layout hub instance
 * @param alias - Unique identifier for this layout instance
 */
export const createLayoutHub = (alias: string) => {
  return hub.use<LayoutStoreType, LayoutHandlers>(alias, null, {
    handler: (ctx: HandlerContext<LayoutStoreType>) => {
      return {
        /**
         * Initialize layout with configuration
         */
        initialize: (
          storageKey: string,
          config: Partial<Record<LayoutPart, LayoutPartConfig>>
        ) => {
          // Build default sizes and visibility from config
          const defaultSizes: Record<LayoutPart, number> = { ...DEFAULT_SIZES };
          const defaultVisibility: Record<LayoutPart, boolean> = {
            ...DEFAULT_VISIBILITY,
          };

          Object.entries(config).forEach(([key, partConfig]) => {
            const part = key as LayoutPart;
            if (partConfig) {
              defaultSizes[part] = partConfig.defaultSize;
              if (partConfig.visible !== undefined) {
                defaultVisibility[part] = partConfig.visible;
              }
            }
          });

          // Try to load from localStorage
          let sizes = { ...defaultSizes };
          let visibility = { ...defaultVisibility };

          try {
            const stored = localStorage.getItem(storageKey);
            if (stored) {
              const snapshot: LayoutSnapshot = JSON.parse(stored);

              // Validate and merge stored data
              if (snapshot.sizes) {
                Object.keys(defaultSizes).forEach((key) => {
                  const part = key as LayoutPart;
                  if (typeof snapshot.sizes[part] === "number") {
                    sizes[part] = snapshot.sizes[part];
                  }
                });
              }

              if (snapshot.visibility) {
                Object.keys(defaultVisibility).forEach((key) => {
                  const part = key as LayoutPart;
                  if (typeof snapshot.visibility[part] === "boolean") {
                    visibility[part] = snapshot.visibility[part];
                  }
                });
              }
            }
          } catch (error) {
            console.error(
              "❌ [LayoutHub] Failed to load from localStorage:",
              error
            );
            // Fallback to defaults on error
            sizes = { ...defaultSizes };
            visibility = { ...defaultVisibility };
          }

          // Initialize store
          ctx.syncStore({
            sizes,
            visibility,
            defaultSizes,
            config, // Store config for min/max validation
            storageKey,
          });
        },

        /**
         * Update size of a layout part
         */
        setSize: (part: LayoutPart, size: number) => {
          const currentStore = ctx.store;
          if (!currentStore) return;

          // Get min/max constraints from config
          const partConfig = currentStore.config[part];
          const minSize = partConfig?.minSize ?? 0;
          const maxSize = partConfig?.maxSize ?? Infinity;
          const snapToEdges = partConfig?.snapToEdges ?? false;

          let clampedSize: number;

          if (snapToEdges) {
            // Snap to edges mode: Only allow minSize or maxSize
            const middle = (minSize + maxSize) / 2;

            // If dragging beyond middle point, snap to maxSize
            // Otherwise snap to minSize
            if (size > middle) {
              clampedSize = maxSize;
            } else {
              clampedSize = minSize;
            }
          } else {
            // Normal mode: Clamp size between min and max
            clampedSize = Math.max(
              minSize,
              Math.min(maxSize, Math.round(size))
            );
          }

          const newSizes = {
            ...currentStore.sizes,
            [part]: clampedSize,
          };

          // Auto-update visibility based on size
          const newVisibility = {
            ...currentStore.visibility,
            [part]: clampedSize > 0,
          };

          // Update store
          ctx.syncStore({
            ...currentStore,
            sizes: newSizes,
            visibility: newVisibility,
          });

          // Persist to localStorage
          try {
            const snapshot: LayoutSnapshot = {
              sizes: newSizes,
              visibility: newVisibility,
            };
            localStorage.setItem(
              currentStore.storageKey,
              JSON.stringify(snapshot)
            );
          } catch (error) {
            console.error(
              "❌ [LayoutHub] Failed to save to localStorage:",
              error
            );
          }
        },

        /**
         * Toggle visibility of a layout part
         */
        toggle: (part: LayoutPart) => {
          const currentStore = ctx.store;
          if (!currentStore) return;

          const isCurrentlyVisible =
            currentStore.visibility[part] && currentStore.sizes[part] > 0;
          const newVisibility = !isCurrentlyVisible;

          let newSizes = { ...currentStore.sizes };
          const newVisibilityState = {
            ...currentStore.visibility,
            [part]: newVisibility,
          };

          if (newVisibility) {
            // Show: restore to default size if currently 0
            if (currentStore.sizes[part] === 0) {
              newSizes[part] = currentStore.defaultSizes[part];
            }
          } else {
            // Hide: set size to 0
            newSizes[part] = 0;
          }

          // Update store
          ctx.syncStore({
            ...currentStore,
            sizes: newSizes,
            visibility: newVisibilityState,
          });

          // Persist to localStorage
          try {
            const snapshot: LayoutSnapshot = {
              sizes: newSizes,
              visibility: newVisibilityState,
            };
            localStorage.setItem(
              currentStore.storageKey,
              JSON.stringify(snapshot)
            );
          } catch (error) {
            console.error(
              "❌ [LayoutHub] Failed to save to localStorage:",
              error
            );
          }
        },

        /**
         * Reset size to default
         */
        resetSize: (part: LayoutPart) => {
          const currentStore = ctx.store;
          if (!currentStore) return;

          const defaultSize = currentStore.defaultSizes[part];

          const newSizes = {
            ...currentStore.sizes,
            [part]: defaultSize,
          };

          const newVisibility = {
            ...currentStore.visibility,
            [part]: defaultSize > 0,
          };

          // Update store
          ctx.syncStore({
            ...currentStore,
            sizes: newSizes,
            visibility: newVisibility,
          });

          // Persist to localStorage
          try {
            const snapshot: LayoutSnapshot = {
              sizes: newSizes,
              visibility: newVisibility,
            };
            localStorage.setItem(
              currentStore.storageKey,
              JSON.stringify(snapshot)
            );
          } catch (error) {
            console.error(
              "❌ [LayoutHub] Failed to save to localStorage:",
              error
            );
          }
        },

        /**
         * Reset all sizes to default
         */
        resetAll: () => {
          const currentStore = ctx.store;
          if (!currentStore) return;

          const newSizes = { ...currentStore.defaultSizes };
          const newVisibility: Record<LayoutPart, boolean> = {
            activity: newSizes.activity > 0,
            left: newSizes.left > 0,
            right: newSizes.right > 0,
            footer: newSizes.footer > 0,
          };

          // Update store
          ctx.syncStore({
            ...currentStore,
            sizes: newSizes,
            visibility: newVisibility,
          });

          // Persist to localStorage
          try {
            const snapshot: LayoutSnapshot = {
              sizes: newSizes,
              visibility: newVisibility,
            };
            localStorage.setItem(
              currentStore.storageKey,
              JSON.stringify(snapshot)
            );
          } catch (error) {
            console.error(
              "❌ [LayoutHub] Failed to save to localStorage:",
              error
            );
          }
        },

        /**
         * Get current size of a part
         */
        getSize: (part: LayoutPart) => {
          return ctx.store?.sizes[part] ?? 0;
        },

        /**
         * Check if part is visible
         */
        isVisible: (part: LayoutPart) => {
          return ctx.store?.visibility[part] ?? false;
        },
      };
    },
  });
};
