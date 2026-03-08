import { useNavigate, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { id: "home",     path: "/",          icon: "⌂",  label: "ホーム" },
  { id: "practice", path: "/practice",  icon: ">_", label: "コマンド学習" },
  { id: "history",  path: "/history",   icon: "≡",  label: "学習履歴" },
  { id: "tasks",    path: "/tasks",     icon: "☑",  label: "タスク管理" },
  { id: "questions", path: "/questions", icon: "✎", label: "問題管理" },
  { id: "profile",   path: "/profile",  icon: "○", label: "プロフィール" },
  { id: "settings",  path: "/settings", icon: "⚙", label: "設定" },
] as const;

export function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="w-60 bg-app-sidebar border-r border-app-border flex flex-col fixed top-0 left-0 bottom-0 z-50">
      {/* ロゴ */}
      <div className="px-5 pt-6 pb-5 border-b border-app-border">
        <div className="font-mono text-xl font-bold tracking-widest text-accent">
          LinuC<span className="text-success">Lab</span>
        </div>
        <div className="text-xs text-text-dim mt-0.5">Terminal Learning Platform</div>
      </div>

      {/* ナビゲーション */}
      <div className="flex-1 pt-3">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.path === "/"
              ? pathname === "/"
              : pathname === item.path || pathname.startsWith(item.path + "/");
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={[
                "w-full flex items-center gap-3 px-5 py-3 text-sm transition-all duration-200",
                "border-l-[3px] text-left",
                isActive
                  ? "font-semibold text-accent bg-accent/10 border-accent"
                  : "font-normal text-text-dim bg-transparent border-transparent hover:text-text hover:bg-white/5",
              ].join(" ")}
            >
              <span className="font-mono text-base w-4 text-center">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ログアウト */}
      <div className="px-5 py-4 border-t border-app-border text-sm text-text-dim">
        <button
          className="flex items-center gap-2 hover:text-danger transition-colors duration-200"
          onClick={() => {/* TODO: ログアウト処理 */}}
        >
          <span>⏻</span>
          <span>ログアウト</span>
        </button>
      </div>
    </nav>
  );
}
