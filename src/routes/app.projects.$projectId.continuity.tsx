import { createFileRoute, useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { db, type ContinuityReport } from "@/lib/db";
import { checkProjectContinuity } from "@/lib/continuity";
import { useAiTask } from "@/lib/use-ai-task";

export const Route = createFileRoute("/app/projects/$projectId/continuity")({
  head: () => ({ meta: [{ title: "Continuity — InkForge AI" }] }),
  component: Continuity,
});

function Continuity() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/continuity" });
  const [report, setReport] = useState<ContinuityReport | undefined>();
  const { loading, error, run } = useAiTask<ContinuityReport>();

  useEffect(() => {
    const reports = db.continuityReports.all().filter((r) => r.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt);
    setReport(reports[0]);
  }, [projectId]);

  async function check() {
    const bible = db.storyBible.get(projectId);
    const characters = db.characters.all().filter((c) => c.projectId === projectId);
    const scenes = db.scenes.all().filter((s) => s.projectId === projectId);

    if (characters.length === 0 && scenes.length === 0 && !bible?.premise) {
      alert("Add a premise, at least one character, or a scene before running a continuity check.");
      return;
    }

    const result = await run(() => checkProjectContinuity(projectId));
    if (result) setReport(result);
  }

  function toggleResolved(issueId: string) {
    if (!report) return;
    const updated = { ...report, issues: report.issues.map((i) => (i.id === issueId ? { ...i, resolved: !i.resolved } : i)) };
    db.continuityReports.save(updated);
    setReport(updated);
  }

  const issues = report?.issues.filter((i) => i.severity !== "ok") ?? [];
  const oks = (report?.issues.length ?? 0) - issues.length;
  const critical = issues.filter((i) => i.severity === "critical" && !i.resolved).length;
  const warnings = issues.filter((i) => i.severity === "warn" && !i.resolved).length;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Production"
        title="Continuity dashboard"
        description="The Continuity Agent reads your story bible, cast, timeline, and scenes for contradictions."
        actions={
          <button onClick={check} disabled={loading} className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Checking…" : "Run continuity check"}
          </button>
        }
      />
      {error && (
        <div className="mb-5 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" /> {error}
        </div>
      )}
      {!report && !loading && !error && (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground mb-6">
          No continuity check has been run yet. Click "Run continuity check" above.
        </div>
      )}
      {report && (
        <>
          <div className="grid grid-cols-4 gap-3 mb-6">
            <Stat n={oks} label="Consistent" tone="success" />
            <Stat n={warnings} label="Warnings" tone="gold" />
            <Stat n={critical} label="Critical" tone="destructive" />
            <Stat n={`${report.score}%`} label="Continuity score" tone="muted" />
          </div>
          <div className="rounded-xl border border-border bg-surface divide-y divide-border">
            {report.issues.length === 0 && <div className="p-6 text-sm text-muted-foreground">No issues found — the story reads consistently.</div>}
            {report.issues.map((c) => (
              <div key={c.id} className={`p-4 flex items-start gap-3 ${c.resolved ? "opacity-50" : ""}`}>
                {c.severity === "ok" ? <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" /> : <AlertTriangle className={`h-5 w-5 shrink-0 mt-0.5 ${c.severity === "critical" ? "text-destructive" : "text-gold"}`} />}
                <div className="min-w-0 flex-1">
                  <div className="text-sm">{c.title}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{c.detail}</div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mt-1">{c.category}</div>
                </div>
                {c.severity !== "ok" && (
                  <button onClick={() => toggleResolved(c.id)} className="h-8 px-3 rounded-md border border-border text-xs shrink-0">
                    {c.resolved ? "Reopen" : "Mark resolved"}
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 text-[11px] font-mono text-muted-foreground">Last checked {new Date(report.createdAt).toLocaleString()}</div>
        </>
      )}
    </div>
  );
}

function Stat({ n, label, tone }: { n: number | string; label: string; tone: "success" | "gold" | "destructive" | "muted" }) {
  const toneClass = { success: "text-success", gold: "text-gold", destructive: "text-destructive", muted: "text-muted-foreground" }[tone];
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className={`font-serif text-3xl tabular-nums ${toneClass}`}>{n}</div>
      <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
