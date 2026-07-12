import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { TopToolbar } from "@/components/studio/TopToolbar";
import { ToolRail } from "@/components/studio/ToolRail";
import { LeftPanel } from "@/components/studio/LeftPanel";
import { Inspector } from "@/components/studio/Inspector";
import { BottomStrip } from "@/components/studio/BottomStrip";
import { LearnDrawer } from "@/components/studio/LearnDrawer";
import { BrushBar } from "@/components/studio/BrushBar";
import { useStudio } from "@/lib/studio-store";

export const Route = createFileRoute("/app/projects/$projectId/studio")({
  head: () => ({ meta: [{ title: "Studio — InkForge AI" }] }),
  component: StudioRoute,
});

function StudioRoute() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/studio" });
  const [mounted, setMounted] = useState(false);
  const loadProject = useStudio((s) => s.loadProject);
  useEffect(() => {
    loadProject(projectId);
    setMounted(true);
  }, [projectId, loadProject]);

  // Keyboard shortcuts
  const setTool = useStudio((s) => s.setTool);
  const undo = useStudio((s) => s.undo);
  const redo = useStudio((s) => s.redo);
  const del = useStudio((s) => s.deleteSelected);
  const dup = useStudio((s) => s.duplicateSelected);
  const setBrushTool = useStudio((s) => s.setBrushTool);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (mod && ((e.key.toLowerCase() === "z" && e.shiftKey) || e.key.toLowerCase() === "y")) { e.preventDefault(); redo(); return; }
      if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); dup(); return; }
      if (e.key === "Delete" || e.key === "Backspace") { del(); return; }
      const brushKeys: Record<string, Parameters<typeof setBrushTool>[0]> = { "1": "pencil", "2": "ink", "3": "marker", "4": "airbrush" };
      if (brushKeys[e.key]) { setBrushTool(brushKeys[e.key]); setTool("brush"); return; }
      const map: Record<string, Parameters<typeof setTool>[0]> = {
        v: "select", b: "brush", e: "eraser", f: "panel", t: "text", h: "hand", z: "zoom", u: "shape", l: "line", k: "eyedrop",
      };
      if (map[e.key.toLowerCase()]) setTool(map[e.key.toLowerCase()]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setTool, undo, redo, del, dup, setBrushTool]);

  const mode = useStudio((s) => s.mode);
  const isPreview = mode === "preview";

  return (
    <div className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      <TopToolbar projectId={projectId} />
      <div className="flex-1 min-h-0 flex">
        {!isPreview && <ToolRail />}
        {!isPreview && <LeftPanel />}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          <div className="flex-1 min-h-0 relative">
            {mounted ? <CanvasHost /> : <div className="h-full grid place-items-center text-muted-foreground text-xs font-mono">Loading canvas…</div>}
            {!isPreview && <BrushBar />}
          </div>
          {!isPreview && <BottomStrip />}
        </div>
        {!isPreview && <Inspector />}
      </div>
      {!isPreview && <LearnDrawer />}
    </div>
  );
}

function CanvasHost() {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [ref, setRef] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!ref) return;
    const ro = new ResizeObserver(() => {
      const r = ref.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(ref);
    const r = ref.getBoundingClientRect();
    setSize({ w: r.width, h: r.height });
    return () => ro.disconnect();
  }, [ref]);

  // Lazy import Konva canvas to avoid SSR issues even with ssr:false safety net.
  const [Comp, setComp] = useState<null | React.ComponentType<{ width: number; height: number }>>(null);
  useEffect(() => {
    let mounted = true;
    import("@/components/studio/StudioCanvas").then((m) => { if (mounted) setComp(() => m.StudioCanvas); });
    return () => { mounted = false; };
  }, []);

  return (
    <div ref={setRef} className="absolute inset-0">
      {Comp && size && <Comp width={size.w} height={size.h} />}
    </div>
  );
}
