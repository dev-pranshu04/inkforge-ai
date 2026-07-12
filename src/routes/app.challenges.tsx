import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Trophy } from "lucide-react";
import { useState } from "react";
import { challenges, getDailyChallenge, getWeeklyChallenge } from "@/lib/challenges";
import { CritiqueUploader } from "@/components/learn/CritiqueUploader";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/challenges")({
  head: () => ({ meta: [{ title: "Challenges — InkForge AI" }] }),
  component: Challenges,
});

function Challenges() {
  const daily = getDailyChallenge();
  const weekly = getWeeklyChallenge();
  const [active, setActive] = useState(daily);

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader eyebrow="Grow" title="Challenges" description="Short, focused drawing prompts. Pick one, draw it, upload it for feedback." />
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <button onClick={() => setActive(daily)} className={cn("text-left rounded-xl border p-5", active.id === daily.id ? "border-vermilion bg-vermilion/5" : "border-border bg-surface")}>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-vermilion mb-2"><Trophy className="h-3.5 w-3.5" /> Daily</div>
          <div className="font-serif text-lg leading-snug">{daily.prompt}</div>
          <div className="text-xs text-muted-foreground mt-1">{daily.category} · {daily.minutes} min</div>
        </button>
        <button onClick={() => setActive(weekly)} className={cn("text-left rounded-xl border p-5", active.id === weekly.id ? "border-vermilion bg-vermilion/5" : "border-border bg-surface")}>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-vermilion mb-2"><Trophy className="h-3.5 w-3.5" /> Weekly</div>
          <div className="font-serif text-lg leading-snug">{weekly.prompt}</div>
          <div className="text-xs text-muted-foreground mt-1">{weekly.category} · {weekly.minutes} min</div>
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {challenges.filter((c) => c.id !== daily.id && c.id !== weekly.id).map((l) => (
          <button key={l.id} onClick={() => setActive(l)} className={cn("text-left rounded-xl border p-5", active.id === l.id ? "border-vermilion bg-vermilion/5" : "border-border bg-surface")}>
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-vermilion mb-2">
              <Trophy className="h-3.5 w-3.5" /> {l.category}
            </div>
            <div className="font-serif text-lg leading-snug">{l.prompt}</div>
            <div className="text-xs text-muted-foreground mt-1">{l.minutes} min</div>
          </button>
        ))}
      </div>

      <div className="mb-3 text-sm text-muted-foreground">Drawing for: <span className="text-foreground font-medium">{active.prompt}</span></div>
      <CritiqueUploader />
    </div>
  );
}
