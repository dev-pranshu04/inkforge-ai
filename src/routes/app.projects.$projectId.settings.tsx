import { createFileRoute, useParams, Navigate } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useState } from "react";
import { db, type Project } from "@/lib/db";

export const Route = createFileRoute("/app/projects/$projectId/settings")({
  head: () => ({ meta: [{ title: "Project settings — InkForge AI" }] }),
  component: ProjectSettings,
});

function ProjectSettings() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/settings" });
  const existing = db.projects.get(projectId);
  const [p, setP] = useState<Project | undefined>(existing);
  if (!p) return <Navigate to="/app/projects" />;

  function save(patch: Partial<Project>) {
    const updated = { ...p!, ...patch, updatedAt: Date.now() };
    db.projects.save(updated);
    setP(updated);
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <PageHeader eyebrow="Project" title="Project settings" description="Metadata and defaults for this project." />
      <div className="space-y-4">
        <Field label="Title"><input value={p.title} onChange={(e) => save({ title: e.target.value })} className="w-full h-10 px-3 rounded-md bg-surface border border-border text-sm" /></Field>
        <Field label="Format">
          <select value={p.format} onChange={(e) => save({ format: e.target.value as Project["format"] })} className="w-full h-10 px-3 rounded-md bg-surface border border-border text-sm">
            {["Manga", "Manhwa", "Webtoon", "Comic", "Storyboard"].map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select value={p.status} onChange={(e) => save({ status: e.target.value as Project["status"] })} className="w-full h-10 px-3 rounded-md bg-surface border border-border text-sm">
            {["Drafting", "Inking", "Review", "Complete"].map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </Field>
        <Field label="Premise"><textarea value={p.premise} onChange={(e) => save({ premise: e.target.value })} rows={3} className="w-full px-3 py-2 rounded-md bg-surface border border-border text-sm resize-none" /></Field>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-2">{label}</div>
      {children}
    </label>
  );
}
