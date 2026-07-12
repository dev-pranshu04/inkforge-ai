import { useEffect, useRef, useState } from "react";
import { useStudio } from "@/lib/studio-store";
import { db, uid, notify, type ContinuityReport, type Submission } from "@/lib/db";
import { checkProjectContinuity, latestContinuityReport } from "@/lib/continuity";
import { askStoryAssistant, critiqueArtwork } from "@/lib/ai";
import { useAiTask } from "@/lib/use-ai-task";
import { downscaleImage } from "@/lib/use-ai-task";
import { Sparkles, Send, Loader2, AlertTriangle, CheckCircle2, Upload, RotateCcw, BookOpen } from "lucide-react";
import { courses } from "@/data/mock";

const tabs = ["Properties", "AI", "Continuity", "Critique", "History"] as const;

export function Inspector() {
  const { selectedId, panels, bubbles, shapes, updatePanel, updateBubble, inspectorTab: tab, setInspectorTab: setTab } = useStudio();
  const panel = panels.find((p) => p.id === selectedId);
  const bubble = bubbles.find((b) => b.id === selectedId);
  const shape = shapes.find((s) => s.id === selectedId);

  return (
    <aside className="w-[280px] shrink-0 flex flex-col border-l border-border bg-sidebar">
      <div className="flex border-b border-border overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`h-9 px-2.5 text-[11px] font-mono uppercase tracking-wide whitespace-nowrap border-b-2 -mb-px ${tab === t ? "border-vermilion text-foreground" : "border-transparent text-muted-foreground"}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {tab === "Properties" && <PropertiesTab panel={panel} bubble={bubble} shape={shape} updatePanel={updatePanel} updateBubble={updateBubble} />}
        {tab === "AI" && <AiTab />}
        {tab === "Continuity" && <ContinuityTab />}
        {tab === "Critique" && <CritiqueTab />}
        {tab === "History" && <HistoryTab />}
      </div>
    </aside>
  );
}

function PropertiesTab({ panel, bubble, shape, updatePanel, updateBubble }: {
  panel?: ReturnType<typeof useStudio.getState>["panels"][number];
  bubble?: ReturnType<typeof useStudio.getState>["bubbles"][number];
  shape?: ReturnType<typeof useStudio.getState>["shapes"][number];
  updatePanel: (id: string, patch: Partial<NonNullable<typeof panel>>) => void;
  updateBubble: (id: string, patch: Partial<NonNullable<typeof bubble>>) => void;
}) {
  if (panel) {
    return (
      <div className="space-y-3">
        <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Panel</div>
        <label className="block text-xs">
          <div className="text-muted-foreground mb-1">Label</div>
          <input value={panel.label ?? ""} onChange={(e) => updatePanel(panel.id, { label: e.target.value })} className="w-full h-8 px-2 rounded border border-border bg-background text-sm" />
        </label>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div><div className="text-muted-foreground mb-1">Width</div><div className="font-mono">{Math.round(panel.w)}</div></div>
          <div><div className="text-muted-foreground mb-1">Height</div><div className="font-mono">{Math.round(panel.h)}</div></div>
        </div>
      </div>
    );
  }
  if (bubble) {
    return (
      <div className="space-y-3">
        <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Speech bubble</div>
        <label className="block text-xs">
          <div className="text-muted-foreground mb-1">Text</div>
          <textarea value={bubble.text} onChange={(e) => updateBubble(bubble.id, { text: e.target.value })} rows={3} className="w-full px-2 py-1.5 rounded border border-border bg-background text-sm resize-none" />
        </label>
        <label className="block text-xs">
          <div className="text-muted-foreground mb-1">Kind</div>
          <select value={bubble.kind} onChange={(e) => updateBubble(bubble.id, { kind: e.target.value as typeof bubble.kind })} className="w-full h-8 px-2 rounded border border-border bg-background text-sm">
            <option value="dialogue">Dialogue</option>
            <option value="thought">Thought</option>
            <option value="narration">Narration</option>
          </select>
        </label>
      </div>
    );
  }
  if (shape) {
    return <div className="text-xs text-muted-foreground">Shape selected — drag its corner to resize, or drag to move.</div>;
  }
  return <div className="text-xs text-muted-foreground">Select a panel, bubble, or shape to edit its properties here.</div>;
}

function AiTab() {
  const { currentProjectId } = useStudio();
  const [chat, setChat] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const { loading, error, run } = useAiTask<string>();
  const bible = currentProjectId ? db.storyBible.get(currentProjectId) : undefined;

  const suggestions = ["Suggest a better line of dialogue for this scene", "What's a stronger way to stage this moment?", "Give me 3 alternate captions"];

  async function ask(q: string) {
    if (!q.trim() || !currentProjectId) return;
    setChat((c) => [...c, { role: "user", text: q }]);
    setInput("");
    const reply = await run(() =>
      askStoryAssistant({ premise: bible?.premise ?? "", genre: bible?.genre ?? "", synopsis: bible?.synopsis ?? "", question: q, history: chat }),
    );
    if (reply) setChat((c) => [...c, { role: "assistant", text: reply }]);
  }

  if (!currentProjectId) return <p className="text-xs text-muted-foreground">Open a project to use the AI assistant.</p>;

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Ask about this page</div>
      {chat.length === 0 && suggestions.map((s) => (
        <button key={s} onClick={() => ask(s)} disabled={loading} className="w-full text-left p-2 border border-border rounded text-xs hover:border-vermilion transition flex items-start gap-1.5 disabled:opacity-50">
          <Sparkles className="h-3 w-3 text-vermilion mt-0.5 shrink-0" />{s}
        </button>
      ))}
      {chat.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {chat.map((m, i) => (
            <div key={i} className={m.role === "user" ? "text-xs font-medium" : "text-xs text-muted-foreground border-l-2 border-vermilion/40 pl-2"}>{m.text}</div>
          ))}
        </div>
      )}
      {error && <div className="text-xs text-destructive">{error}</div>}
      <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-center gap-1.5 pt-1">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything…" className="flex-1 h-8 px-2 rounded border border-border bg-background text-xs focus:outline-none" />
        <button type="submit" disabled={loading || !input.trim()} className="h-8 w-8 grid place-items-center rounded bg-vermilion text-vermilion-foreground disabled:opacity-50">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        </button>
      </form>
    </div>
  );
}

