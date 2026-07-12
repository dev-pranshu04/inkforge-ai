import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/shell/Logo";
import mira from "@/assets/manga/panel-mira-watching.jpg";

export const Route = createFileRoute("/auth/sign-up")({
  head: () => ({ meta: [{ title: "Create your account — InkForge AI" }] }),
  component: SignUp,
});

function SignUp() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
      <div className="hidden lg:flex relative bg-ink-black overflow-hidden">
        <img src={mira} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
        <div className="relative z-10 mt-auto p-10">
          <blockquote className="font-serif text-2xl leading-snug max-w-md">
            "Notices patterns. Forgets nothing."
          </blockquote>
          <div className="mt-3 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
            Mira Solen · Palace Archivist
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-center px-6 sm:px-16">
        <Link to="/" className="mb-10"><Logo /></Link>
        <h1 className="font-serif text-3xl leading-tight">Begin your story.</h1>
        <p className="text-sm text-muted-foreground mt-1">Create an account and open the Studio with a demo project already loaded.</p>
        <form className="mt-8 space-y-4 max-w-sm">
          <button type="button" className="w-full h-10 rounded-md border border-border text-sm hover:border-foreground">
            Continue with Google
          </button>
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1">Name</div>
            <input type="text" className="w-full h-10 px-3 rounded-md bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-vermilion text-sm" />
          </label>
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1">Email</div>
            <input type="email" className="w-full h-10 px-3 rounded-md bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-vermilion text-sm" />
          </label>
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1">Password</div>
            <input type="password" className="w-full h-10 px-3 rounded-md bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-vermilion text-sm" />
          </label>
          <Link to="/onboarding" className="block w-full h-10 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium grid place-items-center">
            Create account
          </Link>
          <div className="text-xs text-muted-foreground text-center">
            Have an account? <Link to="/auth/sign-in" className="text-foreground hover:underline">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
