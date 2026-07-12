import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { courses } from "@/data/mock";

export const Route = createFileRoute("/app/learn/courses")({
  head: () => ({ meta: [{ title: "Courses — InkForge AI" }] }),
  component: Courses,
});

function Courses() {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader eyebrow="Learn" title="Courses" description="Focused, evidence-first courses. Every one exists because a recent piece of your art asked for it." />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => (
          <Link key={c.id} to="/app/learn" className="block rounded-xl border border-border bg-surface p-5 hover:border-vermilion transition">
            <div className="aspect-video rounded-md bg-paper ink-hairline mb-4 grid place-items-center text-xs text-muted-foreground">Preview</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-vermilion">{c.level} · {c.duration}</div>
            <div className="font-serif text-lg mt-1 leading-snug">{c.title}</div>
            <div className="text-xs text-muted-foreground mt-2">{c.reason}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
