import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { db, uid, type Scene, type DirectorDirection } from "@/lib/db";
import { generateDirectorDirections, type DirectorDirectionResult } from "@/lib/ai";
import { useAiTask } from "@/lib/use-ai-task";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/projects/$projectId/storyboard")({
  head: () => ({ meta: [{ title: "Director Mode — InkForge AI" }] }),
  component: Storyboard,
});

function Storyboard() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/storyboard" });
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [brief, setBrief] = useState("");
  const [location, setLocation] = useState("");
  const [goal, setGoal] = useState("");
  const [directions, setDirections] = useState<DirectorDirection[]>([]);
  const [activeDirection, setActiveDirection] = useState(0);
  const { loading, error, run } = useAiTask<DirectorDirectionResult[]>();

  useEffect(() => {
    const list = db.scenes.all().filter((s) => s.projectId === projectId);
    setScenes(list);
    if (list[0]) selectScene(list[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  function selectScene(s: Scene) {
    setActiveId(s.id);
    setBrief(s.brief);
    setLocation(s.location);
    setGoal(s.emotionalGoal);
    setDirections(s.directions ?? []);
    setActiveDirection(0);
  }

  function newScene() {
    const s: Scene = { id: uid("scene"), projectId, chapterId: "", title: "New scene", location: "", emotionalGoal: "", brief: "" };
    db.scenes.save(s);
    setScenes((prev) => [...prev, s]);
    selectScene(s);
  }

  async function generate() {
    if (!brief.trim()) {
      alert("Describe the scene first — that's what the Director Agent works from.");
      return;
    }
    const characters = db.characters.all().filter((c) => c.projectId === projectId).map((c) => c.name).join(", ");
    const result = await run(() => generateDirectorDirections({ brief, location, emotionalGoal: goal, characters }));
    if (result && activeId) {
      const withIds: DirectorDirection[] = result.map((d) => ({ id: uid("dir"), ...d }));
      setDirections(withIds);
      setActiveDirection(0);
      const scene = db.scenes.get(activeId);
      if (scene) db.scenes.save({ ...scene, brief, location, emotionalGoal: goal, directions: withIds });
    }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Production"
        title="Director Mode"
        description="Describe a scene. The Director Agent proposes cinematic, psychological, and action framings — you pick the shot list to build from."
        actions={
          <Link to="/app/projects/$projectId/studio" params={{ projectId }} className="h-9 px-3 rounded-md bg-vermilion text-vermilion-foreground text-sm inline-flex items-center gap-1.5">
            Open Studio <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-3 space-y-2">
          <button onClick={newScene} className="w-full h-9 rounded-md border border-dashed border-border text-xs text-muted-foreground hover:border-foreground/50">+ New scene</button>
          {scenes.map((s) => (
            <button key={s.id} onClick={() => selectScene(s)} className={cn("w-full text-left p-3 rounded-md border text-sm", activeId === s.id ? "border-vermilion bg-vermilion/5" : "border-border hover:border-foreground/40")}>
              {s.title}
            </button>
          ))}
        </div>

        <div className="col-span-12 lg:col-span-9 space-y-4">
          <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
            <Field label="Scene brief"><textarea value={brief} onChange={(e) => setBrief(e.target.value)} rows={2} placeholder="A defeated knight enters the throne room while hiding a wound." className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm resize-none" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Location"><input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full h-9 px-3 rounded-md bg-background border border-border text-sm" /></Field>
              <Field label="Emotional goal"><input value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full h-9 px-3 rounded-md bg-background border border-border text-sm" /></Field>
            </div>
            <button onClick={generate} disabled={loading} className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-2 disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? "Directing…" : "Generate directions"}
            </button>
            {error && <div className="text-xs text-destructive">{error}</div>}
          </div>

          {directions.length > 0 && (
            <div className="rounded-xl border border-border bg-surface overflow-hidden">
              <div className="flex border-b border-border">
                {directions.map((d, i) => (
                  <button key={d.name} onClick={() => setActiveDirection(i)} className={cn("h-10 px-4 text-sm border-b-2 -mb-px", activeDirection === i ? "border-vermilion text-foreground" : "border-transparent text-muted-foreground")}>
                    {d.name}
                  </button>
                ))}
              </div>
              <ol className="p-5 space-y-3">
                {directions[activeDirection]?.shots.map((shot, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="font-mono text-vermilion shrink-0">{String(i + 1).padStart(2, "0")}</span>
                    <span>{shot}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
      {children}
    </label>
  );
}
