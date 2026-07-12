import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";
import { Logo } from "@/components/shell/Logo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Welcome — InkForge AI" }] }),
  component: Onboarding,
});

const steps = [
  { title: "What brings you to InkForge?", options: ["Create manga or manhwa", "Learn drawing", "Improve existing artwork", "Create and learn together"] },
  { title: "How would you describe your current level?", options: ["Complete beginner", "Beginner", "Intermediate", "Advanced", "Professional"] },
  { title: "Preferred format", options: ["Manga", "Manhwa", "Webtoon", "Comic", "Storyboard"] },
  { title: "Focus areas", options: ["Anatomy", "Faces", "Expressions", "Perspective", "Backgrounds", "Composition", "Storytelling", "Inking", "Colouring"], multi: true },
  { title: "Upload a sample (optional)", options: ["Skip for now", "I'll upload later"], note: "AI feedback is estimated and supportive." },
  { title: "Your workspace is ready.", options: [] },
];

function Onboarding() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const cur = steps[step];
  const multi = "multi" in cur && cur.multi;
  const selected = answers[step] ?? [];

  const toggle = (opt: string) => {
    if (multi) {
      setAnswers({ ...answers, [step]: selected.includes(opt) ? selected.filter((o) => o !== opt) : [...selected, opt] });
    } else {
      setAnswers({ ...answers, [step]: [opt] });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="h-14 border-b border-border flex items-center px-6">
        <Link to="/"><Logo /></Link>
        <div className="ml-auto flex items-center gap-2 text-xs font-mono text-muted-foreground">
          Step {step + 1} / {steps.length}
        </div>
      </header>
      <div className="h-0.5 bg-border">
        <div className="h-full bg-vermilion transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>

      <div className="flex-1 grid place-items-center px-6 py-10">
        <div className="max-w-xl w-full">
          <div className="text-[11px] font-mono uppercase tracking-widest text-vermilion mb-3">
            Onboarding
          </div>
          <h1 className="font-serif text-4xl leading-tight mb-2">{cur.title}</h1>
          {"note" in cur && cur.note && <p className="text-sm text-muted-foreground mb-6">{cur.note}</p>}

          {step === steps.length - 1 ? (
            <div className="rounded-xl border border-border bg-surface p-6 mt-6 space-y-4">
              <p className="text-sm text-muted-foreground">Based on your answers, we've queued:</p>
              <ul className="text-sm space-y-2">
                <li className="flex gap-2"><Check className="h-4 w-4 text-success mt-0.5" /> Demo project · <span className="text-muted-foreground">The Last Ember</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-success mt-0.5" /> First lesson · <span className="text-muted-foreground">Two-Point Perspective</span></li>
                <li className="flex gap-2"><Check className="h-4 w-4 text-success mt-0.5" /> Mentor tone · <span className="text-muted-foreground">Calm Art Coach</span></li>
              </ul>
              <Link to="/app" className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium">
                Enter workspace <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className={cn("mt-6 grid gap-2", multi ? "grid-cols-2" : "grid-cols-1")}>
              {cur.options.map((o) => {
                const on = selected.includes(o);
                return (
                  <button
                    key={o}
                    onClick={() => toggle(o)}
                    className={cn(
                      "text-left px-4 h-11 rounded-md border transition-all flex items-center justify-between",
                      on ? "border-vermilion bg-vermilion/10" : "border-border hover:border-foreground/40"
                    )}
                  >
                    <span className="text-sm">{o}</span>
                    {on && <Check className="h-4 w-4 text-vermilion" />}
                  </button>
                );
              })}
            </div>
          )}

          {step < steps.length - 1 && (
            <div className="mt-8 flex items-center justify-between">
              <button
                disabled={step === 0}
                onClick={() => setStep(step - 1)}
                className="h-10 px-3 rounded-md border border-border text-sm disabled:opacity-40 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button
                onClick={() => setStep(step + 1)}
                className="h-10 px-5 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-1.5"
              >
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
