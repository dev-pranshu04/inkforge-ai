import { useStudio } from "@/lib/studio-store";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomStrip() {
  const { pages, currentPageId, selectPage, addPage } = useStudio();
  return (
    <div className="h-[92px] shrink-0 border-t border-border bg-sidebar flex items-center gap-2 px-3 overflow-x-auto">
      {pages.map((p, i) => (
        <button
          key={p.id}
          onClick={() => selectPage(p.id)}
          className={cn(
            "h-[70px] w-[50px] shrink-0 rounded-sm border-2 flex flex-col items-center justify-center gap-1 transition-colors",
            p.id === currentPageId ? "border-vermilion bg-accent/60" : "border-border/60 hover:border-border bg-paper"
          )}
          title={p.name}
        >
          <div className="text-[10px] font-mono tabular-nums text-muted-foreground">{i + 1}</div>
        </button>
      ))}
      <button onClick={addPage} className="h-[70px] w-[50px] shrink-0 rounded-sm border-2 border-dashed border-border/60 grid place-items-center text-muted-foreground hover:border-foreground/50 hover:text-foreground transition-colors">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
