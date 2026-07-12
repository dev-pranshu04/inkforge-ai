// Thin client for InkForge's AI features. Every call goes through the
// /api/groq serverless function so the Groq API key never reaches the
// browser. All functions throw a plain Error with a user-readable message
// on failure — callers should catch and show it (see useAiTask below).

type ChatRole = "system" | "user" | "assistant";
interface TextMessage { role: ChatRole; content: string }
interface VisionMessage {
  role: ChatRole;
  content: ({ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } })[];
}

async function callGroq(opts: {
  kind: "text" | "vision";
  messages: (TextMessage | VisionMessage)[];
  json?: boolean;
  temperature?: number;
  max_tokens?: number;
}): Promise<string> {
  const res = await fetch("/api/groq", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opts),
  });

  let data: { text?: string; error?: string };
  try {
    data = await res.json();
  } catch {
    throw new Error("The AI service returned an unreadable response. Please try again.");
  }

  if (!res.ok || data.error) {
    throw new Error(data.error || "The AI request failed. Please try again.");
  }
  return data.text ?? "";
}

function extractJson<T>(raw: string): T {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as T;
}

// ---------------------------------------------------------------------------
// Story Agent — brainstorming, dialogue, lore help inside the Story Bible
// ---------------------------------------------------------------------------
export async function askStoryAssistant(context: {
  premise: string;
  genre: string;
  synopsis: string;
  question: string;
  history: { role: "user" | "assistant"; text: string }[];
}): Promise<string> {
  const system = `You are the Story Agent inside InkForge, a manga/manhwa writing tool. You help the creator brainstorm plot, characters, dialogue, and lore for their OWN project. Be concise, concrete, and specific to their world — never generic advice. Offer 2-4 options when brainstorming, not a wall of text.

Project premise: ${context.premise || "(not set yet)"}
Genre: ${context.genre || "(not set yet)"}
Synopsis: ${context.synopsis || "(not set yet)"}`;

  const messages: TextMessage[] = [
    { role: "system", content: system },
    ...context.history.map((h) => ({ role: h.role, content: h.text }) as TextMessage),
    { role: "user", content: context.question },
  ];

  return callGroq({ kind: "text", messages, temperature: 0.8, max_tokens: 600 });
}

// ---------------------------------------------------------------------------
// Director Agent — turns a scene brief into shot-list directions
// ---------------------------------------------------------------------------
export interface DirectorDirectionResult {
  name: string;
  shots: string[];
}

export async function generateDirectorDirections(scene: {
  brief: string;
  location: string;
  emotionalGoal: string;
  characters: string;
}): Promise<DirectorDirectionResult[]> {
  const system = `You are the Director Agent inside a manga creation tool. Given a scene brief, propose exactly 3 distinct visual directions for how to storyboard it: "Cinematic", "Psychological", and "Action". Each direction is a named approach with 4-6 short shot descriptions (camera framing + what happens), ordered as they'd appear on the page.

Respond ONLY with strict JSON, no markdown, in this exact shape:
{"directions":[{"name":"Cinematic","shots":["...","..."]},{"name":"Psychological","shots":["..."]},{"name":"Action","shots":["..."]}]}`;

  const user = `Scene brief: ${scene.brief}
Location: ${scene.location}
Emotional goal: ${scene.emotionalGoal}
Characters present: ${scene.characters}`;

  const raw = await callGroq({
    kind: "text",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    json: true,
    temperature: 0.7,
    max_tokens: 700,
  });

  const parsed = extractJson<{ directions: DirectorDirectionResult[] }>(raw);
  return parsed.directions ?? [];
}

// ---------------------------------------------------------------------------
// Continuity Agent — checks the story bible / cast / timeline / scene notes
// for contradictions. Text-only: it reasons over what the creator has
// written down, not pixel analysis of art (this build has no AI image
// generation or vision-based panel checking).
// ---------------------------------------------------------------------------
export interface ContinuityIssueResult {
  severity: "ok" | "warn" | "critical";
  category: "Character" | "Narrative" | "Visual" | "Environmental";
  title: string;
  detail: string;
}

export async function runContinuityCheck(data: {
  premise: string;
  characters: { name: string; appearance: string; injuries: string; secrets: string }[];
  timeline: { title: string; when: string; description: string }[];
  scenes: { title: string; brief: string; location: string }[];
}): Promise<{ score: number; issues: ContinuityIssueResult[] }> {
  const system = `You are the Continuity Agent inside a manga creation tool. You are given a project's story bible, character sheets, timeline, and scene notes as written by the creator. Find real contradictions or risks ONLY — do not invent problems that aren't supported by the text. If everything is consistent, return few or zero issues and a high score.

Respond ONLY with strict JSON in this exact shape:
{"score": 0-100 integer, "issues": [{"severity":"ok|warn|critical","category":"Character|Narrative|Visual|Environmental","title":"short title","detail":"one or two sentence explanation"}]}`;

  const user = `PREMISE:\n${data.premise}\n\nCHARACTERS:\n${data.characters
    .map((c) => `- ${c.name}: appearance="${c.appearance}", injuries="${c.injuries}", secrets="${c.secrets}"`)
    .join("\n")}\n\nTIMELINE:\n${data.timeline
    .map((t) => `- [${t.when}] ${t.title}: ${t.description}`)
    .join("\n")}\n\nSCENES:\n${data.scenes
    .map((s) => `- ${s.title} @ ${s.location}: ${s.brief}`)
    .join("\n")}`;

  const raw = await callGroq({
    kind: "text",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    json: true,
    temperature: 0.4,
    max_tokens: 800,
  });

  return extractJson<{ score: number; issues: ContinuityIssueResult[] }>(raw);
}

