import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useEffect, useState } from "react";
import { db, type ProjectAsset, type Project } from "@/lib/db";
import { Search } from "lucide-react";

export const Route = createFileRoute("/app/library")({
  head: () => ({ meta: [{ title: "Library — InkForge AI" }] }),
  component: Library,
});

function Library() {
  const [items, setItems] = useState<(ProjectAsset & { projectTitle: string })[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const projects = db.projects.all();
    const byId = new Map<string, Project>(projects.map((p) => [p.id, p]));
    const uploads = db.assets.all().map((a) => ({ ...a, projectTitle: byId.get(a.projectId)?.title ?? "Unknown project" }));
    const portraits = db.characters.all().filter((c) => c.portrait).map((c) => ({
      id: `char-${c.id}`, projectId: c.projectId, name: c.name, category: "Character" as const, image: c.portrait!, createdAt: c.createdAt,
      projectTitle: byId.get(c.projectId)?.title ?? "Unknown project",
    }));
    setItems([...portraits, ...uploads]);
  }, []);

  const filtered = items.filter((i) => i.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader eyebrow="Create" title="Library" description="Every asset across all your projects, searchable in one place." />
      <div className="flex items-center h-9 px-2 rounded-md border border-border w-64 mb-5">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 bg-transparent flex-1 text-sm focus:outline-none" placeholder="Search assets" />
      </div>
      {filtered.length === 0 && <p className="text-sm text-muted-foreground">No assets yet. Upload some from a project's Assets page.</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {filtered.map((it) => (
          <Link key={it.id} to="/app/projects/$projectId/assets" params={{ projectId: it.projectId }} className="group rounded-md border border-border overflow-hidden bg-paper text-left">
            <div className="aspect-square overflow-hidden"><img src={it.image} alt="" className="h-full w-full object-cover" /></div>
            <div className="p-2 bg-surface border-t border-border">
              <div className="text-[11px] truncate">{it.name}</div>
              <div className="text-[10px] font-mono uppercase text-muted-foreground truncate">{it.projectTitle}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
