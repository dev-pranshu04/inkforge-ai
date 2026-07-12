import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Check, Download, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { db } from "@/lib/db";
import JSZip from "jszip";

export const Route = createFileRoute("/app/projects/$projectId/export")({
  head: () => ({ meta: [{ title: "Export — InkForge AI" }] }),
  component: ExportPage,
});

function dataUrlToBlob(dataUrl: string) {
  return fetch(dataUrl).then((r) => r.blob());
}

function ExportPage() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/export" });
  const p = db.projects.get(projectId);
  const bible = db.storyBible.get(projectId);
  const characters = db.characters.all().filter((c) => c.projectId === projectId);
  const report = db.continuityReports.all().filter((r) => r.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt)[0];
  const openIssues = report?.issues.filter((i) => i.severity !== "ok" && !i.resolved) ?? [];
  const [busy, setBusy] = useState(false);

  const checks = [
    { label: "Premise set", ok: !!bible?.premise },
    { label: "At least one character", ok: characters.length > 0 },
    { label: "Continuity check run", ok: !!report },
    { label: "No unresolved continuity issues", ok: openIssues.length === 0, note: openIssues.length > 0 ? `${openIssues.length} open issue${openIssues.length === 1 ? "" : "s"}` : undefined },
  ];

  async function prepareArchive() {
    setBusy(true);
    try {
      const zip = new JSZip();
      zip.file("story-bible.json", JSON.stringify(bible, null, 2));
      zip.file("characters.json", JSON.stringify(characters, null, 2));
      const portraits = zip.folder("portraits");
      for (const c of characters) {
        if (c.portrait) {
          const blob = await dataUrlToBlob(c.portrait);
          portraits?.file(`${c.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.jpg`, blob);
        }
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${p?.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() ?? "project"}-archive.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <PageHeader eyebrow="Project" title="Export" description="Export your project data, or export individual pages as PNG from inside the Studio." />
      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Pre-export checks</div>
          <ul className="space-y-2 text-sm mb-6">
            {checks.map((c) => (
              <li key={c.label} className={`flex items-start gap-2 ${c.ok ? "" : "text-gold"}`}>
                <Check className={`h-4 w-4 mt-0.5 ${c.ok ? "text-success" : "text-gold"}`} />
                <span>{c.label}{c.note && <span className="text-xs text-muted-foreground"> — {c.note}</span>}</span>
              </li>
            ))}
          </ul>
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Page export</div>
          <p className="text-sm text-muted-foreground mb-3">Individual manga pages are exported as PNG directly from the Studio's Export button, so you can review the page before downloading.</p>
          <Link to="/app/projects/$projectId/studio" params={{ projectId }} className="h-9 px-3 rounded-md border border-border text-sm inline-flex items-center gap-1.5">
            Open Studio <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Project archive</div>
          <p className="text-xs text-muted-foreground mb-4">Bundles your story bible, character sheets, and portraits into a .zip you can back up or hand off.</p>
          <button onClick={prepareArchive} disabled={busy} className="w-full h-10 rounded-md bg-vermilion text-vermilion-foreground text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {busy ? "Preparing…" : "Download archive"}
          </button>
        </div>
      </div>
    </div>
  );
}
