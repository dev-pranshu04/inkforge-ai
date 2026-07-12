import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Plus, MoreHorizontal, ShieldCheck, ShieldAlert, Star, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { db, type Project, deleteProjectCascade } from "@/lib/db";

export const Route = createFileRoute("/app/projects/")({
  head: () => ({ meta: [{ title: "Projects — InkForge AI" }] }),
  component: ProjectsPage,
});

const filters = ["All", "Recent", "Favourites", "Archived"] as const;

function ProjectsPage() {
  const [f, setF] = useState<(typeof filters)[number]>("All");
  const [projects, setProjects] = useState<Project[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  useEffect(() => {
    setProjects(db.projects.all().sort((a, b) => b.updatedAt - a.updatedAt));
  }, []);

  function refresh() {
    setProjects(db.projects.all().sort((a, b) => b.updatedAt - a.updatedAt));
  }

  function toggleFav(p: Project) {
    db.projects.save({ ...p, favourite: !p.favourite });
    refresh();
  }
  function toggleArchive(p: Project) {
    db.projects.save({ ...p, archived: !p.archived });
    refresh();
    setOpenMenu(null);
  }
  function remove(p: Project) {
    if (!confirm(`Delete "${p.title}"? This can't be undone.`)) return;
    deleteProjectCascade(p.id);
    refresh();
    setOpenMenu(null);
  }

  const visible = projects.filter((p) => {
    if (f === "Favourites") return !!p.favourite && !p.archived;
    if (f === "Archived") return !!p.archived;
    if (f === "Recent") return !p.archived && Date.now() - p.updatedAt < 1000 * 60 * 60 * 24 * 7;
    return !p.archived;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Create"
        title="Projects"
        description="Every story you're working on, from first premise to final page."
        actions={
          <Link to="/app/projects/new" className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" /> New project
          </Link>
        }
      />
      <div className="flex items-center gap-1 mb-6 border-b border-border">
        {filters.map((x) => (
          <button
            key={x}
            onClick={() => setF(x)}
            className={cn(
              "h-9 px-3 text-sm relative -mb-px border-b-2 transition-colors",
              f === x ? "border-vermilion text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >{x}</button>
        ))}
      </div>

      {visible.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No projects here yet. <Link to="/app/projects/new" className="text-vermilion underline">Create one</Link> to get started.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((p) => {
          const chapters = db.chapters.all().filter((c) => c.projectId === p.id);
          const latestReport = db.continuityReports
            .all()
            .filter((r) => r.projectId === p.id)
            .sort((a, b) => b.createdAt - a.createdAt)[0];
          const health = !latestReport ? "healthy" : latestReport.score >= 80 ? "healthy" : latestReport.score >= 55 ? "warning" : "critical";
          return (
            <div key={p.id} className="group relative block rounded-xl border border-border bg-surface overflow-hidden hover:border-vermilion transition">
              <Link to="/app/projects/$projectId" params={{ projectId: p.id }} className="block">
                <div className="aspect-[4/3] relative overflow-hidden bg-canvas">
                  {p.cover ? (
                    <img src={p.cover} alt="" className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500" />
                  ) : (
                    <div className="h-full w-full grid place-items-center font-serif text-4xl text-muted-foreground/40">{p.title[0]}</div>
                  )}
                  <div className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-background/85 backdrop-blur h-6 px-2 text-[10px] font-mono uppercase tracking-wider">
                    {p.format}
                  </div>
                  {health !== "healthy" && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 rounded-md bg-background/85 backdrop-blur h-6 px-2 text-[10px] font-mono text-gold">
                      <ShieldAlert className="h-3 w-3" /> continuity
                    </div>
                  )}
                  {health === "healthy" && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 rounded-md bg-background/85 backdrop-blur h-6 px-2 text-[10px] font-mono text-success">
                      <ShieldCheck className="h-3 w-3" /> clean
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-serif text-lg leading-tight truncate">{p.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{chapters.length} chapter{chapters.length === 1 ? "" : "s"}</div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                    <span>{p.status}</span>
                    <span className="tabular-nums">Edited {new Date(p.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
              <div className="absolute top-2 right-2 translate-y-8 opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
                <button onClick={() => toggleFav(p)} className="h-7 w-7 grid place-items-center rounded bg-background/85 backdrop-blur hover:bg-accent">
                  <Star className={cn("h-3.5 w-3.5", p.favourite ? "fill-vermilion text-vermilion" : "text-muted-foreground")} />
                </button>
                <button onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)} className="h-7 w-7 grid place-items-center rounded bg-background/85 backdrop-blur hover:bg-accent">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>
              {openMenu === p.id && (
                <div className="absolute top-10 right-2 z-10 rounded-md border border-border bg-popover shadow-lg py-1 text-sm min-w-[140px]">
                  <button onClick={() => toggleArchive(p)} className="w-full text-left px-3 py-1.5 hover:bg-accent">{p.archived ? "Unarchive" : "Archive"}</button>
                  <button onClick={() => remove(p)} className="w-full text-left px-3 py-1.5 hover:bg-accent text-destructive flex items-center gap-1.5"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
