import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { db } from "@/lib/db";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile — InkForge AI" }] }),
  component: Profile,
});

function Profile() {
  const projects = db.projects.all();
  const submissions = db.submissions.all();
  const profile = db.learningProfile.get();

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <PageHeader eyebrow="You" title="Profile" description="Your work and learning history, stored locally in this browser." />
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Stat n={projects.length} label="Projects" />
        <Stat n={submissions.length} label="Practice submissions" />
        <Stat n={profile.assessed ? profile.level : "—"} label="Skill level" />
      </div>
      <div className="rounded-xl border border-border bg-surface p-5">
        <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Your projects</div>
        <ul className="space-y-2">
          {projects.map((p) => (
            <li key={p.id}>
              <Link to="/app/projects/$projectId" params={{ projectId: p.id }} className="text-sm hover:text-vermilion">{p.title}</Link>
              <span className="text-xs text-muted-foreground"> · {p.format} · {p.status}</span>
            </li>
          ))}
          {projects.length === 0 && <p className="text-sm text-muted-foreground">No projects yet.</p>}
        </ul>
      </div>
    </div>
  );
}

function Stat({ n, label }: { n: number | string; label: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="font-serif text-2xl tabular-nums">{n}</div>
      <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
