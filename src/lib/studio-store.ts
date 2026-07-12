import { create } from "zustand";
import type Konva from "konva";
import { initialPage, type PanelDef, type BubbleDef } from "@/data/mock";
import { db } from "@/lib/db";

export type Tool =
  | "select" | "move" | "brush" | "eraser" | "panel" | "bubble" | "text"
  | "shape" | "line" | "speed" | "tone" | "image" | "eyedrop" | "zoom" | "hand";

export type StudioMode = "draw" | "layout" | "write" | "review" | "preview";
export type BrushType = "pencil" | "ink" | "marker" | "airbrush";
export type ShapeKind = "rect" | "ellipse";

export interface StrokePoint { x: number; y: number; p: number }
export interface Stroke {
  id: string;
  brush: BrushType;
  color: string;
  size: number;
  opacity: number;
  points: StrokePoint[];
  seed: number;
}
export interface ShapeDef {
  id: string;
  kind: ShapeKind;
  x: number; y: number; w: number; h: number;
  color: string;
  strokeWidth: number;
}

interface Layer { id: string; name: string; visible: boolean; locked: boolean }

interface HistorySnapshot {
  panels: PanelDef[]; bubbles: BubbleDef[]; strokes: Stroke[]; shapes: ShapeDef[];
}

interface StudioState {
  tool: Tool;
  mode: StudioMode;
  zoom: number;
  showGuides: boolean;
  showRulers: boolean;
  selectedId: string | null;
  panels: PanelDef[];
  bubbles: BubbleDef[];
  strokes: Stroke[];
  shapes: ShapeDef[];
  layers: Layer[];
  showCritique: boolean;
  showContinuity: boolean;
  inspectorTab: "Properties" | "AI" | "Continuity" | "Critique" | "History";
  setInspectorTab: (t: StudioState["inspectorTab"]) => void;
  learnDrawerLessonId: string | null;

  brushTool: BrushType;
  brushColor: string;
  brushSize: number;
  brushOpacity: number;
  eraserSize: number;

  autosaveAt: number;
  history: HistorySnapshot[];
  future: HistorySnapshot[];

  setTool: (t: Tool) => void;
  setMode: (m: StudioMode) => void;
  setZoom: (z: number) => void;
  setSelected: (id: string | null) => void;
  updatePanel: (id: string, patch: Partial<PanelDef>) => void;
  updateBubble: (id: string, patch: Partial<BubbleDef>) => void;
  updateShape: (id: string, patch: Partial<ShapeDef>) => void;
  addPanel: () => void;
  applyTemplate: (rects: { x: number; y: number; w: number; h: number }[]) => void;
  addBubble: (kind?: BubbleDef["kind"]) => void;
  addShape: (kind: ShapeKind, x: number, y: number) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;

  beginStroke: (s: Stroke) => void;
  appendStrokePoint: (id: string, pt: StrokePoint) => void;
  eraseAt: (x: number, y: number, radius: number) => void;
  finishDrawing: () => void;

  toggleGuides: () => void;
  toggleRulers: () => void;
  toggleCritique: () => void;
  toggleContinuity: () => void;
  openLesson: (id: string | null) => void;
  setBrushTool: (b: BrushType) => void;
  setBrushColor: (c: string) => void;
  setBrushSize: (n: number) => void;
  setBrushOpacity: (n: number) => void;
  setEraserSize: (n: number) => void;
  toggleLayer: (id: string, key: "visible" | "locked") => void;
  undo: () => void;
  redo: () => void;
  bumpAutosave: () => void;
  snapshot: () => void;

  stageRef: Konva.Stage | null;
  setStageRef: (s: Konva.Stage | null) => void;
  exportPNG: (filename?: string) => void;
  currentProjectId: string | null;
  pages: import("./db").StudioPageMeta[];
  currentPageId: string | null;
  loadProject: (projectId: string) => void;
  selectPage: (pageId: string) => void;
  addPage: () => void;
  duplicatePage: (pageId: string) => void;
  deletePage: (pageId: string) => void;
  renamePage: (pageId: string, name: string) => void;
  persist: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 9);

