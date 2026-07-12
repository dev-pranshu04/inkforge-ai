import { createFileRoute, useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useEffect, useState } from "react";
import { db, uid, type Location, type Faction } from "@/lib/db";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/app/projects/$projectId/world")({
  head: () => ({ meta: [{ title: "World — InkForge AI" }] }),
  component: World,
});

function World() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/world" });
  const [locations, setLocations] = useState<Location[]>([]);
  const [factions, setFactions] = useState<Faction[]>([]);

  function refresh() {
    setLocations(db.locations.all().filter((l) => l.projectId === projectId));
    setFactions(db.factions.all().filter((f) => f.projectId === projectId));
  }
  useEffect(refresh, [projectId]);

  function addLocation() {
    db.locations.save({ id: uid("loc"), projectId, name: "New location", description: "", recurringProps: "" });
    refresh();
  }
  function addFaction() {
    db.factions.save({ id: uid("fac"), projectId, name: "New faction", description: "" });
    refresh();
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader eyebrow="Story" title="World" description="Locations and factions the Continuity Agent can check your scenes against." />
      <div className="grid md:grid-cols-2 gap-8">
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Locations</div>
            <button onClick={addLocation} className="h-7 px-2 rounded border border-border text-xs inline-flex items-center gap-1"><Plus className="h-3.5 w-3.5" /> Add</button>
          </div>
          <div className="space-y-3">
            {locations.map((l) => (
              <div key={l.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <input value={l.name} onChange={(e) => { const n = { ...l, name: e.target.value }; db.locations.save(n); refresh(); }} className="font-serif text-lg bg-transparent focus:outline-none flex-1" />
                  <button onClick={() => { db.locations.remove(l.id); refresh(); }}><Trash2 className="h-4 w-4 text-destructive" /></button>
                </div>
                <textarea value={l.description} onChange={(e) => { const n = { ...l, description: e.target.value }; db.locations.save(n); refresh(); }} placeholder="Visual reference, layout, time/weather variations…" rows={2} className="w-full mt-2 bg-transparent text-sm resize-none focus:outline-none text-muted-foreground" />
                <input value={l.recurringProps} onChange={(e) => { const n = { ...l, recurringProps: e.target.value }; db.locations.save(n); refresh(); }} placeholder="Recurring props (used for continuity checks)" className="w-full mt-1 bg-transparent text-xs focus:outline-none" />
              </div>
            ))}
            {locations.length === 0 && <p className="text-sm text-muted-foreground">No locations yet.</p>}
          </div>
        </section>
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Factions</div>
            <button onClick={addFaction} className="h-7 px-2 rounded border border-border text-xs inline-flex items-center gap-1"><Plus className="h-3.5 w-3.5" /> Add</button>
          </div>
          <div className="space-y-3">
            {factions.map((f) => (
              <div key={f.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <input value={f.name} onChange={(e) => { const n = { ...f, name: e.target.value }; db.factions.save(n); refresh(); }} className="font-serif text-lg bg-transparent focus:outline-none flex-1" />
                  <button onClick={() => { db.factions.remove(f.id); refresh(); }}><Trash2 className="h-4 w-4 text-destructive" /></button>
                </div>
                <textarea value={f.description} onChange={(e) => { const n = { ...f, description: e.target.value }; db.factions.save(n); refresh(); }} rows={2} className="w-full mt-2 bg-transparent text-sm resize-none focus:outline-none text-muted-foreground" />
              </div>
            ))}
            {factions.length === 0 && <p className="text-sm text-muted-foreground">No factions yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
