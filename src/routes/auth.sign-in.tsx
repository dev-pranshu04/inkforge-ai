import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/shell/Logo";
import panel from "@/assets/manga/panel-arin-entrance.jpg";

export const Route = createFileRoute("/auth/sign-in")({
  head: () => ({ meta: [{ title: "Sign in — InkForge AI" }] }),
  component: SignIn,
});

function SignIn() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
      <div className="hidden lg:flex relative bg-ink-black overflow-hidden">
        <img src={panel} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
        <div className="relative z-10 mt-auto p-10">
          <blockquote className="font-serif text-2xl leading-snug max-w-md">
            "I have not come to ask forgiveness."
          </blockquote>
          <div className="mt-3 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
            The Last Ember · Ch. 3
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-center px-6 sm:px-16">
        <Link to="/" className="mb-10"><Logo /></Link>
        <h1 className="font-serif text-3xl leading-tight">Welcome back.</h1>
        <p className="text-sm text-muted-foreground mt-1">Sign in to continue where your story left off.</p>
        <form className="mt-8 space-y-4 max-w-sm">
          <button type="button" className="w-full h-10 rounded-md border border-border text-sm hover:border-foreground">
            Continue with Google
          </button>
          <div className="relative"><div className="h-px bg-border" /><span className="absolute inset-x-0 -top-2 text-center text-[10px] font-mono uppercase tracking-widest text-muted-foreground"><span className="bg-background px-2">or</span></span></div>
          <label className="block">
            <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1">Email</div>
            <input type="email" className="w-full h-10 px-3 rounded-md bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-vermilion text-sm" />
          </label>
          <label className="block">
            <div className="flex items-center justify-between mb-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Password</div>
              <a href="#" className="text-[11px] text-muted-foreground hover:text-foreground">Forgot?</a>
            </div>
            <input type="password" className="w-full h-10 px-3 rounded-md bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-vermilion text-sm" />
          </label>
          <Link to="/app" className="block w-full h-10 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium grid place-items-center">
            Sign in
          </Link>
          <div className="text-xs text-muted-foreground text-center">
            No account? <Link to="/auth/sign-up" className="text-foreground hover:underline">Create one</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