// ---------------------------------------------------------------------------
// Art Mentor / Critic Agent — critiques a user-uploaded (hand-drawn) image.
// Uses Groq's vision model. This NEVER generates or alters artwork — it only
// reads and comments on what the creator drew themselves.
// ---------------------------------------------------------------------------
export interface CritiqueResult {
  estimatedLevel: string;
  confidence: number;
  strength: string;
  primaryIssue: string;
  evidence: string;
  suggestedFix: string;
  practiceExercise: string;
}

export async function critiqueArtwork(imageDataUrl: string, goal: string): Promise<CritiqueResult> {
  const system = `You are the Art Mentor Agent inside InkForge, a manga-drawing learning tool. You are shown a drawing the student made themselves. Give an honest, encouraging, specific critique focused on: ${goal || "overall fundamentals"}. Never say a score is an objective judgment of talent — frame it as an estimate. Be concrete: name the actual body part, line, or shape you're referring to.

Respond ONLY with strict JSON in this exact shape:
{"estimatedLevel":"e.g. Advanced Beginner","confidence":0-100 integer,"strength":"one sentence on what's working","primaryIssue":"one sentence on the single most useful thing to fix","evidence":"one sentence describing what in the image supports that","suggestedFix":"one concrete, actionable correction","practiceExercise":"one small practice exercise, 5-15 minutes"}`;

  const raw = await callGroq({
    kind: "vision",
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: [
          { type: "text", text: "Please critique this drawing." },
          { type: "image_url", image_url: { url: imageDataUrl } },
        ],
      },
    ],
    json: true,
    temperature: 0.5,
    max_tokens: 500,
  });

  return extractJson<CritiqueResult>(raw);
}

export interface SkillAssessmentResult {
  level: string;
  strengths: string[];
  priorities: string[];
  skills: {
    line: number;
    anatomy: number;
    perspective: number;
    composition: number;
    storytelling: number;
    rendering: number;
    hands: number;
    expressions: number;
  };
  summary: string;
}

export async function runSkillAssessment(imageDataUrls: string[]): Promise<SkillAssessmentResult> {
  const system = `You are the Art Mentor Agent inside InkForge. You are shown 1-5 drawings a student made themselves and must estimate their current skill profile across 8 categories, each scored 0.0-1.0. Be realistic and specific, and remember this is an ESTIMATE, not an objective judgment. Base the level label on the overall body of work.

Respond ONLY with strict JSON in this exact shape:
{"level":"e.g. Advanced Beginner","strengths":["...","..."],"priorities":["...","..."],"skills":{"line":0.0,"anatomy":0.0,"perspective":0.0,"composition":0.0,"storytelling":0.0,"rendering":0.0,"hands":0.0,"expressions":0.0},"summary":"2-3 sentence overview"}`;

  const content: VisionMessage["content"] = [
    { type: "text", text: `Here are ${imageDataUrls.length} drawings from the same student. Assess their skill profile.` },
    ...imageDataUrls.map((url) => ({ type: "image_url" as const, image_url: { url } })),
  ];

  const raw = await callGroq({
    kind: "vision",
    messages: [
      { role: "system", content: system },
      { role: "user", content },
    ],
    json: true,
    temperature: 0.4,
    max_tokens: 700,
  });

  return extractJson<SkillAssessmentResult>(raw);
}

// ---------------------------------------------------------------------------
// Mentor Agent — persistent chat, persona-driven
// ---------------------------------------------------------------------------
export async function mentorReply(opts: {
  persona: string;
  learningLevel: string;
  priorities: string[];
  history: { role: "user" | "mentor"; text: string }[];
  message: string;
}): Promise<string> {
  const personaVoice: Record<string, string> = {
    "Friendly Teacher": "Warm, encouraging, patient. Celebrate progress before giving notes.",
    "Strict Mangaka": "Blunt, high standards, no fluff — but never cruel. Push the student hard.",
    "Professional Editor": "Businesslike, precise, focused on what ships. Talk like a manga editor giving deadline-aware notes.",
    "Calm Art Coach": "Calm, grounded, focuses on process and habits over quick fixes.",
  };

  const system = `You are the student's personal AI art & story mentor inside InkForge. Persona: ${opts.persona}. Voice: ${personaVoice[opts.persona] ?? personaVoice["Friendly Teacher"]}
Student's current level: ${opts.learningLevel}.
Their priority skill areas: ${opts.priorities.join(", ") || "not yet assessed"}.
Keep replies short (2-5 sentences) unless asked for depth. Stay in character.`;

  const messages: TextMessage[] = [
    { role: "system", content: system },
    ...opts.history.map((h) => ({ role: h.role === "mentor" ? "assistant" : "user", content: h.text }) as TextMessage),
    { role: "user", content: opts.message },
  ];

  return callGroq({ kind: "text", messages, temperature: 0.75, max_tokens: 400 });
}
