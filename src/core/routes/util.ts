import type { ComponentType } from "react";
import type { TreeViewItemCustom, ZPRoute } from "./model";

//#region FOR RENDER MENU ========/
export const convertRoutesToTreeView = (
  routes: ZPRoute[],
  parentId: string = ""
): TreeViewItemCustom[] => {
  return routes
    .filter((route) => route.label !== undefined)
    .map((route) => {
      const { label, path, children, data, color, isPublic } = route;
      const pathAlias = path?.slice(0, 1) === "/" ? path : `/${path}`;
      const pathItem = parentId !== "/" ? parentId + pathAlias : pathAlias;

      const treeViewItem: TreeViewItemCustom = {
        id: btoa(label),
        label,
        color,
        data,
        hasElement: !isNil(route.element),
        path: pathItem,
        isPublic: isPublic === true,
      };

      if (children) {
        treeViewItem.children = convertRoutesToTreeView(children, pathItem);
      }
      return treeViewItem;
    });
};
//#endregion FOR RENDER MENU =====/

//#region FOR RENDER ROUTE ========/
const recursive = (
  arrChild: ZPRoute[],
  baseUrl: string,
  actionRoute: ZPRoute[]
) => {
  if (arrChild.length === 0) return;
  arrChild.forEach((item: ZPRoute) => {
    const path =
      baseUrl.slice(-1) === "/"
        ? `${baseUrl}${item.path}`
        : `${baseUrl}/${item.path}`;
    if (item.element) {
      actionRoute.push({
        path,
        element: item.element,
        id: btoa(item.label),
        label: item.label,
        color: item?.color,
        data: item?.data,
        isPublic: item?.isPublic === true,
        layout: item?.layout ?? null,
      });
    }
    if (item.children) {
      recursive(item.children, path, actionRoute);
    }
  });
};

export const convertRouteDynamic = (arr: ZPRoute[]): ZPRoute[] => {
  return arr.flatMap((item: ZPRoute) => {
    const actionRoute: Array<ZPRoute> = [];
    const pathItem =
      item.path.slice(0, 1) === "/" ? item.path : `/${item.path}`;
    actionRoute.push({
      path: pathItem,
      element: item.element,
      id: btoa(item.label),
      label: item.label,
      color: item?.color,
      data: item?.data,
      isPublic: item?.isPublic === true,
      layout: item?.layout ?? null,
    });
    if (Array.isArray(item.children)) {
      recursive(item.children, pathItem, actionRoute);
    }
    return actionRoute;
  });
};
//#endregion FOR RENDER ROUTE =====/

export const findDeepRouteItemById = (
  items: TreeViewItemCustom[],
  id: string
): TreeViewItemCustom | undefined => {
  return items.reduce<TreeViewItemCustom | undefined>((found, item) => {
    if (found) return found;
    if (item.id === id) return item;
    if (item.children)
      return findDeepRouteItemById(item.children as TreeViewItemCustom[], id);
    return undefined;
  }, undefined);
};

function isNil(element: ComponentType | null | undefined): boolean {
  return element === null || element === undefined;
}
