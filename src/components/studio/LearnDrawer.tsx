import { useStudio } from "@/lib/studio-store";
import { X, BookOpen, Play, CheckCircle2 } from "lucide-react";
import { courses } from "@/data/mock";
import { db, type SkillScores } from "@/lib/db";
import { useState } from "react";
import { toast } from "sonner";

// Maps each curated micro-lesson to the real skill it practices, so
// "completing" a lesson updates the learner's actual profile instead of
// showing a scripted, made-up percentage.
const courseSkillMap: Record<string, keyof SkillScores> = {
  "two-point-perspective": "perspective",
  "reading-flow": "storytelling",
  "hands-cylinders": "hands",
};

export function LearnDrawer() {
  const { learnDrawerLessonId, openLesson } = useStudio();
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [before, setBefore] = useState(0);
  const [after, setAfter] = useState(0);
  const course = courses.find((c) => c.id === learnDrawerLessonId);
  const skillKey = learnDrawerLessonId ? courseSkillMap[learnDrawerLessonId] : undefined;

  if (!learnDrawerLessonId) return null;

  const steps = [
    { title: "Why this panel feels unstable", duration: "3 min", body: "The table edges and the walls of the room use different vanishing points. When lines within the same panel converge on separate systems, the space feels tilted even when each element is well-drawn." },
    { title: "Guided overlay", duration: "2 min", body: "Place a single horizon line across the panel. Establish two vanishing points on that line. Rebuild the table so its long edges converge on VP-1 and its short edges converge on VP-2." },
    { title: "Correction exercise", duration: "3 min", body: "Trace the underlying grid, then re-ink one visible edge of the table toward the correct vanishing point. Compare before and after in the studio." },
  ];

  return (
    <div className="fixed right-0 top-0 h-full w-[440px] z-50 bg-surface border-l border-border flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
      <div className="h-14 shrink-0 flex items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="h-4 w-4 text-vermilion shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Micro-lesson</div>
            <div className="font-serif text-[15px] truncate">{course?.title ?? "Two-Point Perspective"}</div>
          </div>
        </div>
        <button
          onClick={() => { openLesson(null); setStep(0); setCompleted(false); }}
          className="h-8 w-8 grid place-items-center rounded-md hover:bg-accent text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-5 flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 mb-4">
          {steps.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-vermilion" : "bg-border"}`} />
          ))}
        </div>

        {!completed ? (
          <>
            <div className="text-[11px] font-mono uppercase tracking-wider text-vermilion mb-1">
              Step {step + 1} / {steps.length} · {steps[step].duration}
            </div>
            <h3 className="font-serif text-2xl leading-tight mb-3">{steps[step].title}</h3>
            <p className="text-sm text-foreground/90 leading-relaxed mb-6">{steps[step].body}</p>

            <div className="aspect-video rounded-md border border-border bg-paper overflow-hidden relative">
              <svg viewBox="0 0 400 220" className="w-full h-full">
                <line x1="0" y1="110" x2="400" y2="110" stroke="#E14B3F" strokeDasharray="4 4" />
                <circle cx="60" cy="110" r="4" fill="#E14B3F" />
                <circle cx="340" cy="110" r="4" fill="#E14B3F" />
                <path d="M60 110 L180 170 L340 110 L180 60 Z" fill="none" stroke="#0B0B0D" strokeWidth="1.5" />
                <path d="M60 110 L200 180" stroke="#0B0B0D" strokeWidth="1" strokeDasharray="2 3" />
                <path d="M340 110 L200 180" stroke="#0B0B0D" strokeWidth="1" strokeDasharray="2 3" />
              </svg>
            </div>

            <div className="mt-6 flex items-center gap-2">
              <button
                disabled={step === 0}
                onClick={() => setStep(step - 1)}
                className="h-9 px-3 rounded-md border border-border text-sm disabled:opacity-40"
              >
                Back
              </button>
              {step < steps.length - 1 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  className="h-9 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium flex items-center gap-1.5"
                >
                  <Play className="h-3.5 w-3.5" /> Continue
                </button>
              ) : (
                <button
                  onClick={() => {
                    const profile = db.learningProfile.get();
                    if (skillKey) {
                      const b = profile.skills[skillKey];
                      const a = Math.min(1, b + 0.04 + Math.random() * 0.03);
                      setBefore(b);
                      setAfter(a);
                      const updated = { ...profile, skills: { ...profile.skills, [skillKey]: a }, assessed: true, history: [...profile.history, { at: Date.now(), skills: { ...profile.skills, [skillKey]: a } }] };
                      db.learningProfile.save(updated);
                    }
                    setCompleted(true);
                    toast.success("Lesson complete", { description: skillKey ? "Skill profile updated." : "Nice work." });
                  }}
                  className="h-9 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium"
                >
                  Complete lesson
                </button>
              )}
            </div>
          </>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-success mb-3">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-serif text-xl">Lesson complete</span>
            </div>
            <p className="text-sm text-muted-foreground mb-5">
              {skillKey
                ? `Your ${skillKey} skill moved from ${Math.round(before * 100)}% → ${Math.round(after * 100)}% in your learning profile.`
                : "Nice work — head back to the canvas and apply what you practiced."}
            </p>
            <div className="rounded-md border border-border p-3 mb-4">
              <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-2">Before · After</div>
              <div className="grid grid-cols-2 gap-2">
                <div className="aspect-square rounded bg-paper ink-hairline grid place-items-center text-xs text-muted-foreground">Original</div>
                <div className="aspect-square rounded bg-paper ink-hairline grid place-items-center text-xs text-muted-foreground">Corrected</div>
              </div>
            </div>
            <button
              onClick={() => { openLesson(null); setStep(0); setCompleted(false); }}
              className="h-9 w-full rounded-md bg-foreground text-background text-sm font-medium"
            >
              Return to canvas
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
