import { useRef, useState } from "react";
import { Upload, Sparkles, Loader2 } from "lucide-react";
import { downscaleImage } from "@/lib/use-ai-task";
import { useAiTask } from "@/lib/use-ai-task";
import { critiqueArtwork, type CritiqueResult } from "@/lib/ai";
import { db, uid, notify } from "@/lib/db";

const goals = ["Full critique", "Anatomy", "Perspective", "Composition", "Expressions", "Storytelling"];

export function CritiqueUploader({ onDone }: { onDone?: (feedback: CritiqueResult, image: string) => void }) {
  const [image, setImage] = useState<string | null>(null);
  const [goal, setGoal] = useState(goals[0]);
  const [feedback, setFeedback] = useState<CritiqueResult | null>(null);
  const { loading, error, run } = useAiTask<CritiqueResult>();
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await downscaleImage(file, 1100, 0.8);
      setImage(dataUrl);
      setFeedback(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not read that image.");
    }
  }

  async function submit() {
    if (!image) return;
    const result = await run(() => critiqueArtwork(image, goal === "Full critique" ? "" : goal));
    if (result) {
      setFeedback(result);
      db.submissions.save({ id: uid("sub"), createdAt: Date.now(), image, goal, feedback: result });
      notify("critique", `Critique ready: ${result.primaryIssue.slice(0, 60)}${result.primaryIssue.length > 60 ? "…" : ""}`);
      onDone?.(result, image);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">AI Critique</div>
      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <div
            onClick={() => inputRef.current?.click()}
            className="aspect-[4/3] rounded-md border border-dashed border-border grid place-items-center text-xs text-muted-foreground cursor-pointer hover:border-vermilion transition overflow-hidden bg-canvas"
          >
            {image ? <img src={image} alt="Uploaded drawing" className="h-full w-full object-contain" /> : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="h-5 w-5" /> Click to upload a drawing
              </div>
            )}
          </div>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <div className="flex flex-wrap gap-1.5 mt-3">
            {goals.map((g) => (
              <button key={g} onClick={() => setGoal(g)} className={`h-7 px-2.5 rounded-full border text-xs ${goal === g ? "border-vermilion bg-vermilion/10" : "border-border text-muted-foreground"}`}>{g}</button>
            ))}
          </div>
          <button onClick={submit} disabled={!image || loading} className="mt-3 h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Looking closely…" : "Get AI critique"}
          </button>
          {error && <div className="text-xs text-destructive mt-2">{error}</div>}
        </div>
        <div>
          {!feedback && <p className="text-sm text-muted-foreground">Upload a drawing you made yourself and choose what to focus on. Feedback is an estimated learning aid, not an objective judgment of artistic quality.</p>}
          {feedback && (
            <div className="space-y-3 text-sm">
              <Row label="Estimated level" value={feedback.estimatedLevel} />
              <Row label="Confidence" value={`${feedback.confidence}%`} />
              <Row label="Observed strength" value={feedback.strength} accent="success" />
              <Row label="Primary issue" value={feedback.primaryIssue} accent="gold" />
              <Row label="Evidence" value={feedback.evidence} />
              <Row label="Suggested fix" value={feedback.suggestedFix} accent="vermilion" />
              <Row label="Practice exercise" value={feedback.practiceExercise} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: "success" | "gold" | "vermilion" }) {
  const cls = accent === "success" ? "text-success" : accent === "gold" ? "text-gold" : accent === "vermilion" ? "text-vermilion" : "";
  return (
    <div>
      <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cls}>{value}</div>
    </div>
  );
}
