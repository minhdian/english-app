import { Login } from "@/app/auth/login";
import { Home } from "@/app/study-english/home";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import type { ZPRoute } from "@/core/routes/model";

export const appRoutes: ZPRoute = {
  label: "Root",
  path: "/",
  element: Home,
  layout: DashboardLayout,
  children: [
    {
      label: "Home",
      path: "home",
      color: "green",
      element: Home,
      layout: DashboardLayout,
      isPublic: true,
    },
    {
      label: "Login",
      path: "login",
      element: Login,
      isPublic: true,
    },
  ],
};
