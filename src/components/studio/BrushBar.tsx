import { useStudio, type BrushType } from "@/lib/studio-store";
import { Pencil, PenTool, Highlighter, SprayCan } from "lucide-react";
import { cn } from "@/lib/utils";

const brushes: { id: BrushType; icon: typeof Pencil; label: string }[] = [
  { id: "pencil", icon: Pencil, label: "Pencil" },
  { id: "ink", icon: PenTool, label: "Ink pen" },
  { id: "marker", icon: Highlighter, label: "Marker" },
  { id: "airbrush", icon: SprayCan, label: "Airbrush" },
];

const swatches = ["#0B0B0D", "#E14B3F", "#C8A66A", "#2E6F5E", "#3B5BA5", "#FAF7EC"];

export function BrushBar() {
  const { tool, brushTool, setBrushTool, brushColor, setBrushColor, brushSize, setBrushSize, brushOpacity, setBrushOpacity, eraserSize, setEraserSize } = useStudio();

  if (tool !== "brush" && tool !== "eraser") return null;

  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 rounded-lg border border-border bg-surface/95 backdrop-blur px-3 h-11 shadow-sm">
      {tool === "brush" && (
        <>
          <div className="flex items-center gap-0.5">
            {brushes.map((b) => {
              const Icon = b.icon;
              const active = brushTool === b.id;
              return (
                <button
                  key={b.id}
                  title={b.label}
                  onClick={() => setBrushTool(b.id)}
                  className={cn("h-7 w-7 grid place-items-center rounded", active ? "bg-vermilion text-vermilion-foreground" : "text-muted-foreground hover:bg-accent")}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
          <div className="w-px h-6 bg-border" />
          <div className="flex items-center gap-1">
            {swatches.map((c) => (
              <button
                key={c}
                onClick={() => setBrushColor(c)}
                title={c}
                className={cn("h-5 w-5 rounded-full border", brushColor === c ? "ring-2 ring-vermilion ring-offset-1 ring-offset-surface" : "border-border")}
                style={{ background: c }}
              />
            ))}
            <input type="color" value={brushColor} onChange={(e) => setBrushColor(e.target.value)} className="h-5 w-5 rounded cursor-pointer border-none bg-transparent p-0" title="Custom color" />
          </div>
          <div className="w-px h-6 bg-border" />
          <label className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
            Size
            <input type="range" min={1} max={40} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-20 accent-vermilion" />
            <span className="w-6 tabular-nums">{brushSize}</span>
          </label>
          <label className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
            Opacity
            <input type="range" min={5} max={100} value={Math.round(brushOpacity * 100)} onChange={(e) => setBrushOpacity(Number(e.target.value) / 100)} className="w-16 accent-vermilion" />
            <span className="w-8 tabular-nums">{Math.round(brushOpacity * 100)}%</span>
          </label>
        </>
      )}
      {tool === "eraser" && (
        <label className="flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
          Eraser size
          <input type="range" min={6} max={120} value={eraserSize} onChange={(e) => setEraserSize(Number(e.target.value))} className="w-28 accent-vermilion" />
          <span className="w-8 tabular-nums">{eraserSize}px</span>
        </label>
      )}
    </div>
  );
}
