import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { db } from "@/lib/db";

export const Route = createFileRoute("/app/learn/progress")({
  head: () => ({ meta: [{ title: "Progress — InkForge AI" }] }),
  component: Progress,
});

function Progress() {
  const profile = db.learningProfile.get();
  const submissions = db.submissions.all().sort((a, b) => b.createdAt - a.createdAt);

  if (!profile.assessed) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <PageHeader eyebrow="Learn" title="Progress" description="Take a skill assessment first so there's something to track." />
        <Link to="/app/learn/assessment" className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center">Start assessment</Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader eyebrow="Learn" title="Progress" description="Evidence-based — driven by your skill assessment and practice submissions." />
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-8 rounded-xl border border-border bg-surface p-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-4">Skill profile</div>
          <div className="space-y-3">
            {Object.entries(profile.skills).map(([k, v]) => (
              <div key={k}>
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize">{k}</span>
                  <span className="font-mono tabular-nums text-muted-foreground">{Math.round(v * 100)}%</span>
                </div>
                <div className="mt-1 h-1.5 bg-background rounded-full overflow-hidden">
                  <div className="h-full bg-vermilion" style={{ width: `${v * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-span-12 lg:col-span-4 rounded-xl border border-border bg-surface p-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Priority areas</div>
          <ul className="space-y-2 text-sm">
            {profile.priorities.map((m) => <li key={m} className="flex gap-2"><span className="mt-1.5 h-1 w-1 rounded-full bg-vermilion" />{m}</li>)}
          </ul>
          <div className="mt-4 pt-4 border-t border-border text-[11px] font-mono text-muted-foreground">
            {profile.history.length} assessment{profile.history.length === 1 ? "" : "s"} on record · {submissions.length} practice submission{submissions.length === 1 ? "" : "s"}
          </div>
        </div>
        {submissions.length > 0 && (
          <div className="col-span-12">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Submission history</div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
              {submissions.map((s) => (
                <div key={s.id} className="aspect-square rounded-md overflow-hidden bg-canvas border border-border relative group">
                  <img src={s.image} className="h-full w-full object-cover" />
                  {s.feedback && <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition p-1.5 text-[9px] text-white overflow-hidden">{s.feedback.primaryIssue}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
