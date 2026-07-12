import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MousePointer2, Square, MessageCircle, Type, Brush, Sparkles, ShieldCheck, GraduationCap } from "lucide-react";
import { Logo } from "@/components/shell/Logo";
import panel from "@/assets/manga/panel-arin-entrance.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "InkForge AI — Create stories. Master the craft." },
      { name: "description", content: "An AI-native manga and manhwa creation and learning workspace. Plan scenes, compose editable pages, preserve continuity, receive explainable critique, and grow your drawing through personalized AI mentorship." },
      { property: "og:title", content: "InkForge AI — Create stories. Master the craft." },
      { property: "og:description", content: "AI-native manga & manhwa creation and learning workspace." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
        <div className="max-w-7xl mx-auto h-14 flex items-center px-5 gap-6">
          <Logo />
          <nav className="hidden md:flex items-center gap-5 text-sm text-muted-foreground">
            <a href="#product" className="hover:text-foreground">Product</a>
            <Link to="/app/learn" className="hover:text-foreground">Learn</Link>
            <a href="#demo" className="hover:text-foreground">Demo</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/auth/sign-in" className="text-sm text-muted-foreground hover:text-foreground px-3 h-8 inline-flex items-center">
              Sign in
            </Link>
            <Link
              to="/app/projects"
              className="h-9 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium hover:opacity-90 inline-flex items-center gap-1.5"
            >
              Open Studio <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-5 pt-14 pb-14 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-10 items-center">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-vermilion mb-4">
              AI-assisted manga creation & learning
            </div>
            <h1 className="font-serif text-[64px] leading-[0.98] tracking-tight">
              Create&nbsp;stories.
              <br />
              <span className="italic text-foreground/90">Master the craft.</span>
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground max-w-lg">
              Plan scenes, compose editable pages, preserve visual and narrative continuity,
              receive explainable critique, and grow your drawing through personalized AI mentorship.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/app/projects"
                className="h-11 px-5 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-2 hover:opacity-90"
              >
                Open Studio <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/app/projects"
                className="h-11 px-5 rounded-md border border-border text-sm font-medium inline-flex items-center gap-2 hover:border-foreground"
              >
                Try the demo project
              </Link>
            </div>
            <div className="mt-5 text-xs font-mono text-muted-foreground">
              Free portfolio edition · No credit card
            </div>
          </div>

          {/* Studio preview */}
          <StudioPreview />
        </div>
      </section>

      {/* Loop */}
      <section id="product" className="border-y border-border bg-surface/50">
        <div className="max-w-7xl mx-auto px-5 py-14">
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-6">
            The signature loop
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { label: "Create", note: "Compose editable manga pages with real panels, bubbles and layers." },
              { label: "Review", note: "Explainable critique with evidence — not opinion, not scoring." },
              { label: "Learn", note: "One-tap micro-lessons open beside the exact issue on your page." },
              { label: "Improve", note: "Return to the same panel and apply the correction. Skill profile updates." },
            ].map((s, i) => (
              <div key={s.label} className="relative">
                <div className="font-mono text-[11px] tabular-nums text-vermilion mb-2">0{i + 1}</div>
                <div className="font-serif text-2xl mb-1.5">{s.label}</div>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive preview / callout */}
      <section id="demo" className="max-w-7xl mx-auto px-5 py-16 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-vermilion mb-3">
            Learn from your own canvas
          </div>
          <h2 className="font-serif text-4xl leading-tight mb-4">
            "Perspective inconsistency detected."
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-5 max-w-md">
            Every critique note points to the exact panel that caused it, with evidence and a
            correction preview. Open the connected micro-lesson without leaving your page.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/app/projects" className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium">
              Try this in Studio
            </Link>
            <Link to="/app/learn" className="h-10 px-4 rounded-md border border-border text-sm font-medium hover:border-foreground">
              Explore Academy
            </Link>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 paper-shadow">
          <div className="flex items-center gap-2 mb-3 text-[11px] font-mono uppercase tracking-wider text-vermilion">
            <Sparkles className="h-3.5 w-3.5" /> Critique · 78% confidence
          </div>
          <div className="font-serif text-lg mb-1.5">Perspective inconsistency detected</div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The table edges in Panel 3 do not converge toward the scene's established secondary vanishing point.
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <button className="h-8 px-3 rounded-md border border-border text-xs">Show guide</button>
            <button className="h-8 px-3 rounded-md bg-vermilion text-vermilion-foreground text-xs">Learn this skill</button>
            <button className="h-8 px-3 rounded-md border border-border text-xs text-muted-foreground">Dismiss</button>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-border">
        <div className="max-w-4xl mx-auto px-5 py-20 text-center">
          <h2 className="font-serif text-5xl leading-tight">Build your first page.</h2>
          <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
            The Studio is already loaded with a full demo scene from <em>The Last Ember</em>.
            You can pick up a brush in about ten seconds.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link to="/app/projects" className="h-11 px-6 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium">
              Open Studio
            </Link>
            <Link to="/app/projects" className="h-11 px-6 rounded-md border border-border text-sm font-medium">
              Explore demo project
            </Link>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="max-w-7xl mx-auto px-5 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-3"><Logo size={18} /><span>© {new Date().getFullYear()} InkForge</span></div>
            <div className="flex items-center gap-5 font-mono">
              <span>v0.4 · portfolio</span>
              <a href="#" className="hover:text-foreground">Docs</a>
              <a href="#" className="hover:text-foreground">Changelog</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StudioPreview() {
  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden paper-shadow">
      {/* faux top bar */}
      <div className="h-9 border-b border-border flex items-center px-3 gap-2 bg-sidebar text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-vermilion/80" />
        <span>The Last Ember · Ch.3 · Page 4</span>
        <span className="ml-auto flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Saved</span>
      </div>
      <div className="grid grid-cols-[44px_minmax(0,1fr)_180px] h-[440px] bg-canvas">
        {/* tool rail */}
        <div className="border-r border-border bg-sidebar flex flex-col items-center py-2 gap-1">
          {[MousePointer2, Brush, Square, MessageCircle, Type].map((I, i) => (
            <div key={i} className={`h-8 w-8 grid place-items-center rounded ${i === 2 ? "bg-vermilion text-vermilion-foreground" : "text-muted-foreground"}`}>
              <I className="h-4 w-4" />
            </div>
          ))}
        </div>
        {/* canvas */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-4 rounded-sm bg-paper ink-hairline overflow-hidden">
            <img src={panel} alt="" className="w-full h-full object-cover opacity-95" />
            {/* critique marker */}
            <div className="absolute top-3 left-3 h-7 w-7 rounded-full bg-vermilion text-white text-xs font-bold grid place-items-center shadow-md">1</div>
            {/* continuity marker */}
            <div className="absolute top-3 right-3 h-7 w-7 rounded-full bg-gold text-black text-sm font-bold grid place-items-center shadow-md">!</div>
            {/* selected panel outline */}
            <div className="absolute inset-6 border-2 border-vermilion pointer-events-none" />
          </div>
        </div>
        {/* inspector */}
        <div className="border-l border-border bg-sidebar p-3 text-xs">
          <div className="text-[10px] font-mono uppercase tracking-wider text-vermilion mb-1">Critique · 78%</div>
          <div className="font-serif text-[13px] leading-tight mb-1">Perspective inconsistency</div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">Table edges do not converge on the scene's vanishing point.</p>
          <div className="mt-2 space-y-1">
            <button className="w-full h-7 rounded bg-vermilion text-vermilion-foreground text-[11px]">Learn this skill</button>
            <button className="w-full h-7 rounded border border-border text-[11px] text-muted-foreground">Show overlay</button>
          </div>
          <div className="mt-4 pt-3 border-t border-border">
            <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">Continuity</div>
            <div className="flex items-start gap-1.5 text-[11px]"><ShieldCheck className="h-3 w-3 mt-0.5 text-success" /><span>Rain, scar, sword</span></div>
            <div className="flex items-start gap-1.5 text-[11px] text-gold mt-1"><GraduationCap className="h-3 w-3 mt-0.5" /><span>Shoulder hidden in P4</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
