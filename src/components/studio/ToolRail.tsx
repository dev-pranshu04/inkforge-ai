import { useStudio, type Tool } from "@/lib/studio-store";
import {
  MousePointer2, Move, Brush, Eraser, Square, MessageCircle, Type,
  Shapes, Minus, Zap, Grid3x3, ImageIcon, Pipette, ZoomIn, Hand,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tools: { id: Tool; icon: React.ComponentType<{ className?: string }>; label: string; shortcut: string; disabled?: boolean }[] = [
  { id: "select", icon: MousePointer2, label: "Select", shortcut: "V" },
  { id: "move", icon: Move, label: "Move", shortcut: "M" },
  { id: "brush", icon: Brush, label: "Brush (pencil/ink/marker/airbrush)", shortcut: "B" },
  { id: "eraser", icon: Eraser, label: "Eraser", shortcut: "E" },
  { id: "panel", icon: Square, label: "Panel frame", shortcut: "F" },
  { id: "bubble", icon: MessageCircle, label: "Speech bubble", shortcut: "S" },
  { id: "text", icon: Type, label: "Caption text", shortcut: "T" },
  { id: "shape", icon: Shapes, label: "Shape", shortcut: "U" },
  { id: "line", icon: Minus, label: "Straight line", shortcut: "L" },
  { id: "speed", icon: Zap, label: "Speed lines — coming soon", shortcut: "", disabled: true },
  { id: "tone", icon: Grid3x3, label: "Screentone — coming soon", shortcut: "", disabled: true },
  { id: "image", icon: ImageIcon, label: "Image — coming soon (use Assets panel)", shortcut: "", disabled: true },
  { id: "eyedrop", icon: Pipette, label: "Eyedropper (samples canvas color)", shortcut: "K" },
  { id: "zoom", icon: ZoomIn, label: "Zoom (click to zoom in, shift-click out)", shortcut: "Z" },
  { id: "hand", icon: Hand, label: "Hand (pan)", shortcut: "H" },
];

export function ToolRail() {
  const { tool, setTool, addPanel, addBubble } = useStudio();
  return (
    <div className="w-[52px] shrink-0 flex flex-col items-center gap-1 py-2 border-r border-border bg-sidebar">
      {tools.map((t) => {
        const Icon = t.icon;
        const active = tool === t.id;
        return (
          <button
            key={t.id}
            disabled={t.disabled}
            onClick={() => {
              if (t.disabled) return;
              setTool(t.id);
              if (t.id === "panel") addPanel();
              if (t.id === "bubble") addBubble();
            }}
            title={t.shortcut ? `${t.label} — ${t.shortcut}` : t.label}
            className={cn(
              "relative h-9 w-9 grid place-items-center rounded-md transition-colors",
              t.disabled
                ? "text-muted-foreground/30 cursor-not-allowed"
                : active
                  ? "bg-vermilion text-vermilion-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
            {active && !t.disabled && (
              <span className="absolute -right-0.5 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-l bg-foreground" />
            )}
          </button>
        );
      })}
    </div>
  );
}
