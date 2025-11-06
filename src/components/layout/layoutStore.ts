import { makeAutoObservable, autorun } from "mobx";

export type LayoutPart = "activity" | "left" | "right" | "footer";

type Snapshot = {
  activityWidth: number;
  leftWidth: number;
  rightWidth: number;
  footerHeight: number;
  showActivity: boolean;
  showLeft: boolean;
  showRight: boolean;
  showFooter: boolean;
};

const STORAGE_KEY = "resizable_layout_state_v1";

const DEFAULTS = {
  activityWidth: 100,
  leftWidth: 260,
  rightWidth: 320,
  footerHeight: 220,
};

const isBrowser = typeof window !== "undefined" && typeof localStorage !== "undefined";

export class LayoutStore {
  activityWidth = DEFAULTS.activityWidth;
  leftWidth = DEFAULTS.leftWidth;
  rightWidth = DEFAULTS.rightWidth;
  footerHeight = DEFAULTS.footerHeight;

  showActivity = true;
  showLeft = true;
  showRight = true;
  showFooter = false;

  // last non-zero sizes to restore when toggling on
  private _prevLeftWidth = DEFAULTS.leftWidth;
  private _prevRightWidth = DEFAULTS.rightWidth;
  private _prevFooterHeight = DEFAULTS.footerHeight;

  constructor() {
    makeAutoObservable(this);
    this.hydrate();

    if (isBrowser) {
      autorun(() => {
        const snapshot: Snapshot = {
          activityWidth: this.activityWidth,
          leftWidth: this.leftWidth,
          rightWidth: this.rightWidth,
          footerHeight: this.footerHeight,
          showActivity: this.showActivity,
          showLeft: this.showLeft,
          showRight: this.showRight,
          showFooter: this.showFooter,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
        } catch {}
      });
    }
  }

  private hydrate() {
    if (!isBrowser) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Partial<Snapshot>;
      if (typeof data.activityWidth === "number") {
        this.activityWidth = data.activityWidth >= 50 ? 100 : 0; // snap
      }
      if (typeof data.leftWidth === "number") this.leftWidth = Math.max(0, data.leftWidth);
      if (typeof data.rightWidth === "number") this.rightWidth = Math.max(0, data.rightWidth);
      if (typeof data.footerHeight === "number") this.footerHeight = Math.max(0, data.footerHeight);

      if (typeof data.showActivity === "boolean") this.showActivity = data.showActivity;
      else this.showActivity = this.activityWidth > 0;

      if (typeof data.showLeft === "boolean") this.showLeft = data.showLeft;
      else this.showLeft = this.leftWidth > 0;

      if (typeof data.showRight === "boolean") this.showRight = data.showRight;
      else this.showRight = this.rightWidth > 0;

      if (typeof data.showFooter === "boolean") this.showFooter = data.showFooter;
      else this.showFooter = this.footerHeight > 0;

      // keep previous sizes sensible
      if (this.leftWidth > 0) this._prevLeftWidth = this.leftWidth;
      if (this.rightWidth > 0) this._prevRightWidth = this.rightWidth;
      if (this.footerHeight > 0) this._prevFooterHeight = this.footerHeight;
    } catch {}
  }

  setSize(type: LayoutPart, size: number) {
    if (type === "activity") {
      const snapped = size >= DEFAULTS.activityWidth / 2 ? 100 : 0;
      this.activityWidth = snapped;
      this.showActivity = snapped > 0;
      return;
    }

    if (type === "left") {
      const v = Math.max(0, Math.round(size));
      if (v > 0) this._prevLeftWidth = v;
      this.leftWidth = v;
      this.showLeft = v > 0;
      return;
    }

    if (type === "right") {
      const v = Math.max(0, Math.round(size));
      if (v > 0) this._prevRightWidth = v;
      this.rightWidth = v;
      this.showRight = v > 0;
      return;
    }

    if (type === "footer") {
      const v = Math.max(0, Math.round(size));
      if (v > 0) this._prevFooterHeight = v;
      this.footerHeight = v;
      this.showFooter = v > 0;
      return;
    }
  }

  togglePart(type: LayoutPart) {
    if (type === "activity") {
      const visible = this.showActivity && this.activityWidth > 0;
      this.activityWidth = visible ? 0 : DEFAULTS.activityWidth;
      this.showActivity = !visible;
      return;
    }
    if (type === "left") {
      if (this.showLeft && this.leftWidth > 0) {
        this._prevLeftWidth = this.leftWidth || this._prevLeftWidth;
        this.leftWidth = 0;
        this.showLeft = false;
      } else {
        this.leftWidth = this._prevLeftWidth || DEFAULTS.leftWidth;
        this.showLeft = true;
      }
      return;
    }
    if (type === "right") {
      if (this.showRight && this.rightWidth > 0) {
        this._prevRightWidth = this.rightWidth || this._prevRightWidth;
        this.rightWidth = 0;
        this.showRight = false;
      } else {
        this.rightWidth = this._prevRightWidth || DEFAULTS.rightWidth;
        this.showRight = true;
      }
      return;
    }
    if (type === "footer") {
      if (this.showFooter && this.footerHeight > 0) {
        this._prevFooterHeight = this.footerHeight || this._prevFooterHeight;
        this.footerHeight = 0;
        this.showFooter = false;
      } else {
        this.footerHeight = this._prevFooterHeight || DEFAULTS.footerHeight;
        this.showFooter = true;
      }
      return;
    }
  }

  resetSize(type: Exclude<LayoutPart, "activity">) {
    if (type === "left") {
      this.leftWidth = DEFAULTS.leftWidth;
      this._prevLeftWidth = DEFAULTS.leftWidth;
      this.showLeft = this.leftWidth > 0;
      return;
    }
    if (type === "right") {
      this.rightWidth = DEFAULTS.rightWidth;
      this._prevRightWidth = DEFAULTS.rightWidth;
      this.showRight = this.rightWidth > 0;
      return;
    }
    if (type === "footer") {
      this.footerHeight = DEFAULTS.footerHeight;
      this._prevFooterHeight = DEFAULTS.footerHeight;
      this.showFooter = this.footerHeight > 0;
      return;
    }
  }
}

export const layoutStore = new LayoutStore();
export const DEFAULT_SIZES = DEFAULTS;
