import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { courses } from "@/data/mock";
import { ArrowRight, Sparkles } from "lucide-react";
import { db } from "@/lib/db";

export const Route = createFileRoute("/app/learn/")({
  head: () => ({ meta: [{ title: "Learning Academy — InkForge AI" }] }),
  component: LearnHome,
});

function LearnHome() {
  const profile = db.learningProfile.get();
  const recentSubmission = db.submissions.all().sort((a, b) => b.createdAt - a.createdAt)[0];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Learn"
        title="Master the skills your stories need."
        description="Every recommendation below is driven by your actual skill assessment and practice history."
        actions={<Link to="/app/learn/assessment" className="h-9 px-3 rounded-md border border-border text-sm">{profile.assessed ? "Retake assessment" : "Take assessment"}</Link>}
      />
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-8 rounded-xl border border-border bg-surface p-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-vermilion mb-2">Your level</div>
          <div className="font-serif text-3xl leading-tight">{profile.assessed ? profile.level : "Not yet assessed"}</div>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl">
            {profile.assessed
              ? `Priority areas: ${profile.priorities.join(", ") || "none flagged"}.`
              : "Upload a few recent drawings to get a personalized skill profile and course recommendations."}
          </p>
          <div className="mt-5 flex gap-2">
            <Link to="/app/learn/practice" className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-2">
              Practice now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/app/learn/path" className="h-10 px-4 rounded-md border border-border text-sm">See learning path</Link>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-4 rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Latest feedback</div>
          {recentSubmission?.feedback ? (
            <>
              <blockquote className="font-serif text-lg leading-snug">"{recentSubmission.feedback.primaryIssue}"</blockquote>
              <div className="mt-3 text-xs text-muted-foreground">From your last submission</div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Submit a drawing in Practice Studio to see feedback here.</p>
          )}
        </div>

        {profile.assessed && (
          <div className="col-span-12 rounded-xl border border-border bg-surface p-5">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-4">Skill profile</div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {Object.entries(profile.skills).map(([k, v]) => (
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
        )}

        <div className="col-span-12">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Courses</div>
          <div className="grid md:grid-cols-3 gap-4">
            {courses.map((c) => (
              <Link key={c.id} to="/app/learn/courses" className="block rounded-xl border border-border bg-surface p-5 hover:border-vermilion transition">
                <div className="text-[10px] font-mono uppercase tracking-wider text-vermilion">{c.level}</div>
                <div className="font-serif text-lg leading-snug mt-1">{c.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{c.duration} · {c.lessons} lessons</div>
                <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                  <Sparkles className="h-3 w-3 mt-0.5 text-vermilion shrink-0" />{c.reason}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
