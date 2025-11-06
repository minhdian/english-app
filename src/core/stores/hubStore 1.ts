import axios from "axios";
import { action, makeObservable, observable, runInAction } from "mobx";

export type SlideContext<TStore = any> = {
  prevData?: any;
  allData: Record<number, any>;
  params?: Record<string, any>;
  cancelToken?: import("axios").CancelToken;
  syncStore: (value: Partial<TStore>) => void;
  result?: any;
  store: TStore | null;
};

export type HandlerContext<TStore = any> = {
  result?: any;
  store: TStore | null;
  params?: Record<string, any>;
  allData: Record<number, any>;
  syncStore: (value: Partial<TStore>) => void;
};

export type Slide<TStore = any> = {
  fetch: (ctx: SlideContext<TStore>) => Promise<any> | Promise<any>[];
  onSuccess?: (ctx: SlideContext<TStore>) => void | boolean;
  onError?: (err: any, ctx: SlideContext<TStore>) => void;
};

export type Handler<TStore = any, TReturn = any> = (
  ctx: HandlerContext<TStore>
) => TReturn;

// Public API type - only expose what users should use
export type HubInstance<TStore = any, THandler = any> = {
  // Observable state
  state: {
    data: Record<number, any> | null;
    loading: boolean;
    error: any;
    done: boolean;
  };
  store: TStore | null;

  // Public methods
  fetch: (params?: FetchParams) => Promise<void> | undefined;
  cancel: () => void;
  cleanup: () => void;
  clearCache: () => void;

  // Handler methods
  handler: THandler;
};

export type FetchParams = {
  cacheTime?: number;
  [key: string]: any;
};

interface CacheEntry {
  data: Record<number, any>;
  timestamp: number;
}

export class SlideFetchInstance<TStore = any, THandler = any> {
  state = {
    data: null as Record<number, any> | null,
    loading: false,
    error: null as any,
    done: false,
  };

  store: TStore | null = null;

  // Internal properties - should not be used directly
  private slides: Slide<TStore>[];
  private handler?: Handler<TStore, THandler>;
  private handlerResult: THandler | undefined = undefined;
  private ms: number;
  private cancelSources: import("axios").CancelTokenSource[] = [];
  private debounceTimer?: any;
  private isDisposed = false;
  private alias: string;
  private cache = new Map<string, CacheEntry>();
  private pendingRequests = new Map<string, Promise<void>>();

  constructor(
    alias: string,
    slides: Slide<TStore>[],
    ms = 300,
    handler?: Handler<TStore, THandler>
  ) {
    this.alias = alias;
    this.slides = slides;
    this.ms = ms;
    this.handler = handler;

    makeObservable(this, {
      state: observable,
      store: observable,
      fetch: action,
      cancel: action,
      cleanup: action,
      syncStore: action,
    });

    // Initialize handler result if handler is provided
    if (this.handler) {
      this.updateHandlerResult();
    }
  }

  // Internal getter for handlerResult (used by Proxy)
  getHandlerResult(): THandler | undefined {
    return this.handlerResult;
  }

  // Internal method to check if slides exist
  hasSlides(): boolean {
    return this.slides.length > 0;
  }

  // Internal method to check if handler exists
  hasHandler(): boolean {
    return !!this.handler;
  }

  syncStore(value: Partial<TStore>) {
    if (
      this.store &&
      typeof this.store === "object" &&
      typeof value === "object"
    ) {
      this.store = { ...this.store, ...value } as TStore;
    } else {
      this.store = value as TStore;
    }
    // Update handler result when store changes
    if (this.handler) {
      this.updateHandlerResult();
    }
  }

  updateHandlerResult() {
    if (!this.handler) return;

    // Store handler reference to avoid 'this' issues
    const handlerFn = this.handler;
    const self = this;

    // Create a context getter that always returns fresh context
    const getContext = (): HandlerContext<TStore> => ({
      result: self.state.data?.[self.slides.length],
      store: self.store,
      params: {},
      allData: self.state.data || {},
      syncStore: self.syncStore.bind(self),
    });

    // Call handler with initial context to get the method definitions
    const handlerMethods = handlerFn(getContext());

    // Wrap each method to always use fresh context
    if (handlerMethods && typeof handlerMethods === "object") {
      const wrappedMethods: any = {};

      for (const key in handlerMethods) {
        const originalMethod = (handlerMethods as any)[key];

        if (typeof originalMethod === "function") {
          // Wrap the method to pass fresh context each time
          wrappedMethods[key] = (...args: any[]) => {
            const freshContext = getContext();
            // Re-generate handler methods with fresh context
            const freshMethods = handlerFn(freshContext) as any;
            // Call the specific method with fresh context
            const method = freshMethods[key];
            if (typeof method === "function") {
              return method(...args);
            }
          };
        } else {
          wrappedMethods[key] = originalMethod;
        }
      }

      this.handlerResult = wrappedMethods as THandler;
    } else {
      this.handlerResult = handlerMethods;
    }
  }

