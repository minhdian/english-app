import type { JSX } from "react";
import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./core/auth/AuthContext";
import { ProtectedRoute } from "./core/auth/ProtectedRoute";
import type { ZPRoute } from "./core/routes/model";
import { convertRouteDynamic } from "./core/routes/util";
import { routes } from "./routes";

export const AppRoutes = () => {
  const dataMenu: ZPRoute[] = convertRouteDynamic(routes);
  const hashRouter = false;

  const RenderRoute = () => (
    <Routes>
      {dataMenu.map((routeItem: ZPRoute, index: number): JSX.Element | null => {
        if (!routeItem.element) return null;
        return (
          <Route
            key={index}
            path={routeItem.path}
            element={
              <ProtectedRoute
                element={routeItem.element}
                isPublic={routeItem.isPublic}
                layout={routeItem.layout}
              />
            }
          />
        );
      })}
    </Routes>
  );

  const RouterWrapper = hashRouter ? HashRouter : BrowserRouter;

  return (
    <AuthProvider>
      <RouterWrapper>
        <RenderRoute />
      </RouterWrapper>
    </AuthProvider>
  );
};
