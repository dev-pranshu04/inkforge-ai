import { createFileRoute, useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useEffect, useState } from "react";
import { db, uid, type Character } from "@/lib/db";
import { Plus, Trash2, X } from "lucide-react";
import { downscaleImage } from "@/lib/use-ai-task";

export const Route = createFileRoute("/app/projects/$projectId/characters")({
  head: () => ({ meta: [{ title: "Characters — InkForge AI" }] }),
  component: Characters,
});

function blank(projectId: string): Character {
  return {
    id: uid("char"),
    projectId,
    name: "",
    role: "",
    faction: "",
    appearance: "",
    personality: "",
    motivation: "",
    relationships: "",
    injuries: "",
    secrets: "",
    createdAt: Date.now(),
  };
}

function Characters() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/characters" });
  const [characters, setCharacters] = useState<Character[]>([]);
  const [editing, setEditing] = useState<Character | null>(null);

  function refresh() {
    setCharacters(db.characters.all().filter((c) => c.projectId === projectId));
  }
  useEffect(refresh, [projectId]);

  function save(c: Character) {
    db.characters.save(c);
    refresh();
    setEditing(null);
  }
  function remove(id: string) {
    if (!confirm("Delete this character?")) return;
    db.characters.remove(id);
    refresh();
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Story"
        title="Characters"
        description="Your cast, their state, and the continuity details the Continuity Agent checks against."
        actions={
          <button onClick={() => setEditing(blank(projectId))} className="h-10 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" /> New character
          </button>
        }
      />
      {characters.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No characters yet. Add your first one to start building continuity around them.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {characters.map((c) => (
          <article key={c.id} className="rounded-xl border border-border bg-surface overflow-hidden">
            <div className="grid grid-cols-[140px_1fr]">
              <div className="bg-canvas">
                {c.portrait ? (
                  <img src={c.portrait} alt={c.name} className="h-full w-full object-cover object-top ink-hairline" />
                ) : (
                  <div className="h-full w-full grid place-items-center font-serif text-3xl text-muted-foreground/40">{c.name[0] || "?"}</div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-serif text-xl leading-tight">{c.name || "Unnamed"}</div>
                    <div className="text-xs text-muted-foreground mt-1">{c.role}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => setEditing(c)} className="h-7 px-2 rounded border border-border text-[11px]">Edit</button>
                    <button onClick={() => remove(c.id)} className="h-7 w-7 grid place-items-center rounded border border-border text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-sm">
                  {c.appearance && <Row label="Appearance" value={c.appearance} />}
                  {c.injuries && <Row label="Injuries" value={c.injuries} />}
                  {c.secrets && <Row label="Secrets" value={c.secrets} />}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {editing && <CharacterEditor character={editing} onCancel={() => setEditing(null)} onSave={save} />}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm">{value}</div>
    </div>
  );
}

function CharacterEditor({ character, onCancel, onSave }: { character: Character; onCancel: () => void; onSave: (c: Character) => void }) {
  const [c, setC] = useState<Character>(character);
  const set = <K extends keyof Character>(key: K, value: Character[K]) => setC((prev) => ({ ...prev, [key]: value }));

  async function onPortrait(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await downscaleImage(file, 500, 0.8);
      set("portrait", dataUrl);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not read that image.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4" onClick={onCancel}>
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="font-serif text-xl">{character.name ? "Edit character" : "New character"}</div>
          <button onClick={onCancel}><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            {c.portrait ? <img src={c.portrait} className="h-16 w-16 rounded-md object-cover" /> : <div className="h-16 w-16 rounded-md bg-canvas grid place-items-center text-xs text-muted-foreground">No image</div>}
            <label className="h-9 px-3 rounded-md border border-border text-xs inline-flex items-center cursor-pointer">
              Upload portrait
              <input type="file" accept="image/*" className="hidden" onChange={onPortrait} />
            </label>
          </div>
          <Field label="Name"><input value={c.name} onChange={(e) => set("name", e.target.value)} className="w-full h-9 px-3 rounded-md bg-background border border-border text-sm" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role"><input value={c.role} onChange={(e) => set("role", e.target.value)} className="w-full h-9 px-3 rounded-md bg-background border border-border text-sm" /></Field>
            <Field label="Faction"><input value={c.faction} onChange={(e) => set("faction", e.target.value)} className="w-full h-9 px-3 rounded-md bg-background border border-border text-sm" /></Field>
          </div>
          <Field label="Appearance (used for continuity checks)"><textarea value={c.appearance} onChange={(e) => set("appearance", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm resize-none" /></Field>
          <Field label="Personality"><textarea value={c.personality} onChange={(e) => set("personality", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm resize-none" /></Field>
          <Field label="Motivation"><textarea value={c.motivation} onChange={(e) => set("motivation", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm resize-none" /></Field>
          <Field label="Relationships"><textarea value={c.relationships} onChange={(e) => set("relationships", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm resize-none" /></Field>
          <Field label="Injuries (used for continuity checks)"><textarea value={c.injuries} onChange={(e) => set("injuries", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm resize-none" /></Field>
          <Field label="Secrets / knowledge"><textarea value={c.secrets} onChange={(e) => set("secrets", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm resize-none" /></Field>
        </div>
        <div className="flex items-center justify-end gap-2 mt-5">
          <button onClick={onCancel} className="h-9 px-4 rounded-md border border-border text-sm">Cancel</button>
          <button onClick={() => onSave(c)} disabled={!c.name.trim()} className="h-9 px-4 rounded-md bg-vermilion text-vermilion-foreground text-sm disabled:opacity-50">Save</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
      {children}
    </label>
  );
}
