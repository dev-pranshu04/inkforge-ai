import { createFileRoute, useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useEffect, useState } from "react";
import { db, uid, type ProjectSnapshot } from "@/lib/db";
import { Camera, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/app/projects/$projectId/versions")({
  head: () => ({ meta: [{ title: "Versions — InkForge AI" }] }),
  component: Versions,
});

function Versions() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/versions" });
  const [snapshots, setSnapshots] = useState<ProjectSnapshot[]>([]);

  function refresh() {
    setSnapshots(db.snapshots.all().filter((s) => s.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt));
  }
  useEffect(refresh, [projectId]);

  function saveCheckpoint() {
    const label = prompt("Name this checkpoint (e.g. 'Before rewriting Ch. 3')") || `Checkpoint ${new Date().toLocaleString()}`;
    const snap: ProjectSnapshot = {
      id: uid("snap"),
      projectId,
      label,
      createdAt: Date.now(),
      storyBible: db.storyBible.get(projectId),
      characters: db.characters.all().filter((c) => c.projectId === projectId),
      chapters: db.chapters.all().filter((c) => c.projectId === projectId),
      scenes: db.scenes.all().filter((s) => s.projectId === projectId),
    };
    db.snapshots.save(snap);
    refresh();
  }

  function restore(snap: ProjectSnapshot) {
    if (!confirm(`Restore "${snap.label}"? Story bible, characters, chapters and scenes will be replaced with this checkpoint.`)) return;
    if (snap.storyBible) db.storyBible.save(snap.storyBible);
    const currentChars = db.characters.all().filter((c) => c.projectId === projectId);
    currentChars.forEach((c) => db.characters.remove(c.id));
    snap.characters.forEach((c) => db.characters.save(c));
    const currentChapters = db.chapters.all().filter((c) => c.projectId === projectId);
    currentChapters.forEach((c) => db.chapters.remove(c.id));
    snap.chapters.forEach((c) => db.chapters.save(c));
    const currentScenes = db.scenes.all().filter((s) => s.projectId === projectId);
    currentScenes.forEach((s) => db.scenes.remove(s.id));
    snap.scenes.forEach((s) => db.scenes.save(s));
    alert("Restored. Reload the page to see the change everywhere.");
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <PageHeader
        eyebrow="Project"
        title="Version history"
        description="Manual checkpoints of your story bible, cast, and chapters. Not automatic — save one before a big change."
        actions={<button onClick={saveCheckpoint} className="h-9 px-3 rounded-md bg-vermilion text-vermilion-foreground text-sm inline-flex items-center gap-1.5"><Camera className="h-4 w-4" /> Save checkpoint</button>}
      />
      {snapshots.length === 0 && <p className="text-sm text-muted-foreground">No checkpoints yet.</p>}
      <div className="space-y-2">
        {snapshots.map((s) => (
          <div key={s.id} className="rounded-lg border border-border bg-surface p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm">{s.label}</div>
              <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{new Date(s.createdAt).toLocaleString()} · {s.characters.length} characters · {s.chapters.length} chapters</div>
            </div>
            <button onClick={() => restore(s)} className="h-8 px-3 rounded-md border border-border text-xs inline-flex items-center gap-1.5"><RotateCcw className="h-3.5 w-3.5" /> Restore</button>
          </div>
        ))}
      </div>
    </div>
  );
}
