import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useState } from "react";
import { db } from "@/lib/db";
import { Search as SearchIcon, FileText, User, BookOpen } from "lucide-react";

export const Route = createFileRoute("/app/search")({
  head: () => ({ meta: [{ title: "Search — InkForge AI" }] }),
  component: SearchPage,
});

function SearchPage() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const projects = query ? db.projects.all().filter((p) => p.title.toLowerCase().includes(query) || p.premise.toLowerCase().includes(query)) : [];
  const characters = query ? db.characters.all().filter((c) => c.name.toLowerCase().includes(query) || c.role.toLowerCase().includes(query)) : [];
  const courses = query ? [] as never[] : [];

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <PageHeader eyebrow="Find" title="Search" description="Projects and characters, across everything you've made." />
      <div className="flex items-center h-11 px-3 rounded-md border border-border mb-6">
        <SearchIcon className="h-4 w-4 text-muted-foreground" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} className="ml-2 bg-transparent flex-1 text-sm focus:outline-none" placeholder="Search projects, characters…" />
      </div>

      {!query && <p className="text-sm text-muted-foreground">Start typing to search.</p>}

      {query && projects.length === 0 && characters.length === 0 && (
        <p className="text-sm text-muted-foreground">No results for "{q}".</p>
      )}

      {projects.length > 0 && (
        <div className="mb-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Projects</div>
          <div className="space-y-2">
            {projects.map((p) => (
              <Link key={p.id} to="/app/projects/$projectId" params={{ projectId: p.id }} className="flex items-center gap-3 p-3 rounded-md border border-border hover:border-vermilion transition">
                <FileText className="h-4 w-4 text-vermilion" />
                <div><div className="text-sm">{p.title}</div><div className="text-xs text-muted-foreground">{p.format}</div></div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {characters.length > 0 && (
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Characters</div>
          <div className="space-y-2">
            {characters.map((c) => (
              <Link key={c.id} to="/app/projects/$projectId/characters" params={{ projectId: c.projectId }} className="flex items-center gap-3 p-3 rounded-md border border-border hover:border-vermilion transition">
                <User className="h-4 w-4 text-vermilion" />
                <div><div className="text-sm">{c.name}</div><div className="text-xs text-muted-foreground">{c.role}</div></div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
