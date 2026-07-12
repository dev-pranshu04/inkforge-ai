import { createFileRoute, Link, useParams, Navigate } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { ArrowRight, Download, Settings, ShieldCheck, ShieldAlert } from "lucide-react";
import { db } from "@/lib/db";

export const Route = createFileRoute("/app/projects/$projectId/")({
  head: () => ({ meta: [{ title: "Project overview — InkForge AI" }] }),
  component: Overview,
});

function Overview() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/" });
  const p = db.projects.get(projectId);
  if (!p) return <Navigate to="/app/projects" />;

  const chapters = db.chapters.all().filter((c) => c.projectId === projectId).sort((a, b) => a.n - b.n);
  const report = db.continuityReports.all().filter((r) => r.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt)[0];
  const openIssues = report?.issues.filter((i) => i.severity !== "ok" && !i.resolved) ?? [];
  const latestSubmission = db.submissions.all().sort((a, b) => b.createdAt - a.createdAt)[0];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow={`${p.format} · ${p.status}`}
        title={p.title}
        description={p.premise || "No premise set yet — add one in the Story Bible."}
        actions={
          <div className="flex items-center gap-2">
            <Link to="/app/projects/$projectId/export" params={{ projectId }} className="h-9 px-3 rounded-md border border-border text-sm inline-flex items-center gap-1.5"><Download className="h-4 w-4" /> Export</Link>
            <Link to="/app/projects/$projectId/settings" params={{ projectId }} className="h-9 w-9 grid place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground"><Settings className="h-4 w-4" /></Link>
          </div>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        <Link to="/app/projects/$projectId/studio" params={{ projectId }} className="col-span-12 lg:col-span-8 rounded-xl border border-border bg-surface overflow-hidden flex hover:border-vermilion transition group">
          <div className="w-2/5 relative overflow-hidden bg-canvas">
            {p.cover ? <img src={p.cover} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full grid place-items-center font-serif text-4xl text-muted-foreground/40">{p.title[0]}</div>}
          </div>
          <div className="w-3/5 p-6 flex flex-col">
            <div className="text-[11px] font-mono uppercase tracking-widest text-vermilion mb-1">Continue editing</div>
            <div className="font-serif text-2xl">{chapters.find((c) => c.status === "In Production")?.title ?? chapters[0]?.title ?? "Studio"}</div>
            <div className="text-sm text-muted-foreground mt-1">Updated {new Date(p.updatedAt).toLocaleString()}</div>
            <div className="mt-auto flex items-center justify-between">
              <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
                Continuity: {openIssues.length > 0 ? <span className="text-gold">{openIssues.length} open issue{openIssues.length === 1 ? "" : "s"}</span> : <span className="text-success">clean</span>}
              </div>
              <span className="inline-flex items-center gap-1 h-9 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm">
                Open Studio <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </Link>

        <div className="col-span-12 lg:col-span-4 rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Production</div>
          <ul className="space-y-3">
            {chapters.map((c) => (
              <li key={c.id} className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-muted-foreground w-6">{String(c.n).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm truncate">{c.title}</div>
                  <div className="text-[10px] font-mono text-muted-foreground">{c.status}</div>
                </div>
              </li>
            ))}
            {chapters.length === 0 && <p className="text-sm text-muted-foreground">No chapters yet.</p>}
          </ul>
          <Link to="/app/projects/$projectId/chapters" params={{ projectId }} className="mt-4 inline-flex items-center gap-1 text-xs text-vermilion hover:underline">
            All chapters <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="col-span-12 md:col-span-7 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">
            {openIssues.length > 0 ? <ShieldAlert className="h-3.5 w-3.5 text-gold" /> : <ShieldCheck className="h-3.5 w-3.5 text-success" />} Continuity health
          </div>
          {report ? (
            <ul className="space-y-2 text-sm">
              {report.issues.slice(0, 5).map((c) => (
                <li key={c.id} className="flex items-start gap-2">
                  <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${c.severity === "ok" ? "bg-success" : c.severity === "critical" ? "bg-destructive" : "bg-gold"}`} />
                  <span>{c.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No continuity check run yet.</p>
          )}
          <Link to="/app/projects/$projectId/continuity" params={{ projectId }} className="mt-4 inline-flex items-center gap-1 text-xs text-vermilion hover:underline">
            Continuity dashboard <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="col-span-12 md:col-span-5 rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Latest critique</div>
          {latestSubmission?.feedback ? (
            <>
              <div className="font-serif text-lg leading-tight mb-1">{latestSubmission.feedback.primaryIssue}</div>
              <p className="text-xs text-muted-foreground leading-relaxed">{latestSubmission.feedback.suggestedFix}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No practice submissions yet.</p>
          )}
          <div className="mt-3 flex items-center gap-2">
            <Link to="/app/learn/practice" className="h-8 px-3 rounded-md bg-vermilion text-vermilion-foreground text-xs">Practice studio</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
