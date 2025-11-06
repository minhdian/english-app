import { ResizableLayout2 } from "@/components/layout2/ResizableLayout2";
import { createLayoutHub } from "@/components/layout2/hubs/layoutHub";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/core/auth/AuthContext";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Create layout hub for login page
const loginLayoutHub = createLayoutHub("login-layout");

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnUrl = (location.state as any)?.returnUrl || "/home";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const ok = await login(username, password);
    setLoading(false);
    if (!ok) {
      setError("Đăng nhập thất bại. Vui lòng kiểm tra thông tin.");
      return;
    }
    navigate(returnUrl, { replace: true });
  };

  return (
    <ResizableLayout2
      layoutHub={loginLayoutHub}
      storageKey="login-layout"
      config={{
        activity: {
          id: "activity",
          defaultSize: 48,
          visible: false,
          minSize: 0,
          maxSize: 48,
          snapToEdges: true, // Only allow 0 (collapsed) or 48 (expanded)
        },
        left: { id: "left", defaultSize: 260, visible: false },
        right: { id: "right", defaultSize: 320, visible: false },
        footer: { id: "footer", defaultSize: 220, visible: false },
      }}
      rightContent={<div className="p-4">Right Sidebar Content OK</div>}
      showHeader={true}
      showStatusBar={true}
      headerTitle="English Learning App - Login"
      statusBarProps={{
        branch: "main",
        errors: 0,
        warnings: 0,
        line: 1,
        column: 1,
        language: "TypeScript",
        encoding: "UTF-8",
      }}
    >
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="w-full max-w-md rounded-lg border bg-white p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Đăng nhập</h2>
            <p className="mt-1 text-sm text-gray-600">
              Nhập thông tin đăng nhập của bạn để tiếp tục
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="username" className="block text-sm font-medium">
                Tên đăng nhập
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setUsername(e.target.value)
                }
                placeholder="Nhập tên đăng nhập"
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium">
                Mật khẩu
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setPassword(e.target.value)
                }
                placeholder="Nhập mật khẩu"
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </form>
        </div>
      </div>
    </ResizableLayout2>
  );
};
