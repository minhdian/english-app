# Route Layout Guide

## ✨ Cách khai báo đồng nhất: Element & Layout đều truyền Component

### ❌ Trước đây (không đồng bộ):

```tsx
{
  label: "Home",
  path: "home",
  element: <Home />,        // ❌ JSX element
  layout: DashboardLayout,  // ❌ Component type (khác nhau!)
}
```

### ✅ Bây giờ (đồng nhất):

```tsx
{
  label: "Home",
  path: "home",
  element: Home,            // ✅ Component
  layout: DashboardLayout,  // ✅ Component (giống nhau!)
}
```

## 🎯 Cách hoạt động

Cả `element` và `layout` đều là **ComponentType**. Hệ thống tự động:

1. Render `element` thành component: `<Element />`
2. Nếu có `layout`, wrap element vào: `<Layout><Element /></Layout>`

```tsx
// ProtectedRoute tự động thực hiện:
const elementNode = Element ? <Element /> : null;
const content = Layout ? <Layout>{elementNode}</Layout> : elementNode;
```

## 📝 Ví dụ đầy đủ

### 1. Tạo Layout Component

```tsx
// src/components/layouts/DashboardLayout.tsx
export const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="dashboard">
      <header>Dashboard Header</header>
      <main>{children}</main>
    </div>
  );
};
```

### 2. Sử dụng trong Router Config

```tsx
// src/app/router.tsx
import { Home } from "@/app/study-english/home";
import { Login } from "@/app/auth/login";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";

export const appRoutes: ZPRoute = {
  label: "Root",
  path: "/",
  element: Home, // ✅ Component (không phải <Home />)
  layout: DashboardLayout, // ✅ Component
  children: [
    {
      label: "Home",
      path: "home",
      element: Home, // ✅ Đồng nhất
      layout: DashboardLayout,
    },
    {
      label: "Login",
      path: "login",
      element: Login, // ✅ Đồng nhất
      isPublic: true,
      // Không cần layout
    },
  ],
};
```

## 🔐 Kết hợp với Private Routes

- **Default**: Tất cả routes là **private** (cần authentication)
- **Public**: Thêm `isPublic: true`
- **Layout**: Tự động wrap nếu có `layout` component

```tsx
{
  label: "Protected Page",
  path: "protected",
  element: ProtectedPage,      // Component
  layout: DashboardLayout,     // Component
  // isPublic không khai báo = private
}

{
  label: "Public Page",
  path: "about",
  element: About,              // Component
  isPublic: true,
  // Không cần authentication
}
```

## 🚀 Lợi ích

1. ✅ **Consistent**: `element` và `layout` cùng cách khai báo (component)
2. ✅ **DRY**: Không cần duplicate element trong layout
3. ✅ **Type-safe**: TypeScript check đúng `ComponentType`
4. ✅ **Reusable**: Một layout component dùng cho nhiều routes
5. ✅ **Clean**: Code ngắn gọn, dễ maintain
6. ✅ **Flexible**: Có thể không dùng layout cho route nào đó

## 📦 Type Definition

```tsx
import type { ComponentType, ReactNode } from "react";

type ZPRoute = {
  label: string;
  path: string;
  element?: ComponentType | null; // Component type
  layout?: ComponentType<{ children: ReactNode }> | null; // Component type
  isPublic?: boolean;
  children?: ZPRoute[];
  // ... other props
};
```

## 🔄 So sánh trước/sau

| Aspect        | Trước                         | Sau                           |
| ------------- | ----------------------------- | ----------------------------- |
| **element**   | `<Home />` (JSX)              | `Home` (Component)            |
| **layout**    | `DashboardLayout` (Component) | `DashboardLayout` (Component) |
| **Đồng nhất** | ❌ Khác nhau                  | ✅ Giống nhau                 |
| **Render**    | Pre-rendered                  | Render on demand              |
