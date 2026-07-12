import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { db, uid, type Chapter, type Scene } from "@/lib/db";

export const Route = createFileRoute("/app/projects/$projectId/chapters")({
  head: () => ({ meta: [{ title: "Chapters — InkForge AI" }] }),
  component: Chapters,
});

function Chapters() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/chapters" });
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);

  function refresh() {
    setChapters(db.chapters.all().filter((c) => c.projectId === projectId).sort((a, b) => a.n - b.n));
    setScenes(db.scenes.all().filter((s) => s.projectId === projectId));
  }
  useEffect(refresh, [projectId]);

  function addChapter() {
    const n = chapters.length ? Math.max(...chapters.map((c) => c.n)) + 1 : 1;
    db.chapters.save({ id: uid("ch"), projectId, n, title: "New chapter", status: "Draft", createdAt: Date.now() });
    refresh();
  }
  function removeChapter(id: string) {
    if (!confirm("Delete this chapter? Its scenes will remain but become unassigned.")) return;
    db.chapters.remove(id);
    refresh();
  }
  function addScene(chapterId: string) {
    db.scenes.save({ id: uid("sc"), projectId, chapterId, title: "New scene", location: "", emotionalGoal: "", brief: "" });
    refresh();
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Production"
        title="Chapters"
        description="Every chapter's scene breakdown and production state."
        actions={<button onClick={addChapter} className="h-9 px-3 rounded-md border border-border text-sm inline-flex items-center gap-1.5"><Plus className="h-4 w-4" /> New chapter</button>}
      />
      <div className="space-y-4">
        {chapters.map((c) => {
          const chapterScenes = scenes.filter((s) => s.chapterId === c.id);
          return (
            <div key={c.id} className="rounded-xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-vermilion">
                    <span>Chapter {String(c.n).padStart(2, "0")}</span>
                    <select value={c.status} onChange={(e) => { db.chapters.save({ ...c, status: e.target.value as Chapter["status"] }); refresh(); }} className="bg-transparent border-none text-vermilion">
                      <option value="Draft">Draft</option>
                      <option value="In Production">In Production</option>
                      <option value="Complete">Complete</option>
                    </select>
                  </div>
                  <input value={c.title} onChange={(e) => { db.chapters.save({ ...c, title: e.target.value }); refresh(); }} className="font-serif text-2xl mt-1 bg-transparent focus:outline-none w-full" />
                </div>
                <div className="flex items-center gap-2">
                  <Link to="/app/projects/$projectId/studio" params={{ projectId }} className="h-9 px-3 rounded-md border border-border text-sm inline-flex items-center gap-1.5 hover:border-foreground">
                    Open Studio <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button onClick={() => removeChapter(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></button>
                </div>
              </div>
              <div className="mt-4 grid md:grid-cols-2 gap-3">
                {chapterScenes.map((s) => (
                  <div key={s.id} className="rounded-md border border-border/70 p-3">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{s.location || "No location set"}</div>
                    <input value={s.title} onChange={(e) => { db.scenes.save({ ...s, title: e.target.value }); refresh(); }} className="text-sm mt-1 bg-transparent focus:outline-none w-full" />
                    <div className="text-xs text-muted-foreground mt-1">Goal: {s.emotionalGoal || "—"}</div>
                  </div>
                ))}
                <button onClick={() => addScene(c.id)} className="rounded-md border border-dashed border-border p-3 text-xs text-muted-foreground hover:border-foreground/50">+ Add scene</button>
              </div>
            </div>
          );
        })}
        {chapters.length === 0 && <p className="text-sm text-muted-foreground">No chapters yet.</p>}
      </div>
    </div>
  );
}
