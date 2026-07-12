import { useEffect, useRef, useState } from "react";
import type Konva from "konva";
import { Stage, Layer, Rect, Ellipse, Group, Image as KImage, Shape, Text, Line, Transformer } from "react-konva";
import useImage from "use-image";
import { useStudio, type Stroke, type ShapeDef, type StrokePoint } from "@/lib/studio-store";
import type { PanelDef, BubbleDef } from "@/data/mock";

// Deterministic pseudo-random, so texture doesn't "shimmer" on re-render.
function hash(seed: number, i: number) {
  const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function widthAt(size: number, p: number, min: number, spread: number) {
  return Math.max(0.6, size * (min + spread * p));
}

// --- Brush renderers -------------------------------------------------------
function renderPencil(ctx: Konva.Context, s: Stroke) {
  const pts = s.points;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = s.color;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const w = widthAt(s.size, (a.p + b.p) / 2, 0.3, 0.55);
    const j = (hash(s.seed, i) - 0.5) * 1.1;
    ctx.globalAlpha = s.opacity * (0.55 + 0.35 * hash(s.seed, i + 500));
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a.x + j, a.y - j);
    ctx.lineTo(b.x - j, b.y + j);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function renderInk(ctx: Konva.Context, s: Stroke) {
  const pts = s.points;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = s.color;
  ctx.globalAlpha = s.opacity;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const w = widthAt(s.size, (a.p + b.p) / 2, 0.35, 1.15);
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function renderMarker(ctx: Konva.Context, s: Stroke) {
  const pts = s.points;
  if (pts.length < 2) return;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = s.color;
  ctx.lineWidth = s.size * 1.5;
  ctx.globalAlpha = s.opacity * 0.55;
  ctx.globalCompositeOperation = "multiply";
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
}

function renderAirbrush(ctx: Konva.Context, s: Stroke) {
  ctx.fillStyle = s.color;
  const pts = s.points;
  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    const radius = s.size * (1.1 + pt.p * 1.4);
    const dots = 5 + Math.round(pt.p * 9);
    for (let j = 0; j < dots; j++) {
      const a = hash(s.seed, i * 37 + j) * Math.PI * 2;
      const r = Math.sqrt(hash(s.seed, i * 71 + j + 3)) * radius;
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      ctx.globalAlpha = s.opacity * 0.09;
      ctx.beginPath();
      ctx.arc(pt.x + dx, pt.y + dy, Math.max(0.6, s.size * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function StrokeNode({ s }: { s: Stroke }) {
  return (
    <Shape
      listening={false}
      sceneFunc={(ctx) => {
        if (s.points.length < 2) return;
        if (s.brush === "pencil") renderPencil(ctx, s);
        else if (s.brush === "ink") renderInk(ctx, s);
        else if (s.brush === "marker") renderMarker(ctx, s);
        else renderAirbrush(ctx, s);
      }}
    />
  );
}

function PanelWrapper(props: {
  panel: PanelDef; selected: boolean; locked: boolean;
  onSelect: () => void; onChange: (p: Partial<PanelDef>) => void;
}) {
  const { panel, selected, locked, onSelect, onChange } = props;
  const [img] = useImage(panel.image || "", "anonymous");
  return (
    <Group
      id={panel.id}
      x={panel.x}
      y={panel.y}
      draggable={!locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);
        onChange({ x: node.x(), y: node.y(), w: Math.max(60, panel.w * scaleX), h: Math.max(60, panel.h * scaleY) });
      }}
    >
      <Rect width={panel.w} height={panel.h} fill="#F4F1E9" />
      {img && <KImage image={img} width={panel.w} height={panel.h} listening={false} />}
      <Rect width={panel.w} height={panel.h} stroke={selected ? "#E14B3F" : "#0B0B0D"} strokeWidth={selected ? 4 : 3} listening={false} />
    </Group>
  );
}

function BubbleWrapper(props: {
  b: BubbleDef; selected: boolean; onSelect: () => void; onChange: (p: Partial<BubbleDef>) => void;
}) {
  const { b, selected, onSelect, onChange } = props;
  const isThought = b.kind === "thought";
  const isNarr = b.kind === "narration";
  return (
    <Group
      id={b.id}
      x={b.x}
      y={b.y}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
      onTransformEnd={(e) => {
        const node = e.target;
        const sx = node.scaleX(); const sy = node.scaleY();
        node.scaleX(1); node.scaleY(1);
        onChange({ x: node.x(), y: node.y(), w: Math.max(80, b.w * sx), h: Math.max(40, b.h * sy) });
      }}
    >
      <Rect
        width={b.w} height={b.h} fill="#FAF7EC"
        stroke={selected ? "#E14B3F" : "#0B0B0D"}
        strokeWidth={selected ? 2.5 : 2}
        cornerRadius={isNarr ? 2 : isThought ? 40 : 22}
        dash={isThought ? [6, 4] : undefined}
      />
      <Text
        text={b.text} x={12} y={12} width={b.w - 24} height={b.h - 24}
        fontSize={isNarr ? 12 : 13} fontFamily="Inter, ui-sans-serif" fontStyle={isNarr ? "normal" : "500"}
        fill="#0B0B0D" align="center" verticalAlign="middle" lineHeight={1.3}
      />
    </Group>
  );
}

function ShapeWrapper(props: {
  shape: ShapeDef; selected: boolean; onSelect: () => void; onChange: (p: Partial<ShapeDef>) => void;
}) {
  const { shape, selected, onSelect, onChange } = props;
  const onDragEnd = (e: { target: Konva.Node }) => onChange({ x: e.target.x(), y: e.target.y() });
  const onTransformEnd = (e: { target: Konva.Node }) => {
    const node = e.target;
    const sx = node.scaleX(); const sy = node.scaleY();
    node.scaleX(1); node.scaleY(1);
    onChange({ x: node.x(), y: node.y(), w: Math.max(20, shape.w * sx), h: Math.max(20, shape.h * sy) });
  };
  if (shape.kind === "ellipse") {
    return (
      <Group id={shape.id} x={shape.x} y={shape.y} draggable onClick={onSelect} onTap={onSelect} onDragEnd={onDragEnd} onTransformEnd={onTransformEnd}>
        <Ellipse x={shape.w / 2} y={shape.h / 2} radiusX={shape.w / 2} radiusY={shape.h / 2} stroke={shape.color} strokeWidth={shape.strokeWidth} fillEnabled={false} />
        {selected && <Rect width={shape.w} height={shape.h} stroke="#E14B3F" strokeWidth={1} dash={[4, 4]} listening={false} />}
      </Group>
    );
  }
  return (
    <Group id={shape.id} x={shape.x} y={shape.y} draggable onClick={onSelect} onTap={onSelect} onDragEnd={onDragEnd} onTransformEnd={onTransformEnd}>
      <Rect width={shape.w} height={shape.h} stroke={shape.color} strokeWidth={shape.strokeWidth} fillEnabled={false} />
      {selected && <Rect width={shape.w} height={shape.h} stroke="#E14B3F" strokeWidth={1} dash={[4, 4]} listening={false} />}
    </Group>
  );
}

// Pressure model: real stylus pressure when available, otherwise simulated
// from pointer velocity so mouse-drawn strokes still taper naturally.
function usePressureTracker() {
  const last = useRef<{ x: number; y: number; t: number } | null>(null);
  return (evt: PointerEvent, x: number, y: number) => {
    const now = performance.now();
    if (evt.pointerType === "pen" && evt.pressure > 0) {
      last.current = { x, y, t: now };
      return Math.min(1, Math.max(0.08, evt.pressure));
    }
    let pressure = 0.55;
    if (last.current) {
      const dt = Math.max(1, now - last.current.t);
      const dist = Math.hypot(x - last.current.x, y - last.current.y);
      const speed = dist / dt; // px/ms
      pressure = Math.min(1, Math.max(0.12, 1 - speed * 3.2));
    }
    last.current = { x, y, t: now };
    return pressure;
  };
}

export function StudioCanvas({ width, height }: { width: number; height: number }) {
  const {
    panels, bubbles, strokes, shapes, selectedId, setSelected, updatePanel, updateBubble, updateShape,
    tool, zoom, setZoom, brushTool, brushColor, brushSize, brushOpacity, eraserSize,
    beginStroke, appendStrokePoint, eraseAt, finishDrawing, addShape, addBubble, setBrushColor, setTool,
    layers,
  } = useStudio();

  const stageRef = useRef<Konva.Stage | null>(null);
  const trRef = useRef<Konva.Transformer | null>(null);
  const isDrawing = useRef(false);
  const isErasing = useRef(false);
  const drawId = useRef("");
  const lineStart = useRef<{ x: number; y: number } | null>(null);
  const [linePreview, setLinePreview] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [pos, setPos] = useState({ x: 40, y: 40 });
  const getPressure = usePressureTracker();

  const framesLocked = layers.find((l) => l.id === "l-frames")?.locked ?? false;
  const dialogueVisible = layers.find((l) => l.id === "l-dialogue")?.visible ?? true;

  const pageW = 1200;
  const pageH = 1700;

  useEffect(() => {
    useStudio.getState().setStageRef(stageRef.current);
    return () => useStudio.getState().setStageRef(null);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const tr = trRef.current;
    if (!stage || !tr) return;
    if (!selectedId) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }
    const node = stage.findOne(`#${selectedId}`);
    if (node) {
      tr.nodes([node]);
      tr.getLayer()?.batchDraw();
    } else {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
    }
  }, [selectedId, panels, bubbles, shapes]);

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const factor = e.evt.deltaY > 0 ? 0.92 : 1.08;
    setZoom(zoom * factor);
  };

  function relPoint(stage: Konva.Stage) {
    const pointer = stage.getPointerPosition();
    if (!pointer) return null;
    return { x: (pointer.x - pos.x) / zoom, y: (pointer.y - pos.y) / zoom };
  }

  const sampleColorAt = (rel: { x: number; y: number }) => {
    const stage = stageRef.current;
    if (!stage) return;
    try {
      const canvas = stage.toCanvas({ x: rel.x * zoom + pos.x, y: rel.y * zoom + pos.y, width: 1, height: 1, pixelRatio: 1 });
      const ctx = canvas.getContext("2d");
      const data = ctx?.getImageData(0, 0, 1, 1).data;
      if (data) {
        const hex = `#${[data[0], data[1], data[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
        setBrushColor(hex);
      }
    } catch {
      // Sampling can fail if the stage hasn't painted yet — safe to ignore.
    }
    setTool("brush");
  };

  const handlePointerDown = (e: Konva.KonvaEventObject<PointerEvent>) => {
    if (e.target === e.target.getStage()) setSelected(null);
    const stage = e.target.getStage();
    if (!stage) return;
    const rel = relPoint(stage);
    if (!rel) return;

    if (tool === "brush") {
      isDrawing.current = true;
      drawId.current = `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const p = getPressure(e.evt, rel.x, rel.y);
      beginStroke({ id: drawId.current, brush: brushTool, color: brushColor, size: brushSize, opacity: brushOpacity, seed: Math.random() * 1000, points: [{ ...rel, p }] });
    } else if (tool === "eraser") {
      isErasing.current = true;
      eraseAt(rel.x, rel.y, eraserSize);
    } else if (tool === "shape") {
      addShape("rect", rel.x, rel.y);
    } else if (tool === "line") {
      lineStart.current = rel;
      setLinePreview({ x1: rel.x, y1: rel.y, x2: rel.x, y2: rel.y });
    } else if (tool === "text") {
      addBubble("narration");
    } else if (tool === "eyedrop") {
      sampleColorAt(rel);
    } else if (tool === "zoom") {
      setZoom(e.evt.shiftKey ? zoom * 0.8 : zoom * 1.25);
    }
  };

  const handlePointerMove = (e: Konva.KonvaEventObject<PointerEvent>) => {
    const stage = e.target.getStage();
    if (!stage) return;

    if (isDrawing.current) {
      const rel = relPoint(stage);
      if (!rel) return;
      const p = getPressure(e.evt, rel.x, rel.y);
      appendStrokePoint(drawId.current, { ...rel, p });
    } else if (isErasing.current) {
      const rel = relPoint(stage);
      if (!rel) return;
      eraseAt(rel.x, rel.y, eraserSize);
    } else if (lineStart.current) {
      const rel = relPoint(stage);
      if (!rel) return;
      setLinePreview({ x1: lineStart.current.x, y1: lineStart.current.y, x2: rel.x, y2: rel.y });
    }
  };

  const handlePointerUp = () => {
    if (isDrawing.current) {
      isDrawing.current = false;
      finishDrawing();
    }
    if (isErasing.current) {
      isErasing.current = false;
      finishDrawing();
    }
    if (lineStart.current && linePreview) {
      const { x1, y1, x2, y2 } = linePreview;
      if (Math.hypot(x2 - x1, y2 - y1) > 2) {
        beginStroke({
          id: `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
          brush: "ink", color: brushColor, size: brushSize, opacity: brushOpacity, seed: 1,
          points: [{ x: x1, y: y1, p: 1 }, { x: x2, y: y2, p: 1 }],
        });
        finishDrawing();
      }
    }
    lineStart.current = null;
    setLinePreview(null);
  };

  const centerX = pos.x;
  const centerY = pos.y;

  return (
    <div className="relative w-full h-full overflow-hidden bg-canvas">
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(var(--color-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--color-foreground) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <Stage
        ref={stageRef}
        width={width}
        height={height}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        draggable={tool === "hand"}
        onDragEnd={(e) => setPos({ x: e.target.x(), y: e.target.y() })}
        x={centerX}
        y={centerY}
        scaleX={zoom}
        scaleY={zoom}
      >
        <Layer>
          <Rect x={8} y={12} width={pageW} height={pageH} fill="rgba(0,0,0,0.55)" />
          <Rect x={0} y={0} width={pageW} height={pageH} fill="#F4F1E9" />
          <Rect x={40} y={40} width={pageW - 80} height={pageH - 80} stroke="#E14B3F" strokeWidth={1} dash={[6, 6]} opacity={0.35} listening={false} />

          {panels.map((p) => (
            <PanelWrapper key={p.id} panel={p} selected={selectedId === p.id} locked={framesLocked} onSelect={() => setSelected(p.id)} onChange={(patch) => updatePanel(p.id, patch)} />
          ))}

          {shapes.map((s) => (
            <ShapeWrapper key={s.id} shape={s} selected={selectedId === s.id} onSelect={() => setSelected(s.id)} onChange={(patch) => updateShape(s.id, patch)} />
          ))}

          {strokes.map((s) => <StrokeNode key={s.id} s={s} />)}

          {linePreview && (
            <Line points={[linePreview.x1, linePreview.y1, linePreview.x2, linePreview.y2]} stroke={brushColor} strokeWidth={Math.max(1, brushSize * 0.6)} dash={[8, 6]} listening={false} />
          )}

          {dialogueVisible && bubbles.map((b) => (
            <BubbleWrapper key={b.id} b={b} selected={selectedId === b.id} onSelect={() => setSelected(b.id)} onChange={(patch) => updateBubble(b.id, patch)} />
          ))}

          <Transformer ref={trRef} rotateEnabled={false} anchorSize={9} anchorFill="#0B0B0D" anchorStroke="#E14B3F" borderStroke="#E14B3F" borderStrokeWidth={1.5} />
        </Layer>
      </Stage>

      <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md border border-border bg-surface/90 px-2 h-8 text-xs font-mono tabular-nums text-muted-foreground">
        {(zoom * 100).toFixed(0)}%
      </div>
      {tool === "eraser" && (
        <div className="absolute bottom-3 left-3 rounded-md border border-border bg-surface/90 px-2 h-8 flex items-center text-xs font-mono text-muted-foreground">
          Eraser · {eraserSize}px radius
        </div>
      )}
    </div>
  );
}
