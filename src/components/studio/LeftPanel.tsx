import { useState } from "react";
import { useStudio } from "@/lib/studio-store";
import { Eye, EyeOff, Lock, Unlock, Plus, Copy, Trash2, FileText, Layers as LayersIcon, Package, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import { db } from "@/lib/db";

type Tab = "pages" | "layers" | "assets" | "templates";

export function LeftPanel() {
  const [tab, setTab] = useState<Tab>("layers");
  return (
    <div className="w-[264px] shrink-0 flex flex-col border-r border-border bg-sidebar">
      <div className="flex items-center border-b border-border">
        {([
          ["pages", FileText, "Pages"],
          ["layers", LayersIcon, "Layers"],
          ["assets", Package, "Assets"],
          ["templates", LayoutGrid, "Templates"],
        ] as const).map(([id, Icon, label]) => (
          <button
            key={id}
            onClick={() => setTab(id as Tab)}
            className={cn(
              "flex-1 h-10 flex items-center justify-center gap-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors",
              tab === id ? "text-foreground bg-accent border-b-2 border-vermilion" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {tab === "pages" && <PagesTab />}
        {tab === "layers" && <LayersTab />}
        {tab === "assets" && <AssetsTab />}
        {tab === "templates" && <TemplatesTab />}
      </div>
    </div>
  );
}

function PagesTab() {
  const { pages, currentPageId, selectPage, addPage, duplicatePage, deletePage, renamePage } = useStudio();
  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">{pages.length} page{pages.length === 1 ? "" : "s"}</span>
        <button onClick={addPage} className="h-6 w-6 grid place-items-center rounded hover:bg-accent text-muted-foreground hover:text-foreground">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <ul className="space-y-2">
        {pages.map((p, i) => (
          <li key={p.id} className="group">
            <div className={cn("w-full flex gap-3 items-center p-2 rounded-md border transition-colors", p.id === currentPageId ? "border-vermilion bg-accent/60" : "border-border/60 hover:border-border hover:bg-accent/40")}>
              <button onClick={() => selectPage(p.id)} className="flex gap-3 items-center flex-1 min-w-0 text-left">
                <div className="h-16 w-12 shrink-0 bg-paper rounded-sm ink-hairline" />
                <div className="min-w-0">
                  <input
                    value={p.name}
                    onChange={(e) => renamePage(p.id, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono text-xs bg-transparent focus:outline-none w-full truncate"
                  />
                  <div className="text-[10px] text-muted-foreground">{p.id === currentPageId ? "Editing now" : `Page ${i + 1}`}</div>
                </div>
              </button>
              <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 shrink-0">
                <button onClick={() => duplicatePage(p.id)} title="Duplicate" className="h-6 w-6 grid place-items-center rounded hover:bg-accent text-muted-foreground"><Copy className="h-3.5 w-3.5" /></button>
                {pages.length > 1 && (
                  <button onClick={() => { if (confirm("Delete this page?")) deletePage(p.id); }} title="Delete" className="h-6 w-6 grid place-items-center rounded hover:bg-accent text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LayersTab() {
  const { layers, toggleLayer, currentPageId, pages } = useStudio();
  const page = pages.find((p) => p.id === currentPageId);
  return (
    <div className="p-2">
      <div className="flex items-center justify-between px-2 py-1 mb-1">
        <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">{page?.name ?? "Page"}</span>
      </div>
      <ul className="space-y-0.5">
        {layers.map((l) => (
          <li key={l.id} className="flex items-center gap-2 pl-2 pr-1 h-9 rounded-md hover:bg-accent/50 group">
            <button onClick={() => toggleLayer(l.id, "visible")} className="text-muted-foreground hover:text-foreground">
              {l.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
            <button onClick={() => toggleLayer(l.id, "locked")} className="text-muted-foreground hover:text-foreground">
              {l.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            </button>
            <div className="h-6 w-6 shrink-0 rounded-sm bg-foreground/10 ink-hairline" />
            <span className="text-sm flex-1 truncate">{l.name}</span>
          </li>
        ))}
      </ul>
      <p className="px-2 pt-2 text-[10px] text-muted-foreground leading-relaxed">Dialogue and Panel Frames map to bubbles and panel borders. The others are organizational for now — everything you draw goes on one drawing surface per page.</p>
    </div>
  );
}

function AssetsTab() {
  const { currentProjectId, panels, selectedId, updatePanel, addPanel } = useStudio();
  const [query, setQuery] = useState("");
  if (!currentProjectId) return <p className="p-3 text-xs text-muted-foreground">Open a project first.</p>;

  const portraits = db.characters.all().filter((c) => c.projectId === currentProjectId && c.portrait).map((c) => ({ label: c.name, src: c.portrait! }));
  const uploads = db.assets.all().filter((a) => a.projectId === currentProjectId).map((a) => ({ label: a.name, src: a.image }));
  const items = [...portraits, ...uploads].filter((it) => it.label.toLowerCase().includes(query.toLowerCase()));

  function insert(src: string) {
    const selectedPanel = panels.find((p) => p.id === selectedId);
    if (selectedPanel) {
      updatePanel(selectedPanel.id, { image: src });
    } else {
      addPanel();
      const newId = useStudio.getState().selectedId;
      if (newId) updatePanel(newId, { image: src });
    }
  }

  return (
    <div className="p-3">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search assets" className="w-full h-8 mb-3 px-2 rounded-md bg-background border border-border text-xs focus:outline-none focus:ring-1 focus:ring-vermilion" />
      {items.length === 0 && <p className="text-xs text-muted-foreground">No assets yet. Add character portraits or upload assets from the project's Assets page.</p>}
      <div className="grid grid-cols-2 gap-2">
        {items.map((it, i) => (
          <button key={i} onClick={() => insert(it.src)} title="Click to insert into the selected panel (or a new one)" className="group aspect-square rounded-md overflow-hidden border border-border relative bg-paper">
            <img src={it.src} alt={it.label} loading="lazy" className="h-full w-full object-cover opacity-90 group-hover:opacity-100 transition" />
            <div className="absolute inset-x-0 bottom-0 bg-background/80 px-1.5 py-1 text-[10px] font-mono truncate text-left text-foreground">{it.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

const templates: { name: string; rects: { x: number; y: number; w: number; h: number }[] }[] = [
  { name: "Traditional 4-panel", rects: [{ x: 60, y: 60, w: 1080, h: 380 }, { x: 60, y: 460, w: 520, h: 380 }, { x: 620, y: 460, w: 520, h: 380 }, { x: 60, y: 860, w: 1080, h: 500 }] },
  { name: "3-panel vertical stack", rects: [{ x: 60, y: 60, w: 1080, h: 500 }, { x: 60, y: 580, w: 1080, h: 500 }, { x: 60, y: 1100, w: 1080, h: 500 }] },
  { name: "Dialogue-heavy 6-grid", rects: [
    { x: 60, y: 60, w: 350, h: 380 }, { x: 430, y: 60, w: 350, h: 380 }, { x: 800, y: 60, w: 340, h: 380 },
    { x: 60, y: 460, w: 350, h: 380 }, { x: 430, y: 460, w: 350, h: 380 }, { x: 800, y: 460, w: 340, h: 380 },
  ] },
  { name: "Splash page", rects: [{ x: 40, y: 40, w: 1120, h: 1620 }] },
  { name: "Action diagonal", rects: [{ x: 60, y: 60, w: 700, h: 420 }, { x: 800, y: 340, w: 340, h: 420 }, { x: 60, y: 520, w: 1080, h: 800 }] },
];

function TemplatesTab() {
  const applyTemplate = useStudio((s) => s.applyTemplate);
  return (
    <div className="p-3 space-y-2">
      {templates.map((t) => (
        <button
          key={t.name}
          onClick={() => { if (confirm(`Replace the current page's panels with "${t.name}"?`)) applyTemplate(t.rects); }}
          className="w-full p-3 border border-border rounded-md text-left hover:border-vermilion hover:bg-accent/40 transition"
        >
          <div className="text-sm">{t.name}</div>
          <div className="text-[10px] text-muted-foreground font-mono">{t.rects.length} panel{t.rects.length === 1 ? "" : "s"} · tap to apply</div>
        </button>
      ))}
    </div>
  );
}
