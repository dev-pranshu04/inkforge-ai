import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useStudio, type StudioMode } from "@/lib/studio-store";
import { db } from "@/lib/db";
import {
  ChevronLeft, Undo2, Redo2, ZoomIn, ZoomOut, Maximize2, Grid3x3, Ruler,
  ShieldCheck, Sparkles, Download, Eye, EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const modes: StudioMode[] = ["draw", "layout", "write", "review", "preview"];

export function TopToolbar({ projectId }: { projectId: string }) {
  const {
    zoom, setZoom, undo, redo, showGuides, showRulers, toggleGuides, toggleRulers,
    mode, setMode, setInspectorTab, autosaveAt, exportPNG, pages, currentPageId, selectPage,
  } = useStudio();

  const project = db.projects.get(projectId);
  const chapters = db.chapters.all().filter((c) => c.projectId === projectId).sort((a, b) => a.n - b.n);

  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);
  const secondsAgo = now == null ? null : Math.max(0, Math.floor((now - autosaveAt) / 1000));

  return (
    <div className="h-14 shrink-0 flex items-center gap-2 px-3 border-b border-border bg-sidebar">
      <Link
        to="/app/projects/$projectId"
        params={{ projectId }}
        className="h-8 inline-flex items-center gap-1 px-2 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-accent"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> Project
      </Link>
      <div className="hidden md:flex items-center gap-2 pl-2 border-l border-border">
        <span className="font-serif text-sm truncate max-w-[140px]">{project?.title ?? "Untitled"}</span>
        {chapters.length > 0 && (
          <span className="text-xs text-muted-foreground">{chapters.find((c) => c.status === "In Production")?.title ?? chapters[0].title}</span>
        )}
        <select
          value={currentPageId ?? ""}
          onChange={(e) => selectPage(e.target.value)}
          className="bg-transparent text-xs text-muted-foreground border-none focus:outline-none"
        >
          {pages.map((p, i) => (
            <option key={p.id} value={p.id}>{p.name} ({i + 1}/{pages.length})</option>
          ))}
        </select>
      </div>

      <div className="flex-1 flex items-center justify-center gap-1">
        <IconBtn onClick={undo} title="Undo (⌘Z)"><Undo2 className="h-4 w-4" /></IconBtn>
        <IconBtn onClick={redo} title="Redo (⌘⇧Z)"><Redo2 className="h-4 w-4" /></IconBtn>
        <div className="mx-1 h-5 w-px bg-border" />
        <IconBtn onClick={() => setZoom(zoom * 0.9)} title="Zoom out"><ZoomOut className="h-4 w-4" /></IconBtn>
        <span className="font-mono text-xs tabular-nums w-12 text-center text-muted-foreground">
          {(zoom * 100).toFixed(0)}%
        </span>
        <IconBtn onClick={() => setZoom(zoom * 1.1)} title="Zoom in"><ZoomIn className="h-4 w-4" /></IconBtn>
        <IconBtn onClick={() => setZoom(0.55)} title="Fit page"><Maximize2 className="h-4 w-4" /></IconBtn>
        <div className="mx-1 h-5 w-px bg-border" />
        <IconBtn onClick={toggleGuides} active={showGuides} title="Guides"><Grid3x3 className="h-4 w-4" /></IconBtn>
        <IconBtn onClick={toggleRulers} active={showRulers} title="Rulers"><Ruler className="h-4 w-4" /></IconBtn>
        <div className="mx-2 h-6 w-px bg-border" />
        <div className="flex items-center rounded-md border border-border overflow-hidden">
          {modes.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "px-2.5 h-7 text-[11px] font-mono uppercase tracking-wider transition-colors",
                mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success" /> {secondsAgo == null ? "Autosaved" : `Saved ${secondsAgo}s ago`}
        </span>
        <IconBtn onClick={() => setInspectorTab("Critique")} title="Open AI critique panel">
          <Sparkles className="h-4 w-4" />
        </IconBtn>
        <IconBtn onClick={() => setInspectorTab("Continuity")} title="Open continuity panel">
          <ShieldCheck className="h-4 w-4" />
        </IconBtn>
        <IconBtn onClick={() => { setMode(mode === "preview" ? "layout" : "preview"); toast(mode === "preview" ? "Exited preview" : "Preview mode — chrome hidden, press again to exit"); }} title="Preview" active={mode === "preview"}>
          {mode === "preview" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </IconBtn>
        <button
          onClick={() => {
            exportPNG(`${projectId}-page.png`);
            toast.success("Page exported", { description: "Downloaded as PNG." });
          }}
          className="h-8 inline-flex items-center gap-1.5 px-3 rounded-md bg-vermilion text-vermilion-foreground text-xs font-medium hover:opacity-90"
        >
          <Download className="h-3.5 w-3.5" /> Export
        </button>
      </div>
    </div>
  );
}

function IconBtn({
  children, onClick, title, active,
}: { children: React.ReactNode; onClick?: () => void; title: string; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        "h-8 w-8 grid place-items-center rounded-md transition-colors",
        active ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-accent"
      )}
    >
      {children}
    </button>
  );
}