function ContinuityTab() {
  const { currentProjectId } = useStudio();
  const [report, setReport] = useState<ContinuityReport | undefined>();
  const { loading, error, run } = useAiTask<ContinuityReport>();

  useEffect(() => {
    if (currentProjectId) setReport(latestContinuityReport(currentProjectId));
  }, [currentProjectId]);

  async function check() {
    if (!currentProjectId) return;
    const r = await run(() => checkProjectContinuity(currentProjectId));
    if (r) setReport(r);
  }

  if (!currentProjectId) return <p className="text-xs text-muted-foreground">Open a project first.</p>;

  return (
    <div className="space-y-3">
      <button onClick={check} disabled={loading} className="w-full h-8 rounded bg-vermilion text-vermilion-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-60">
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
        {loading ? "Checking…" : "Run continuity check"}
      </button>
      {error && <div className="text-xs text-destructive">{error}</div>}
      {!report && !loading && <p className="text-xs text-muted-foreground">No check run yet for this project.</p>}
      {report && (
        <div className="space-y-2">
          <div className="text-xs font-mono">Score: <span className="text-foreground">{report.score}%</span></div>
          {report.issues.length === 0 && <div className="text-xs text-success">No issues found.</div>}
          {report.issues.map((c) => (
            <div key={c.id} className="flex items-start gap-1.5 text-xs">
              {c.severity === "ok" ? <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" /> : <AlertTriangle className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${c.severity === "critical" ? "text-destructive" : "text-gold"}`} />}
              <div>{c.title}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CritiqueTab() {
  const { currentProjectId, openLesson } = useStudio();
  const [image, setImage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Submission["feedback"] | null>(null);
  const { loading, error, run } = useAiTask<Submission["feedback"]>();
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await downscaleImage(file, 1000, 0.8);
    setImage(dataUrl);
    setFeedback(null);
  }

  async function submit() {
    if (!image) return;
    const result = await run(() => critiqueArtwork(image, ""));
    if (result) {
      setFeedback(result);
      db.submissions.save({ id: uid("sub"), createdAt: Date.now(), image, goal: "Studio page", feedback: result });
      if (currentProjectId) notify("critique", `Critique ready: ${result.primaryIssue.slice(0, 60)}`);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-[11px] text-muted-foreground">Export your page (or a section) as an image and upload it here for a real critique.</p>
      <div onClick={() => inputRef.current?.click()} className="aspect-video rounded border border-dashed border-border grid place-items-center text-xs text-muted-foreground cursor-pointer hover:border-vermilion overflow-hidden">
        {image ? <img src={image} className="h-full w-full object-contain" /> : <div className="flex flex-col items-center gap-1"><Upload className="h-4 w-4" />Upload image</div>}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
      <button onClick={submit} disabled={!image || loading} className="w-full h-8 rounded bg-vermilion text-vermilion-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-50">
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
        {loading ? "Looking…" : "Get critique"}
      </button>
      {error && <div className="text-xs text-destructive">{error}</div>}
      {feedback && (
        <div className="space-y-1.5 text-xs pt-1">
          <div><span className="text-muted-foreground">Strength: </span>{feedback.strength}</div>
          <div><span className="text-muted-foreground">Primary issue: </span>{feedback.primaryIssue}</div>
          <div><span className="text-muted-foreground">Fix: </span>{feedback.suggestedFix}</div>
          <div className="pt-2 border-t border-border/60 mt-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">Related micro-lessons</div>
            <div className="space-y-1">
              {courses.map((c) => (
                <button key={c.id} onClick={() => openLesson(c.id)} className="w-full text-left p-1.5 rounded border border-border/60 hover:border-vermilion transition flex items-center gap-1.5">
                  <BookOpen className="h-3 w-3 text-vermilion shrink-0" />
                  <span className="truncate">{c.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HistoryTab() {
  const { history, undo, redo, future } = useStudio();
  return (
    <div className="space-y-2">
      <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Undo history ({history.length} step{history.length === 1 ? "" : "s"})</div>
      {history.length === 0 && <p className="text-xs text-muted-foreground">No changes yet this session.</p>}
      <ul className="space-y-1">
        {history.slice().reverse().map((_, i) => (
          <li key={i} className="flex items-center justify-between text-xs p-1.5 rounded border border-border/60">
            <span className="text-muted-foreground">{history.length - i} change{history.length - i === 1 ? "" : "s"} ago</span>
            {i === 0 && (
              <button onClick={undo} className="inline-flex items-center gap-1 text-vermilion"><RotateCcw className="h-3 w-3" /> Undo</button>
            )}
          </li>
        ))}
      </ul>
      {future.length > 0 && (
        <button onClick={redo} className="text-xs text-vermilion inline-flex items-center gap-1 pt-1"><RotateCcw className="h-3 w-3 -scale-x-100" /> Redo ({future.length})</button>
      )}
    </div>
  );
}
