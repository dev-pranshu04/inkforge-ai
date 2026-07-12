import { createFileRoute, useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useEffect, useState } from "react";
import { db, uid, type TimelineEvent } from "@/lib/db";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/app/projects/$projectId/timeline")({
  head: () => ({ meta: [{ title: "Timeline — InkForge AI" }] }),
  component: Timeline,
});

function Timeline() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/timeline" });
  const [events, setEvents] = useState<TimelineEvent[]>([]);

  function refresh() {
    setEvents(db.timeline.all().filter((t) => t.projectId === projectId).sort((a, b) => a.order - b.order));
  }
  useEffect(refresh, [projectId]);

  function add() {
    const order = events.length ? Math.max(...events.map((e) => e.order)) + 1 : 1;
    db.timeline.save({ id: uid("evt"), projectId, title: "New event", when: "", description: "", order });
    refresh();
  }
  function update(e: TimelineEvent, patch: Partial<TimelineEvent>) {
    db.timeline.save({ ...e, ...patch });
    refresh();
  }
  function remove(id: string) {
    db.timeline.remove(id);
    refresh();
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <PageHeader
        eyebrow="Story"
        title="Timeline"
        description="The master story sequence. This is what the Continuity Agent reads to catch out-of-order or contradictory events."
        actions={<button onClick={add} className="h-9 px-3 rounded-md border border-border text-sm inline-flex items-center gap-1.5"><Plus className="h-4 w-4" /> Add event</button>}
      />
      <div className="relative">
        <div className="absolute left-3 top-2 bottom-2 w-px bg-border" />
        <ol className="space-y-4">
          {events.map((e) => (
            <li key={e.id} className="relative pl-10">
              <div className="absolute left-1.5 top-2 h-3 w-3 rounded-full bg-vermilion" />
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start gap-2">
                  <div className="flex-1 space-y-1.5">
                    <input value={e.title} onChange={(ev) => update(e, { title: ev.target.value })} className="font-serif text-lg bg-transparent focus:outline-none w-full" placeholder="Event title" />
                    <input value={e.when} onChange={(ev) => update(e, { when: ev.target.value })} className="text-xs font-mono uppercase tracking-wider text-vermilion bg-transparent focus:outline-none w-full" placeholder="When (e.g. Chapter 3, present)" />
                    <textarea value={e.description} onChange={(ev) => update(e, { description: ev.target.value })} rows={2} className="text-sm text-muted-foreground bg-transparent resize-none focus:outline-none w-full" placeholder="What happens" />
                  </div>
                  <button onClick={() => remove(e.id)}><Trash2 className="h-4 w-4 text-destructive" /></button>
                </div>
              </div>
            </li>
          ))}
        </ol>
        {events.length === 0 && <p className="text-sm text-muted-foreground pl-10">No events yet.</p>}
      </div>
    </div>
  );
}
