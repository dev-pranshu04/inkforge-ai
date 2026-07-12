import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Timer, Camera, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { CritiqueUploader } from "@/components/learn/CritiqueUploader";
import { db, type Submission } from "@/lib/db";
import { getWeeklyChallenge } from "@/lib/challenges";

export const Route = createFileRoute("/app/learn/practice")({
  head: () => ({ meta: [{ title: "Practice — InkForge AI" }] }),
  component: Practice,
});

const weekly = getWeeklyChallenge();
const modes = [
  { icon: Timer, title: "Timed gesture", note: "Set a 60s-10min timer and draw quickly, then upload for feedback.", tag: "Anatomy" },
  { icon: Camera, title: "Reference drawing", note: "Draw from any reference photo, then upload for feedback.", tag: "Fundamentals" },
  { icon: ImageIcon, title: "Redraw challenge", note: weekly.prompt, tag: weekly.category },
];

function Practice() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  useEffect(() => {
    setSubmissions(db.submissions.all().sort((a, b) => b.createdAt - a.createdAt).slice(0, 6));
  }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <PageHeader eyebrow="Learn" title="Practice studio" description="Small daily reps — draw, upload, get feedback." />
      <div className="grid md:grid-cols-3 gap-5 mb-6">
        {modes.map((m) => {
          const I = m.icon;
          return (
            <div key={m.title} className="rounded-xl border border-border bg-surface p-5">
              <I className="h-6 w-6 text-vermilion" />
              <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mt-3">{m.tag}</div>
              <div className="font-serif text-lg mt-1">{m.title}</div>
              <div className="text-xs text-muted-foreground mt-1">{m.note}</div>
            </div>
          );
        })}
      </div>

      <CritiqueUploader onDone={() => setSubmissions(db.submissions.all().sort((a, b) => b.createdAt - a.createdAt).slice(0, 6))} />

      {submissions.length > 0 && (
        <div className="mt-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Recent submissions</div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {submissions.map((s) => (
              <div key={s.id} className="aspect-square rounded-md overflow-hidden bg-canvas border border-border">
                <img src={s.image} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