  updateHandler(newHandler: Handler<TStore, THandler>) {
    this.handler = newHandler;
    this.updateHandlerResult();
  }

  private createCancelToken(): import("axios").CancelToken {
    const source = axios.CancelToken.source();
    this.cancelSources.push(source);
    return source.token;
  }

  private cancelAllRequests(message?: string): void {
    this.cancelSources.forEach((source) =>
      source.cancel(message || "Request cancelled")
    );
    this.cancelSources = [];
  }

  private getCacheKey(params?: FetchParams): string {
    return `${this.alias}:${JSON.stringify(params || {})}`;
  }

  private getFromCache(
    cacheKey: string,
    cacheTime?: number
  ): CacheEntry | null {
    const cached = this.cache.get(cacheKey);
    if (!cached) return null;

    if (cacheTime && Date.now() - cached.timestamp > cacheTime) {
      this.cache.delete(cacheKey);
      return null;
    }

    return cached;
  }

  private setCache(cacheKey: string, data: Record<number, any>): void {
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now(),
    });
  }

  private async fetchWithRetry<T>(
    fetchFn: () => Promise<T>,
    maxRetries = 3
  ): Promise<T> {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await fetchFn();
      } catch (err) {
        // Don't retry if cancelled
        if (axios.isCancel(err)) throw err;

        // Last attempt - throw error
        if (attempt === maxRetries - 1) throw err;

        // Exponential backoff: 1s, 2s, 4s
        const delay = 1000 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
    throw new Error("Max retries exceeded");
  }

  fetch(params?: FetchParams) {
    if (this.isDisposed) return;
    const { cacheTime, ...otherParams } = params || {};
    const cacheKey = this.getCacheKey(params);

    if (cacheTime !== undefined && cacheTime > 0) {
      const cached = this.getFromCache(cacheKey, cacheTime);
      if (cached) {
        runInAction(() => {
          this.state.data = cached.data;
          this.state.done = true;
          this.state.loading = false;
        });
        return;
      }
    }

    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey);
    }

    this.cancelAllRequests("Canceled by new request");
    clearTimeout(this.debounceTimer);

    const currentCancelToken = this.createCancelToken();

    runInAction(() => {
      this.state.loading = true;
      this.state.error = null;
      this.state.done = false;
    });

    const requestPromise = new Promise<void>((resolve, reject) => {
      this.debounceTimer = setTimeout(async () => {
        try {
          if (this.isDisposed || currentCancelToken.reason) {
            resolve();
            return;
          }

          const allData: Record<number, any> = {};

          for (let i = 0; i < this.slides.length; i++) {
            if (this.isDisposed || currentCancelToken.reason) {
              resolve();
              return;
            }

            const s = this.slides[i];
            const ctx: SlideContext = {
              prevData: i ? allData[i] : undefined,
              allData,
              params: otherParams,
              cancelToken: currentCancelToken,
              syncStore: this.syncStore.bind(this),
              store: this.store,
            };

            const fetchResult = await this.fetchWithRetry(async () => {
              const result = s.fetch(ctx);
              return result;
            });

            let res: any;
            if (Array.isArray(fetchResult)) {
              res = await Promise.all(fetchResult);
            } else {
              res = fetchResult;
            }

            allData[i + 1] = res;

            const stop = s.onSuccess?.({ ...ctx, result: res });
            if (stop === false) break;
          }

          if (!this.isDisposed && !currentCancelToken.reason) {
            if (cacheTime !== undefined && cacheTime > 0) {
              this.setCache(cacheKey, allData);
            }

            runInAction(() => {
              this.state.data = allData;
              this.state.done = true;
              // Update handler result after successful fetch
              if (this.handler) {
                this.updateHandlerResult();
              }
            });
          }

          resolve();
        } catch (err) {
          if (!axios.isCancel(err) && !this.isDisposed) {
            const ctx: SlideContext = {
              prevData: null,
              allData: {},
              params: otherParams,
              cancelToken: currentCancelToken,
              syncStore: this.syncStore.bind(this),
              store: this.store,
            };
            this.slides[this.slides.length - 1]?.onError?.(err, ctx);
            runInAction(() => (this.state.error = err));
          }
          reject(err);
        } finally {
          if (!this.isDisposed) {
            runInAction(() => (this.state.loading = false));
          }
          this.pendingRequests.delete(cacheKey);
        }
      }, this.ms);
    });

    this.pendingRequests.set(cacheKey, requestPromise);

    return requestPromise;
  }

  cancel() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = undefined;
    this.cancelAllRequests("Manually canceled");
  }

  cleanup() {
    this.isDisposed = true;
    this.cancel();
    this.cancelAllRequests("Component disposed");

    // Clear caches
    this.cache.clear();
    this.pendingRequests.clear();

    runInAction(() => {
      this.state.data = null;
      this.state.error = null;
      this.store = null;
    });
  }

  clearCache() {
    this.cache.clear();
  }

  updateSlides(newSlides: Slide<TStore>[]) {
    if (this.isDisposed) return;
    this.slides = newSlides;
  }
}

