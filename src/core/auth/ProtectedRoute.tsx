import type { ComponentType, ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

interface ProtectedRouteProps {
  element: ComponentType | null;
  isPublic?: boolean;
  layout?: ComponentType<{ children: ReactNode }> | null;
}

export const ProtectedRoute = ({
  element: Element,
  isPublic,
  layout: Layout,
}: ProtectedRouteProps) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // If route is private and user not authenticated -> redirect
  if (!isPublic && !isAuthenticated) {
    return (
      <Navigate to="/login" replace state={{ returnUrl: location.pathname }} />
    );
  }

  // Render element component
  const elementNode = Element ? <Element /> : null;

  // Auto-wrap with Layout component if provided
  const content = Layout ? <Layout>{elementNode}</Layout> : elementNode;
  return <>{content}</>;
};
