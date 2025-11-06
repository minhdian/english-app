import type { ReactNode } from "react";

export const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div style={{ padding: 16 }}>
      <header
        style={{
          marginBottom: 12,
          borderBottom: "1px solid #ddd",
          paddingBottom: 8,
        }}
      >
        <h2>Dashboard</h2>
      </header>
      <main>{children}</main>
    </div>
  );
};
