import { createFileRoute, useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Search, Upload, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { db, uid, type ProjectAsset } from "@/lib/db";
import { downscaleImage } from "@/lib/use-ai-task";

const cats: ProjectAsset["category"][] = ["Character", "Background", "Prop", "Effect", "Speech Bubble", "Upload"];

export const Route = createFileRoute("/app/projects/$projectId/assets")({
  head: () => ({ meta: [{ title: "Assets — InkForge AI" }] }),
  component: AssetsPage,
});

function AssetsPage() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/assets" });
  const [assets, setAssets] = useState<ProjectAsset[]>([]);
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<ProjectAsset["category"] | "All">("All");
  const inputRef = useRef<HTMLInputElement>(null);

  function refresh() {
    setAssets(db.assets.all().filter((a) => a.projectId === projectId));
  }
  useEffect(refresh, [projectId]);

  // Character/location portraits count as assets too, shown alongside uploads.
  const characterAssets: ProjectAsset[] = db.characters.all().filter((c) => c.projectId === projectId && c.portrait).map((c) => ({
    id: `char-${c.id}`, projectId, name: c.name, category: "Character", image: c.portrait!, createdAt: c.createdAt,
  }));

  const all = [...characterAssets, ...assets];
  const filtered = all.filter((a) => (activeCat === "All" || a.category === activeCat) && a.name.toLowerCase().includes(query.toLowerCase()));

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    for (const f of files) {
      try {
        const dataUrl = await downscaleImage(f, 900, 0.8);
        db.assets.save({ id: uid("asset"), projectId, name: f.name.replace(/\.[a-z0-9]+$/i, ""), category: "Upload", image: dataUrl, createdAt: Date.now() });
      } catch {
        /* skip unreadable file */
      }
    }
    refresh();
    e.target.value = "";
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Production"
        title="Assets"
        description="Character portraits, and anything you upload — props, backgrounds, effects."
        actions={
          <button onClick={() => inputRef.current?.click()} className="h-9 px-3 rounded-md bg-vermilion text-vermilion-foreground text-sm inline-flex items-center gap-1.5">
            <Upload className="h-4 w-4" /> Upload
          </button>
        }
      />
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={onUpload} />
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <div className="flex items-center h-9 px-2 rounded-md border border-border w-64">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="ml-2 bg-transparent flex-1 text-sm focus:outline-none" placeholder="Search assets" />
        </div>
        <div className="flex flex-wrap gap-1">
          <button onClick={() => setActiveCat("All")} className={`h-7 px-2.5 rounded-full border text-[11px] ${activeCat === "All" ? "border-vermilion text-vermilion" : "border-border text-muted-foreground"}`}>All</button>
          {cats.map((c) => <button key={c} onClick={() => setActiveCat(c)} className={`h-7 px-2.5 rounded-full border text-[11px] ${activeCat === c ? "border-vermilion text-vermilion" : "border-border text-muted-foreground"}`}>{c}</button>)}
        </div>
      </div>
      {filtered.length === 0 && <p className="text-sm text-muted-foreground">No assets yet — upload some, or add character portraits on the Characters page.</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {filtered.map((it) => (
          <div key={it.id} className="group rounded-md border border-border overflow-hidden bg-paper text-left relative">
            <div className="aspect-square overflow-hidden">
              <img src={it.image} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="p-2 bg-surface border-t border-border">
              <div className="text-[11px] truncate">{it.name}</div>
              <div className="text-[10px] font-mono uppercase text-muted-foreground">{it.category}</div>
            </div>
            {!it.id.startsWith("char-") && (
              <button onClick={() => { db.assets.remove(it.id); refresh(); }} className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-background/90 grid place-items-center opacity-0 group-hover:opacity-100 transition">
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