export class HubStore {
  private map = new Map<string, SlideFetchInstance<any, any>>();
  private isDisposed = false;

  constructor() {
    makeObservable(this, {
      use: action,
      cleanup: action,
      dispose: action,
    });
  }

  use<TStore = any, THandler = any>(
    alias: string,
    slides?: Slide<TStore>[] | null,
    options?: {
      debounceMs?: number;
      handler?: Handler<TStore, THandler>;
    }
  ): HubInstance<TStore, THandler> {
    if (this.isDisposed) {
      throw new Error("Store has been disposed");
    }

    const normalizedSlides = slides ?? [];
    const debounceMs = options?.debounceMs;
    const handlerFn = options?.handler;

    let instance = this.map.get(alias) as
      | SlideFetchInstance<TStore, THandler>
      | undefined;

    if (!instance) {
      instance = new SlideFetchInstance<TStore, THandler>(
        alias,
        normalizedSlides,
        debounceMs,
        handlerFn
      );
      this.map.set(alias, instance);
    } else {
      const hasExistingSlides = instance.hasSlides();
      const hasNewSlides = normalizedSlides.length > 0;

      if (!hasExistingSlides && hasNewSlides) {
        instance.updateSlides(normalizedSlides);
      }

      // Update handler if provided
      if (handlerFn && !instance.hasHandler()) {
        instance.updateHandler(handlerFn);
      }
    }

    return new Proxy(instance as any, {
      get(target, prop) {
        if (prop === "handler") {
          return target.getHandlerResult();
        }
        // Get the property value
        const value = target[prop];
        // If it's a function, bind it to the target to preserve 'this'
        if (typeof value === "function") {
          return value.bind(target);
        }
        return value;
      },
    });
  }

  cleanup(alias: string) {
    const instance = this.map.get(alias);
    if (instance) {
      instance.cleanup();
      this.map.delete(alias);
    }
  }

  dispose() {
    this.isDisposed = true;
    this.map.forEach((instance) => {
      instance.cleanup();
    });
    this.map.clear();
  }

  clearAllCaches() {
    this.map.forEach((instance) => {
      instance.clearCache();
    });
  }

  getActiveAliases() {
    return Array.from(this.map.keys());
  }
}

let globalFetchStore: HubStore | null = null;

const initGlobalStore = (): HubStore => {
  if (!globalFetchStore) {
    globalFetchStore = new HubStore();

    // Auto cleanup on window unload
    if (typeof window !== "undefined") {
      window.addEventListener("beforeunload", () => {
        globalFetchStore?.dispose();
        globalFetchStore = null;
      });
    }
  }
  return globalFetchStore;
};

const hubStore = (): HubStore => {
  return initGlobalStore();
};

export const resetFetchStore = (): void => {
  if (globalFetchStore) {
    globalFetchStore.dispose();
    globalFetchStore = null;
  }
};

export const hub = hubStore();

export const mobXLogger = (...args: any[]) => {
  if (typeof process !== "undefined" && process.env.NODE_ENV !== "development")
    return;
};
