import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Upload, Sparkles, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { downscaleImage } from "@/lib/use-ai-task";
import { useAiTask } from "@/lib/use-ai-task";
import { runSkillAssessment, type SkillAssessmentResult } from "@/lib/ai";
import { db, notify } from "@/lib/db";

export const Route = createFileRoute("/app/learn/assessment")({
  head: () => ({ meta: [{ title: "Skill assessment — InkForge AI" }] }),
  component: Assessment,
});

function Assessment() {
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);
  const { loading, error, run } = useAiTask<SkillAssessmentResult>();
  const [result, setResult] = useState<SkillAssessmentResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 5 - images.length);
    for (const f of files) {
      try {
        const dataUrl = await downscaleImage(f, 1000, 0.75);
        setImages((prev) => [...prev, dataUrl]);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Could not read that image.");
      }
    }
    e.target.value = "";
  }

  async function submit() {
    if (images.length === 0) {
      alert("Upload at least one drawing first.");
      return;
    }
    const r = await run(() => runSkillAssessment(images));
    if (r) {
      setResult(r);
      const profile = db.learningProfile.get();
      const updated = {
        level: r.level,
        strengths: r.strengths,
        priorities: r.priorities,
        skills: r.skills,
        assessed: true,
        history: [...profile.history, { at: Date.now(), skills: r.skills }],
      };
      db.learningProfile.save(updated);
      notify("lesson", `Skill assessment complete: ${r.level}`);
    }
  }

  if (result) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <PageHeader eyebrow="Learn" title="Your learning profile" description={result.summary} />
        <div className="grid md:grid-cols-2 gap-5 mb-6">
          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Current level</div>
            <div className="font-serif text-2xl">{result.level}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Strongest skills</div>
            <ul className="text-sm space-y-1">{result.strengths.map((s) => <li key={s}>· {s}</li>)}</ul>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 mb-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-4">Skill profile</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(result.skills).map(([k, v]) => (
              <div key={k}>
                <div className="text-xs text-muted-foreground capitalize">{k}</div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 bg-background rounded-full overflow-hidden"><div className="h-full bg-vermilion" style={{ width: `${v * 100}%` }} /></div>
                  <div className="text-[11px] font-mono tabular-nums">{Math.round(v * 100)}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <button onClick={() => navigate({ to: "/app/learn" })} className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium">
          Go to Learning Academy
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <PageHeader eyebrow="Learn" title="Skill assessment" description="Upload 1-5 recent drawings. AI feedback is an estimated learning aid, not an objective judgment of artistic quality." />
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-4">
          {images.map((img, i) => (
            <div key={i} className="relative aspect-square rounded-md overflow-hidden bg-canvas">
              <img src={img} className="h-full w-full object-cover" />
              <button onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 h-5 w-5 rounded-full bg-background/90 grid place-items-center">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {images.length < 5 && (
            <button onClick={() => inputRef.current?.click()} className="aspect-square rounded-md border border-dashed border-border grid place-items-center text-muted-foreground hover:border-vermilion transition">
              <Upload className="h-5 w-5" />
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
        {error && <div className="text-sm text-destructive mb-3">{error}</div>}
        <button onClick={submit} disabled={loading || images.length === 0} className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? "Analyzing…" : "Analyze my drawings"}
        </button>
      </div>
    </div>
  );
}
