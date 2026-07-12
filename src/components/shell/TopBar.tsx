import { useRouterState, useNavigate, Link } from "@tanstack/react-router";
import { Search, Command, Bell, CircleDot } from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";

export function TopBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const crumbs = pathname.split("/").filter(Boolean);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setUnread(db.notifications.all().filter((n) => !n.read).length);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        navigate({ to: "/app/search" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  return (
    <header className="h-14 shrink-0 border-b border-border bg-surface/70 backdrop-blur flex items-center px-4 gap-4">
      <nav className="min-w-0 flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-border">/</span>}
            <span className={i === crumbs.length - 1 ? "text-foreground" : ""}>{c}</span>
          </span>
        ))}
      </nav>
      <div className="flex-1" />
      <button
        onClick={() => navigate({ to: "/app/search" })}
        className="hidden md:flex items-center gap-2 h-8 px-2.5 rounded-md border border-border bg-background text-xs text-muted-foreground hover:text-foreground"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Search…</span>
        <kbd className="ml-4 inline-flex items-center gap-0.5 font-mono text-[10px] text-muted-foreground/80">
          <Command className="h-3 w-3" />K
        </kbd>
      </button>
      <span className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
        <CircleDot className="h-3 w-3 text-success" /> Autosaved
      </span>
      <Link to="/app/notifications" className="relative h-8 w-8 grid place-items-center rounded-md hover:bg-accent text-muted-foreground hover:text-foreground">
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 h-3.5 min-w-3.5 px-0.5 rounded-full bg-vermilion text-vermilion-foreground text-[9px] font-bold grid place-items-center">{unread > 9 ? "9+" : unread}</span>
        )}
      </Link>
      <Link to="/app/profile" className="h-7 w-7 rounded-full bg-vermilion/90 text-vermilion-foreground text-[11px] font-semibold grid place-items-center">
        You
      </Link>
    </header>
  );
}
