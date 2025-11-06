import type { ComponentType, ReactNode } from "react";

export type ZPRoute = {
  id?: string;
  label: string;
  path: string;
  /** Component to render for this route (not JSX, just the component) */
  element?: ComponentType | null;
  /** Nested child routes */
  children?: ZPRoute[];
  /** Arbitrary extra data */
  data?: Record<string, any>;
  /** Color metadata (used in menu) */
  color?: string;
  /** Mark route public so it skips auth guard. If omitted -> private */
  isPublic?: boolean;
  /** Optional layout component - will auto-wrap element as children */
  layout?: ComponentType<{ children: ReactNode }> | null;
};
export interface TreeViewItemCustom {
  id: string;
  label: string;
  color?: string;
  hasElement?: boolean;
  path?: string;
  data?: any;
  children?: TreeViewItemCustom[];
  /** Public flag propagated for menu logic (optional) */
  isPublic?: boolean;
}
