import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function PageHeader({
  eyebrow, title, description, actions,
}: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-vermilion mb-1.5">
            {eyebrow}
          </div>
        )}
        <h1 className="font-serif text-3xl leading-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StubPage({
  eyebrow, title, description, bullets, primary,
}: {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  primary?: { to: string; label: string };
}) {
  return (
    <div className="p-8">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-xl border border-border bg-surface p-6">
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-3">
            In this workspace
          </div>
          <ul className="space-y-2.5">
            {bullets.map((b) => (
              <li key={b} className="flex gap-3 text-sm">
                <span className="mt-2 h-1 w-3 shrink-0 bg-vermilion rounded-full" />
                <span className="text-foreground/90">{b}</span>
              </li>
            ))}
          </ul>
          {primary && (
            <Link
              to={primary.to}
              className="mt-6 inline-flex items-center h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium hover:opacity-90"
            >
              {primary.label}
            </Link>
          )}
        </div>
        <div className="rounded-xl border border-dashed border-border bg-surface/60 p-6">
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-2">
            Note
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This workspace is scaffolded and connected to the rest of InkForge.
            Open the Studio to experience the full editorial editing loop today.
          </p>
        </div>
      </div>
    </div>
  );
}
