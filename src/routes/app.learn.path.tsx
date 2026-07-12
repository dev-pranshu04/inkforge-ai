import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { db, type SkillScores } from "@/lib/db";

export const Route = createFileRoute("/app/learn/path")({
  head: () => ({ meta: [{ title: "Learning path — InkForge AI" }] }),
  component: Path,
});

const modules: { id: keyof SkillScores; title: string; lessons: number }[] = [
  { id: "line", title: "Drawing Foundations", lessons: 8 },
  { id: "anatomy", title: "Character Art & Anatomy", lessons: 12 },
  { id: "hands", title: "Hands", lessons: 5 },
  { id: "perspective", title: "Environment & Perspective", lessons: 10 },
  { id: "storytelling", title: "Manga Storytelling", lessons: 14 },
  { id: "rendering", title: "Rendering", lessons: 9 },
];

function reasonFor(id: string, value: number) {
  if (value >= 0.75) return "Strong already — light maintenance practice recommended.";
  if (value >= 0.5) return "Solid footing, but there's clear room to push further.";
  return "Flagged as a priority area from your last assessment.";
}

function Path() {
  const profile = db.learningProfile.get();
  const ordered = [...modules].sort((a, b) => profile.skills[a.id] - profile.skills[b.id]);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <PageHeader eyebrow="Learn" title="Your learning path" description={profile.assessed ? "Sequenced from your weakest to strongest skill areas." : "Take the skill assessment to unlock a personalized order."} />
      <div className="relative">
        <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
        <ol className="space-y-4">
          {ordered.map((m, i) => {
            const mastery = profile.skills[m.id];
            return (
              <li key={m.id} className="relative pl-14">
                <div className="absolute left-3 top-3 h-6 w-6 rounded-full grid place-items-center bg-background border-2 border-vermilion font-mono text-[10px] tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="rounded-xl border border-border bg-surface p-5">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <div className="font-serif text-xl">{m.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{m.lessons} lessons · {Math.round(mastery * 100)}% mastery</div>
                    </div>
                    <div className="h-1.5 w-44 bg-background rounded-full overflow-hidden">
                      <div className="h-full bg-vermilion" style={{ width: `${mastery * 100}%` }} />
                    </div>
                  </div>
                  <div className="mt-3 text-sm text-muted-foreground">{reasonFor(m.id, mastery)}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      {!profile.assessed && (
        <Link to="/app/learn/assessment" className="mt-6 inline-flex h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium items-center">Take skill assessment</Link>
      )}
    </div>
  );
}
