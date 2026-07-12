import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, TrendingUp, Trophy } from "lucide-react";
import { PageHeader } from "@/components/shell/StubPage";
import { useEffect, useState } from "react";
import { db, type Project, type NotificationItem } from "@/lib/db";
import { getDailyChallenge } from "@/lib/challenges";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Home — InkForge AI" }] }),
  component: Home,
});

function Home() {
  const [recent, setRecent] = useState<Project | undefined>();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const profile = db.learningProfile.get();
  const challenge = getDailyChallenge();

  useEffect(() => {
    const projects = db.projects.all().filter((p) => !p.archived).sort((a, b) => b.updatedAt - a.updatedAt);
    setRecent(projects[0]);
    setNotifications(db.notifications.all().sort((a, b) => b.at - a.at).slice(0, 6));
  }, []);

  const trend = profile.history.length >= 2
    ? Object.values(profile.skills).reduce((a, b) => a + b, 0) / 8 -
      Object.values(profile.history[profile.history.length - 2].skills).reduce((a, b) => a + b, 0) / 8
    : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Home"
        title="Continue where your story left off."
        description="A calm, directional workspace. Everything below reflects your actual projects and progress."
      />

      <div className="grid grid-cols-12 gap-5">
        {recent ? (
          <Link
            to="/app/projects/$projectId/studio"
            params={{ projectId: recent.id }}
            className="col-span-12 lg:col-span-8 rounded-xl border border-border bg-surface overflow-hidden flex hover:border-vermilion transition group"
          >
            <div className="w-1/2 relative overflow-hidden bg-canvas">
              {recent.cover ? <img src={recent.cover} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full grid place-items-center font-serif text-5xl text-muted-foreground/40">{recent.title[0]}</div>}
            </div>
            <div className="w-1/2 p-6 flex flex-col">
              <div className="text-[11px] font-mono uppercase tracking-widest text-vermilion mb-1">Currently editing</div>
              <div className="font-serif text-3xl leading-tight">{recent.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">{recent.status}</div>
              <p className="text-sm text-muted-foreground mt-4 line-clamp-3">{recent.premise || "No premise set yet."}</p>
              <div className="mt-auto flex items-center justify-between">
                <div className="text-[11px] font-mono text-muted-foreground">Updated {new Date(recent.updatedAt).toLocaleDateString()}</div>
                <span className="inline-flex items-center gap-1 h-9 px-3 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium">
                  Continue <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Link>
        ) : (
          <Link to="/app/projects/new" className="col-span-12 lg:col-span-8 rounded-xl border border-dashed border-border bg-surface p-8 grid place-items-center text-center hover:border-vermilion transition">
            <div>
              <div className="font-serif text-xl mb-1">Start your first project</div>
              <p className="text-sm text-muted-foreground">Everything begins with a premise.</p>
            </div>
          </Link>
        )}

        <div className="col-span-12 lg:col-span-4 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-vermilion mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Learning status
          </div>
          <div className="font-serif text-xl leading-snug mb-1">{profile.assessed ? profile.level : "Not yet assessed"}</div>
          <p className="text-xs text-muted-foreground leading-relaxed mb-4">
            {profile.assessed ? `Priority areas: ${profile.priorities.slice(0, 2).join(", ") || "none flagged"}.` : "Take a quick skill assessment so your mentor and lessons can personalize."}
          </p>
          <Link to="/app/learn" className="h-9 px-3 rounded-md border border-border text-xs inline-flex items-center gap-1.5 hover:border-foreground">
            {profile.assessed ? "Open Learning Academy" : "Start assessment"} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="col-span-12 md:col-span-6 rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Progress</div>
          <div className="font-serif text-3xl tabular-nums flex items-center gap-1">
            <TrendingUp className="h-5 w-5 text-success" /> {trend >= 0 ? "+" : ""}{Math.round(trend * 100)}%
          </div>
          <div className="text-xs text-muted-foreground mt-1">average skill change since last assessment</div>
        </div>
        <div className="col-span-12 md:col-span-6 rounded-xl border border-border bg-surface p-5">
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Projects</div>
          <div className="font-serif text-3xl tabular-nums">{db.projects.all().filter((p) => !p.archived).length}</div>
          <div className="text-xs text-muted-foreground mt-1">active projects</div>
        </div>

        <Link to="/app/challenges" className="col-span-12 rounded-xl border border-border bg-surface p-5 hover:border-vermilion transition">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-vermilion mb-2">
            <Trophy className="h-3.5 w-3.5" /> Today's challenge
          </div>
          <div className="font-serif text-lg">{challenge.prompt}</div>
          <div className="text-xs text-muted-foreground mt-1">{challenge.category} · {challenge.minutes} minutes</div>
        </Link>

        <div className="col-span-12 rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Recent activity</div>
          {notifications.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet — activity will show up here as you work.</p>
          ) : (
            <ul className="divide-y divide-border">
              {notifications.map((n) => (
                <li key={n.id} className="py-2.5 flex items-center gap-3 text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-vermilion" />
                  <span>{n.text}</span>
                  <span className="ml-auto text-[11px] font-mono text-muted-foreground">{new Date(n.at).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
