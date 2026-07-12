import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Bell, ShieldAlert, Sparkles, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";
import { db, type NotificationItem } from "@/lib/db";

export const Route = createFileRoute("/app/notifications")({
  head: () => ({ meta: [{ title: "Notifications — InkForge AI" }] }),
  component: Notifications,
});

const icons: Record<NotificationItem["kind"], typeof Bell> = {
  critique: Sparkles,
  continuity: ShieldAlert,
  lesson: GraduationCap,
  system: Bell,
};

function Notifications() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  useEffect(() => {
    const all = db.notifications.all().sort((a, b) => b.at - a.at);
    setItems(all);
    all.forEach((n) => { if (!n.read) db.notifications.save({ ...n, read: true }); });
  }, []);

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <PageHeader eyebrow="More" title="Notifications" description="Everything that's happened while you were creating." />
      {items.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
      <div className="rounded-xl border border-border bg-surface divide-y divide-border">
        {items.map((n) => {
          const Icon = icons[n.kind];
          return (
            <div key={n.id} className="p-4 flex items-start gap-3">
              <Icon className="h-4 w-4 text-vermilion mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="text-sm">{n.text}</div>
                <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{new Date(n.at).toLocaleString()}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
