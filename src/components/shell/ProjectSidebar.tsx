import { Link, useRouterState, useParams } from "@tanstack/react-router";
import { ChevronLeft, BookOpen, Users, Globe, Clock, Layers, LayoutGrid, Palette, ShieldCheck, Package, History, Download, Settings, Home } from "lucide-react";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

const groups = [
  {
    label: null,
    items: [{ to: "", label: "Overview", icon: Home }],
  },
  {
    label: "Story",
    items: [
      { to: "story", label: "Story Bible", icon: BookOpen },
      { to: "characters", label: "Characters", icon: Users },
      { to: "world", label: "World", icon: Globe },
      { to: "timeline", label: "Timeline", icon: Clock },
    ],
  },
  {
    label: "Production",
    items: [
      { to: "chapters", label: "Chapters", icon: Layers },
      { to: "storyboard", label: "Storyboard", icon: LayoutGrid },
      { to: "studio", label: "Studio", icon: Palette },
      { to: "continuity", label: "Continuity", icon: ShieldCheck },
      { to: "assets", label: "Assets", icon: Package },
    ],
  },
  {
    label: "Project",
    items: [
      { to: "versions", label: "Versions", icon: History },
      { to: "export", label: "Export", icon: Download },
      { to: "settings", label: "Settings", icon: Settings },
    ],
  },
] as const;

export function ProjectSidebar() {
  const { projectId } = useParams({ strict: false }) as { projectId?: string };
  const path = useRouterState({ select: (s) => s.location.pathname });
  // IMPORTANT: this must read the *real* project for the current route.
  // It previously fell back to a hardcoded mock project when the id wasn't
  // found in static demo data, which silently redirected every real
  // project's sidebar into the demo project. Never fall back to a
  // different project's id here.
  const project = projectId ? db.projects.get(projectId) : undefined;
  const base = projectId ? `/app/projects/${projectId}` : "/app/projects";
  const chapters = projectId ? db.chapters.all().filter((c) => c.projectId === projectId) : [];

  return (
    <aside className="w-[248px] shrink-0 flex flex-col border-r border-border bg-sidebar text-sidebar-foreground">
      <div className="px-3 py-3 border-b border-sidebar-border">
        <Link to="/app/projects" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-3.5 w-3.5" /> All projects
        </Link>
        {project && (
          <div className="mt-3 flex items-center gap-3">
            {project.cover ? (
              <img src={project.cover} alt="" className="h-11 w-11 rounded-md object-cover ring-1 ring-border" />
            ) : (
              <div className="h-11 w-11 rounded-md bg-canvas grid place-items-center font-serif text-lg text-muted-foreground/50 ring-1 ring-border">{project.title[0]}</div>
            )}
            <div className="min-w-0">
              <div className="font-serif text-[15px] leading-tight truncate">{project.title}</div>
              <div className="text-[11px] text-muted-foreground truncate">
                {project.format} · {chapters.length} chapter{chapters.length === 1 ? "" : "s"}
              </div>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-2">
        {groups.map((g, i) => (
          <div key={i} className="mb-2">
            {g.label && (
              <div className="px-4 py-1 text-[10px] font-mono uppercase tracking-[0.14em] text-muted-foreground">
                {g.label}
              </div>
            )}
            <ul className="px-2 space-y-0.5">
              {g.items.map((it) => {
                const to = it.to ? `${base}/${it.to}` : base;
                const active = path === to;
                const Icon = it.icon;
                return (
                  <li key={it.label}>
                    <Link
                      to={to}
                      className={cn(
                        "group relative flex items-center gap-3 px-2.5 h-9 rounded-md text-sm transition-colors",
                        active ? "bg-sidebar-accent text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
                      )}
                    >
                      {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-r bg-vermilion" />}
                      <Icon className="h-4 w-4" />
                      <span className="truncate">{it.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
