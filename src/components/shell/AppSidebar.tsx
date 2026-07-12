import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home, FolderKanban, Palette, Library, GraduationCap, Dumbbell, TrendingUp,
  Trophy, Bell, HelpCircle, Settings, ChevronsLeft, ChevronsRight, User, Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

const nav = [
  { section: null, items: [{ to: "/app", label: "Home", icon: Home, exact: true }] },
  {
    section: "Create",
    items: [
      { to: "/app/projects", label: "Projects", icon: FolderKanban },
      { to: "/app/projects", label: "Studio", icon: Palette },
      { to: "/app/library", label: "Library", icon: Library },
    ],
  },
  {
    section: "Learn",
    items: [
      { to: "/app/learn", label: "Learning Path", icon: GraduationCap },
      { to: "/app/learn/practice", label: "Practice", icon: Dumbbell },
      { to: "/app/learn/progress", label: "Progress", icon: TrendingUp },
    ],
  },
  {
    section: "More",
    items: [
      { to: "/app/challenges", label: "Challenges", icon: Trophy },
      { to: "/app/notifications", label: "Notifications", icon: Bell },
    ],
  },
] as const;

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside
      className={cn(
        "flex flex-col shrink-0 border-r border-border bg-sidebar text-sidebar-foreground transition-[width] duration-200",
        collapsed ? "w-[68px]" : "w-[232px]"
      )}
    >
      <div className="h-14 flex items-center px-3 border-b border-sidebar-border">
        <Link to="/app" className="flex items-center">
          <Logo showWord={!collapsed} />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        {nav.map((group, i) => (
          <div key={i} className="mb-3">
            {group.section && !collapsed && (
              <div className="px-4 py-1 text-[10px] font-mono uppercase tracking-[0.14em] text-muted-foreground">
                {group.section}
              </div>
            )}
            <ul className="px-2 space-y-0.5">
              {group.items.map((it) => {
                const exact = "exact" in it && it.exact;
                const active = exact ? path === it.to : path === it.to || path.startsWith(it.to + "/");
                const Icon = it.icon;
                return (
                  <li key={it.to}>
                    <Link
                      to={it.to}
                      className={cn(
                        "group flex items-center gap-3 px-2.5 h-9 rounded-md text-sm transition-colors relative",
                        active
                          ? "bg-sidebar-accent text-foreground"
                          : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
                      )}
                      title={collapsed ? it.label : undefined}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-r bg-vermilion" />
                      )}
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{it.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-2 space-y-1">
        {!collapsed && (
          <div className="px-2 py-2 rounded-md bg-sidebar-accent/50">
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-vermilion" />
              <span className="font-mono tabular-nums">AI usage</span>
            </div>
            <div className="mt-2 h-1 rounded-full bg-background overflow-hidden">
              <div className="h-full w-[42%] bg-vermilion" />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground font-mono tabular-nums">
              <span>420</span><span>/ 1000</span>
            </div>
          </div>
        )}
        <button
          className="flex w-full items-center gap-3 px-2.5 h-9 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
        >
          <HelpCircle className="h-4 w-4" />{!collapsed && "Help"}
        </button>
        <Link
          to="/app/settings"
          className="flex items-center gap-3 px-2.5 h-9 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
        >
          <Settings className="h-4 w-4" />{!collapsed && "Settings"}
        </Link>
        <Link
          to="/app/profile"
          className="flex items-center gap-3 px-2.5 h-9 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
        >
          <User className="h-4 w-4" />{!collapsed && "Profile"}
        </Link>
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="flex w-full items-center gap-3 px-2.5 h-8 rounded-md text-xs text-muted-foreground hover:text-foreground"
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          {!collapsed && "Collapse"}
        </button>
      </div>
    </aside>
  );
}
