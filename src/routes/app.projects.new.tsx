import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { db, uid, type ProjectFormat } from "@/lib/db";

export const Route = createFileRoute("/app/projects/new")({
  head: () => ({ meta: [{ title: "New project — InkForge AI" }] }),
  component: NewProject,
});

const formats: ProjectFormat[] = ["Manga", "Manhwa", "Webtoon", "Comic", "Storyboard"];

function NewProject() {
  const navigate = useNavigate();
  const [format, setFormat] = useState<ProjectFormat>("Manga");
  const [title, setTitle] = useState("");
  const [premise, setPremise] = useState("");
  const [mainCharacter, setMainCharacter] = useState("");

  function create() {
    const id = uid("proj");
    const now = Date.now();
    db.projects.save({
      id,
      title: title.trim() || "Untitled Story",
      format,
      premise: premise.trim(),
      status: "Drafting",
      createdAt: now,
      updatedAt: now,
    });
    db.storyBible.save({
      projectId: id,
      premise: premise.trim(),
      genre: "",
      themes: "",
      tone: "",
      targetAudience: "",
      worldRules: "",
      powerSystem: "",
      synopsis: "",
    });
    if (mainCharacter.trim()) {
      db.characters.save({
        id: uid("char"),
        projectId: id,
        name: mainCharacter.trim(),
        role: "Main character",
        faction: "",
        appearance: "",
        personality: "",
        motivation: "",
        relationships: "",
        injuries: "",
        secrets: "",
        createdAt: now,
      });
    }
    navigate({ to: "/app/projects/$projectId", params: { projectId: id } });
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <PageHeader eyebrow="Create" title="New project" description="A quick guided setup. You can adjust everything later." />
      <div className="space-y-6">
        <Field label="Format">
          <div className="flex flex-wrap gap-2">
            {formats.map((f) => (
              <button key={f} onClick={() => setFormat(f)} className={cn("h-9 px-3 rounded-md border text-sm", format === f ? "border-vermilion bg-vermilion/10" : "border-border hover:border-foreground/50")}>{f}</button>
            ))}
          </div>
        </Field>
        <Field label="Working title">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled Story" className="w-full h-11 px-3 rounded-md bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-vermilion" />
        </Field>
        <Field label="Premise (optional)">
          <textarea value={premise} onChange={(e) => setPremise(e.target.value)} rows={4} placeholder="One sentence you'd tell a friend about this story…" className="w-full rounded-md bg-surface border border-border p-3 focus:outline-none focus:ring-1 focus:ring-vermilion resize-none" />
        </Field>
        <Field label="Main character (optional)">
          <input value={mainCharacter} onChange={(e) => setMainCharacter(e.target.value)} placeholder="Their name" className="w-full h-11 px-3 rounded-md bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-vermilion" />
        </Field>
        <div className="flex items-center justify-end gap-2 pt-2">
          <Link to="/app/projects" className="h-10 px-4 rounded-md border border-border text-sm inline-flex items-center">Cancel</Link>
          <button onClick={create} className="h-10 px-5 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-2">
            Create project <ArrowRight className="h-4 w-4" />
          </button>
        </div>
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
