import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { useState } from "react";
import { db, type Settings as SettingsT } from "@/lib/db";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "Settings — InkForge AI" }] }),
  component: Settings,
});

function Settings() {
  const [s, setS] = useState<SettingsT>(() => db.settings.get());
  function save(patch: Partial<SettingsT>) {
    const next = { ...s, ...patch };
    setS(next);
    db.settings.save(next);
  }

  function clearAllData() {
    if (!confirm("This deletes every project, character, submission and setting stored in this browser. This cannot be undone. Continue?")) return;
    localStorage.clear();
    location.reload();
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <PageHeader eyebrow="You" title="Settings" description="Everything here is stored only in this browser — there's no account or server." />
      <div className="space-y-4">
        <Group title="AI behaviour">
          <Row label="Mentor personality">
            <select value={s.mentorPersonality} onChange={(e) => save({ mentorPersonality: e.target.value as SettingsT["mentorPersonality"] })} className="h-8 bg-transparent border border-border rounded px-2 text-sm">
              {["Friendly Teacher", "Strict Mangaka", "Professional Editor", "Calm Art Coach"].map((m) => <option key={m}>{m}</option>)}
            </select>
          </Row>
        </Group>
        <Group title="Editor preferences">
          <Row label="Reading direction">
            <select value={s.readingDirection} onChange={(e) => save({ readingDirection: e.target.value as SettingsT["readingDirection"] })} className="h-8 bg-transparent border border-border rounded px-2 text-sm">
              <option value="left-to-right">Left to right</option>
              <option value="right-to-left">Right to left (traditional manga)</option>
            </select>
          </Row>
        </Group>
        <Group title="Appearance">
          <Row label="Theme">
            <select value={s.theme} onChange={(e) => save({ theme: e.target.value as SettingsT["theme"] })} className="h-8 bg-transparent border border-border rounded px-2 text-sm">
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </Row>
        </Group>
        <Group title="Data & privacy">
          <Row label="All data is local to this browser only">
            <span className="text-[11px] font-mono text-muted-foreground">No server</span>
          </Row>
          <Row label="Clear all data">
            <button onClick={clearAllData} className="h-8 px-3 rounded-md border border-destructive/40 text-destructive text-xs">Delete everything</button>
          </Row>
        </Group>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="px-5 py-3 border-b border-border text-[11px] font-mono uppercase tracking-widest text-muted-foreground">{title}</div>
      <ul className="divide-y divide-border">{children}</ul>
    </div>
  );
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="px-5 py-3 flex items-center justify-between text-sm gap-3">
      <span>{label}</span>
      {children}
    </li>
  );
}