export const useStudio = create<StudioState>((set, get) => ({
  tool: "select",
  mode: "layout",
  zoom: 0.55,
  showGuides: true,
  showRulers: true,
  selectedId: null,
  panels: initialPage.panels,
  bubbles: initialPage.bubbles,
  strokes: [],
  shapes: [],
  layers: [
    { id: "l-dialogue", name: "Dialogue", visible: true, locked: false },
    { id: "l-effects", name: "Effects", visible: true, locked: false },
    { id: "l-characters", name: "Characters", visible: true, locked: false },
    { id: "l-background", name: "Background", visible: true, locked: false },
    { id: "l-frames", name: "Panel Frames", visible: true, locked: true },
  ],
  showCritique: false,
  showContinuity: false,
  inspectorTab: "Properties",
  setInspectorTab: (inspectorTab) => set({ inspectorTab }),
  learnDrawerLessonId: null,

  brushTool: "ink",
  brushColor: "#0B0B0D",
  brushSize: 6,
  brushOpacity: 1,
  eraserSize: 24,

  autosaveAt: Date.now(),
  history: [],
  future: [],

  setTool: (tool) => set({ tool }),
  setMode: (mode) => set({ mode }),
  setZoom: (zoom) => set({ zoom: Math.min(2, Math.max(0.15, zoom)) }),
  setSelected: (selectedId) => set({ selectedId }),
  updatePanel: (id, patch) => {
    get().snapshot();
    set({ panels: get().panels.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
    get().bumpAutosave();
  },
  updateBubble: (id, patch) => {
    get().snapshot();
    set({ bubbles: get().bubbles.map((b) => (b.id === id ? { ...b, ...patch } : b)) });
    get().bumpAutosave();
  },
  updateShape: (id, patch) => {
    get().snapshot();
    set({ shapes: get().shapes.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
    get().bumpAutosave();
  },
  addPanel: () => {
    get().snapshot();
    const id = `panel-${uid()}`;
    set({
      panels: [...get().panels, { id, x: 100, y: 100, w: 320, h: 220, label: "New panel" }],
      selectedId: id,
    });
    get().bumpAutosave();
  },
  applyTemplate: (rects) => {
    get().snapshot();
    const newPanels: PanelDef[] = rects.map((r, i) => ({ id: `panel-${uid()}-${i}`, ...r, label: `Panel ${i + 1}` }));
    set({ panels: newPanels, selectedId: null });
    get().bumpAutosave();
  },
  addBubble: (kind = "dialogue") => {
    get().snapshot();
    const id = `b-${uid()}`;
    set({
      bubbles: [...get().bubbles, { id, x: 200, y: 200, w: 220, h: 90, text: kind === "narration" ? "New caption" : "New dialogue", kind }],
      selectedId: id,
    });
    get().bumpAutosave();
  },
  addShape: (kind, x, y) => {
    get().snapshot();
    const id = `shape-${uid()}`;
    set({
      shapes: [...get().shapes, { id, kind, x, y, w: 160, h: 110, color: get().brushColor, strokeWidth: 3 }],
      selectedId: id,
    });
    get().bumpAutosave();
  },
  deleteSelected: () => {
    const id = get().selectedId;
    if (!id) return;
    get().snapshot();
    set({
      panels: get().panels.filter((p) => p.id !== id),
      bubbles: get().bubbles.filter((b) => b.id !== id),
      shapes: get().shapes.filter((s) => s.id !== id),
      selectedId: null,
    });
    get().bumpAutosave();
  },
  duplicateSelected: () => {
    const id = get().selectedId;
    if (!id) return;
    get().snapshot();
    const p = get().panels.find((x) => x.id === id);
    if (p) {
      const nid = `panel-${uid()}`;
      set({ panels: [...get().panels, { ...p, id: nid, x: p.x + 30, y: p.y + 30 }], selectedId: nid });
    }
    const b = get().bubbles.find((x) => x.id === id);
    if (b) {
      const nid = `b-${uid()}`;
      set({ bubbles: [...get().bubbles, { ...b, id: nid, x: b.x + 30, y: b.y + 30 }], selectedId: nid });
    }
    const sh = get().shapes.find((x) => x.id === id);
    if (sh) {
      const nid = `shape-${uid()}`;
      set({ shapes: [...get().shapes, { ...sh, id: nid, x: sh.x + 30, y: sh.y + 30 }], selectedId: nid });
    }
    get().bumpAutosave();
  },

  // Drawing: a stroke gesture is one undo step. snapshot() runs once at the
  // start (beginStroke/first erase), points are appended cheaply without
  // triggering a save, and finishDrawing() persists once at the end — this
  // also fixes a real bug where the tail of a stroke was never saved.
  beginStroke: (s) => {
    get().snapshot();
    set({ strokes: [...get().strokes, s] });
  },
  appendStrokePoint: (id, pt) => {
    const { strokes } = get();
    const s = strokes[strokes.length - 1];
    if (!s || s.id !== id) return;
    s.points.push(pt);
    set({ strokes: [...strokes.slice(0, -1), s] });
  },
  eraseAt: (x, y, radius) => {
    const { strokes } = get();
    let changed = false;
    const next: Stroke[] = [];
    for (const s of strokes) {
      const segments: StrokePoint[][] = [];
      let current: StrokePoint[] = [];
      for (const pt of s.points) {
        if (Math.hypot(pt.x - x, pt.y - y) > radius) {
          current.push(pt);
        } else {
          changed = true;
          if (current.length > 1) segments.push(current);
          current = [];
        }
      }
      if (current.length > 1) segments.push(current);
      if (segments.length === 1 && segments[0].length === s.points.length) {
        next.push(s); // untouched
      } else {
        segments.forEach((points, i) => next.push({ ...s, id: i === 0 ? s.id : `${s.id}-e${uid()}`, points }));
      }
    }
    if (changed) set({ strokes: next });
  },
  finishDrawing: () => {
    get().bumpAutosave();
  },

  toggleGuides: () => set({ showGuides: !get().showGuides }),
  toggleRulers: () => set({ showRulers: !get().showRulers }),
  toggleCritique: () => set({ showCritique: !get().showCritique }),
  toggleContinuity: () => set({ showContinuity: !get().showContinuity }),
  openLesson: (id) => set({ learnDrawerLessonId: id }),
  setBrushTool: (brushTool) => set({ brushTool }),
  setBrushColor: (brushColor) => set({ brushColor }),
  setBrushSize: (brushSize) => set({ brushSize: Math.min(60, Math.max(1, brushSize)) }),
  setBrushOpacity: (brushOpacity) => set({ brushOpacity: Math.min(1, Math.max(0.05, brushOpacity)) }),
  setEraserSize: (eraserSize) => set({ eraserSize: Math.min(120, Math.max(6, eraserSize)) }),
  toggleLayer: (id, key) =>
    set({ layers: get().layers.map((l) => (l.id === id ? { ...l, [key]: !l[key] } : l)) }),

  snapshot: () => {
    const { panels, bubbles, strokes, shapes, history } = get();
    set({ history: [...history.slice(-40), { panels, bubbles, strokes, shapes }], future: [] });
  },
  undo: () => {
    const { history, panels, bubbles, strokes, shapes, future } = get();
    const prev = history[history.length - 1];
    if (!prev) return;
    set({
      panels: prev.panels, bubbles: prev.bubbles, strokes: prev.strokes, shapes: prev.shapes,
      history: history.slice(0, -1),
      future: [{ panels, bubbles, strokes, shapes }, ...future],
    });
    get().bumpAutosave();
  },
  redo: () => {
    const { future, panels, bubbles, strokes, shapes, history } = get();
    const next = future[0];
    if (!next) return;
    set({
      panels: next.panels, bubbles: next.bubbles, strokes: next.strokes, shapes: next.shapes,
      future: future.slice(1),
      history: [...history, { panels, bubbles, strokes, shapes }],
    });
    get().bumpAutosave();
  },
  bumpAutosave: () => {
    set({ autosaveAt: Date.now() });
    get().persist();
  },

  stageRef: null,
  setStageRef: (stageRef) => set({ stageRef }),
  exportPNG: (filename = "inkforge-page.png") => {
    const stage = get().stageRef;
    if (!stage) {
      alert("The canvas isn't ready yet — try again in a moment.");
      return;
    }
    try {
      const uri = stage.toDataURL({ pixelRatio: 2 });
      const a = document.createElement("a");
      a.href = uri;
      a.download = filename;
      a.click();
    } catch (err) {
      alert("Export failed — this can happen if an uploaded image came from another site. Try re-uploading it.");
      console.error(err);
    }
  },
  currentProjectId: null,
  pages: [],
  currentPageId: null,
  loadProject: (projectId) => {
    let meta = db.studioPages.all().filter((p) => p.projectId === projectId).sort((a, b) => a.order - b.order);
    if (meta.length === 0) {
      // Back-compat: wrap any existing single-page content (or the seeded
      // demo page) into a real page-1 record so old data still shows up.
      const first: import("./db").StudioPageMeta = { id: "page-1", projectId, name: "Page 1", order: 1, createdAt: Date.now() };
      db.studioPages.save(first);
      meta = [first];
    }
    const firstPage = meta[0];
    const saved = db.studioPage.get<HistorySnapshot>(projectId, firstPage.id);
    set({
      currentProjectId: projectId,
      pages: meta,
      currentPageId: firstPage.id,
      panels: saved?.panels ?? (firstPage.id === "page-1" ? initialPage.panels : []),
      bubbles: saved?.bubbles ?? (firstPage.id === "page-1" ? initialPage.bubbles : []),
      strokes: saved?.strokes ?? [],
      shapes: saved?.shapes ?? [],
      history: [],
      future: [],
      selectedId: null,
    });
  },
  selectPage: (pageId) => {
    const { currentProjectId } = get();
    if (!currentProjectId) return;
    const saved = db.studioPage.get<HistorySnapshot>(currentProjectId, pageId);
    set({
      currentPageId: pageId,
      panels: saved?.panels ?? [],
      bubbles: saved?.bubbles ?? [],
      strokes: saved?.strokes ?? [],
      shapes: saved?.shapes ?? [],
      history: [],
      future: [],
      selectedId: null,
    });
  },
  addPage: () => {
    const { currentProjectId, pages } = get();
    if (!currentProjectId) return;
    const order = pages.length ? Math.max(...pages.map((p) => p.order)) + 1 : 1;
    const page: import("./db").StudioPageMeta = { id: `page-${uid()}`, projectId: currentProjectId, name: `Page ${order}`, order, createdAt: Date.now() };
    db.studioPages.save(page);
    db.studioPage.save(currentProjectId, page.id, { panels: [], bubbles: [], strokes: [], shapes: [] });
    set({ pages: [...pages, page] });
    get().selectPage(page.id);
  },
  duplicatePage: (pageId) => {
    const { currentProjectId, pages } = get();
    if (!currentProjectId) return;
    const src = pages.find((p) => p.id === pageId);
    if (!src) return;
    const content = db.studioPage.get<HistorySnapshot>(currentProjectId, pageId);
    const order = Math.max(...pages.map((p) => p.order)) + 1;
    const page: import("./db").StudioPageMeta = { id: `page-${uid()}`, projectId: currentProjectId, name: `${src.name} copy`, order, createdAt: Date.now() };
    db.studioPages.save(page);
    db.studioPage.save(currentProjectId, page.id, content ?? { panels: [], bubbles: [], strokes: [], shapes: [] });
    set({ pages: [...pages, page] });
    get().selectPage(page.id);
  },
  deletePage: (pageId) => {
    const { currentProjectId, pages, currentPageId } = get();
    if (!currentProjectId || pages.length <= 1) return;
    db.studioPages.remove(pageId);
    db.studioPage.remove(currentProjectId, pageId);
    const remaining = pages.filter((p) => p.id !== pageId);
    set({ pages: remaining });
    if (currentPageId === pageId) get().selectPage(remaining[0].id);
  },
  renamePage: (pageId, name) => {
    const { pages } = get();
    const page = pages.find((p) => p.id === pageId);
    if (!page) return;
    const updated = { ...page, name };
    db.studioPages.save(updated);
    set({ pages: pages.map((p) => (p.id === pageId ? updated : p)) });
  },
  persist: () => {
    const { currentProjectId, currentPageId, panels, bubbles, strokes, shapes } = get();
    if (!currentProjectId || !currentPageId) return;
    db.studioPage.save(currentProjectId, currentPageId, { panels, bubbles, strokes, shapes });
  },
}));
