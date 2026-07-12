// InkForge AI — Local demo data
import arinEntrance from "@/assets/manga/panel-arin-entrance.jpg";
import miraWatching from "@/assets/manga/panel-mira-watching.jpg";
import throneRoom from "@/assets/manga/panel-throne-room.jpg";
import characterArin from "@/assets/manga/character-arin.jpg";
import characterMira from "@/assets/manga/character-mira.jpg";

export const assets = {
  arinEntrance,
  miraWatching,
  throneRoom,
  characterArin,
  characterMira,
};

export type ProjectFormat = "Manga" | "Manhwa" | "Webtoon" | "Comic" | "Storyboard";

export interface Project {
  id: string;
  title: string;
  format: ProjectFormat;
  chapter: string;
  pageCount: number;
  lastEdited: string;
  continuity: "healthy" | "warning" | "critical";
  progress: number;
  cover: string;
  premise: string;
  status: "Drafting" | "Inking" | "Review" | "Complete";
}

export const projects: Project[] = [
  {
    id: "the-last-ember",
    title: "The Last Ember",
    format: "Manga",
    chapter: "Chapter 3 — The Throne Before Dawn",
    pageCount: 24,
    lastEdited: "2 hours ago",
    continuity: "warning",
    progress: 0.62,
    cover: arinEntrance,
    premise:
      "A disgraced knight returns to the capital carrying a broken royal sword and a secret that could begin a civil war.",
    status: "Inking",
  },
  {
    id: "silent-harbour",
    title: "Silent Harbour",
    format: "Manhwa",
    chapter: "Episode 07",
    pageCount: 58,
    lastEdited: "yesterday",
    continuity: "healthy",
    progress: 0.34,
    cover: throneRoom,
    premise: "A mute lighthouse keeper hears a voice from the sea that only she remembers.",
    status: "Drafting",
  },
  {
    id: "perspective-practice",
    title: "Perspective Practice",
    format: "Storyboard",
    chapter: "Studies",
    pageCount: 12,
    lastEdited: "3 days ago",
    continuity: "healthy",
    progress: 0.88,
    cover: miraWatching,
    premise: "Weekly personal studies focused on two- and three-point perspective interiors.",
    status: "Review",
  },
  {
    id: "untitled-storyboard",
    title: "Untitled Storyboard",
    format: "Storyboard",
    chapter: "Draft",
    pageCount: 4,
    lastEdited: "last week",
    continuity: "healthy",
    progress: 0.12,
    cover: characterArin,
    premise: "A quiet opening scene, still finding its shape.",
    status: "Drafting",
  },
];

export const characters = [
  {
    id: "arin",
    name: "Arin Vale",
    role: "Disgraced Royal Knight",
    faction: "None (formerly Crown)",
    state: "Injured · Concealing identity",
    portrait: characterArin,
    notes: [
      "Scar above LEFT eyebrow (not right).",
      "Broken royal sword — never fully sheathed.",
      "Right shoulder injury — favours left arm.",
    ],
  },
  {
    id: "mira",
    name: "Mira Solen",
    role: "Junior Palace Archivist",
    faction: "Palace Library",
    state: "Suspicious · Does not know Arin's identity",
    portrait: characterMira,
    notes: [
      "Sharp observer — notices small inconsistencies.",
      "Believes palace records have been altered.",
      "Meets Arin for the first time in Ch. 3.",
    ],
  },
];

export const continuityContract = [
  { id: "c1", label: "Rain continues outside", status: "ok" as const },
  { id: "c2", label: "Arin's scar visible above LEFT eyebrow", status: "ok" as const },
  { id: "c3", label: "Mira remains unaware of Arin's identity", status: "ok" as const },
  { id: "c4", label: "Broken sword appears inconsistent between panels", status: "warn" as const },
  { id: "c5", label: "Right shoulder injury not visible in Panel 4", status: "warn" as const },
];

export const critiqueFindings = [
  {
    id: "k1",
    category: "Perspective",
    severity: "warn" as const,
    confidence: 0.78,
    title: "Perspective inconsistency detected",
    observation:
      "The table edges in Panel 3 do not converge toward the scene's established secondary vanishing point.",
    suggestion: "Reconstruct the room using a shared two-point perspective before re-inking the table.",
    lessonId: "two-point-perspective",
    panelId: "panel-3",
  },
  {
    id: "k2",
    category: "Panel Flow",
    severity: "info" as const,
    confidence: 0.66,
    title: "Bubble order may conflict",
    observation:
      "Bubble 3 may be read before Bubble 2 because it appears higher and closer to the page entry point.",
    suggestion: "Nudge Bubble 3 down and to the right so the reading path stays clean.",
    lessonId: "reading-flow",
    panelId: "panel-2",
  },
];

export const chapters = [
  { id: "ch1", n: 1, title: "The Long Road Home", pages: 22, status: "Complete" },
  { id: "ch2", n: 2, title: "Ashes in the Rain", pages: 20, status: "Review" },
  { id: "ch3", n: 3, title: "The Throne Before Dawn", pages: 24, status: "Inking" },
];

export const scenes = [
  {
    id: "s1",
    chapter: "Ch. 3",
    title: "Arrival at the throne room",
    location: "Throne Room · Pre-dawn",
    goal: "Establish Arin's return without revealing him to Mira.",
  },
  {
    id: "s2",
    chapter: "Ch. 3",
    title: "Mira notices the broken blade",
    location: "Throne Room · Behind the pillar",
    goal: "Plant the first thread that will unravel Arin's disguise.",
  },
];

export const learningPath = [
  {
    id: "foundations",
    title: "Drawing Foundations",
    lessons: 8,
    mastery: 0.72,
    reason: "You draw confidently but perspective drifts under complex angles.",
  },
  {
    id: "character",
    title: "Character Art",
    lessons: 12,
    mastery: 0.58,
    reason: "Hands and expression variety are your most repeated notes.",
  },
  {
    id: "environment",
    title: "Environment Art",
    lessons: 10,
    mastery: 0.41,
    reason: "Interior scenes will unlock Chapter 3 fully.",
  },
  {
    id: "storytelling",
    title: "Manga Storytelling",
    lessons: 14,
    mastery: 0.66,
    reason: "Your panel flow is strong; pacing under tension is next.",
  },
  {
    id: "rendering",
    title: "Rendering",
    lessons: 9,
    mastery: 0.28,
    reason: "Screentone and value control will lift final pages.",
  },
];

export const courses = [
  {
    id: "two-point-perspective",
    title: "Two-Point Perspective for Interiors",
    duration: "42 min",
    lessons: 5,
    level: "Intermediate",
    reason: "Directly resolves the perspective note on Ch. 3, Page 4.",
  },
  {
    id: "reading-flow",
    title: "Panel & Bubble Reading Flow",
    duration: "28 min",
    lessons: 4,
    level: "Intermediate",
    reason: "Helps the bubble ordering issue detected in Panel 2.",
  },
  {
    id: "hands-cylinders",
    title: "Building Hands from Cylinders",
    duration: "36 min",
    lessons: 6,
    level: "Beginner",
    reason: "Your most repeated critique area over the last four submissions.",
  },
];

export const mentorNotes = [
  "Perspective consistency improved across the last five submissions.",
  "Hands remain the most repeated correction area — try the cylinder study.",
  "Dialogue placement improved after Lesson 4.",
];

export const notifications = [
  { id: "n1", kind: "critique" as const, text: "Critique ready for Ch. 3, Page 4.", when: "12 min ago" },
  { id: "n2", kind: "continuity" as const, text: "Continuity warning: broken sword in Panel 3.", when: "40 min ago" },
  { id: "n3", kind: "lesson" as const, text: "Recommended lesson: Two-point perspective.", when: "1 h ago" },
];

// Studio initial page — arranged as CSS-grid-style panel bounds on a
// 1200 x 1700 manga page.
export interface PanelDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  image?: string;
  label: string;
}
export interface BubbleDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  kind: "dialogue" | "thought" | "narration" | "shout";
  tail?: { x: number; y: number };
}

export const initialPage = {
  id: "page-04",
  title: "Ch. 3 · Page 4",
  width: 1200,
  height: 1700,
  panels: [
    { id: "panel-1", x: 60, y: 60, w: 720, h: 460, image: throneRoom, label: "Establishing — throne room" },
    { id: "panel-2", x: 800, y: 60, w: 340, h: 220, image: miraWatching, label: "Mira behind the pillar" },
    { id: "panel-3", x: 800, y: 300, w: 340, h: 220, image: throneRoom, label: "Rain outside window" },
    { id: "panel-4", x: 60, y: 550, w: 1080, h: 780, image: arinEntrance, label: "Arin enters" },
    { id: "panel-5", x: 60, y: 1360, w: 1080, h: 280, image: miraWatching, label: "Mira reacts" },
  ] as PanelDef[],
  bubbles: [
    { id: "b1", x: 110, y: 100, w: 210, h: 92, text: "The doors have not opened in three years.", kind: "narration" },
    { id: "b2", x: 830, y: 90, w: 260, h: 90, text: "…someone is here.", kind: "thought" },
    { id: "b3", x: 830, y: 330, w: 260, h: 84, text: "Before sunrise. In this rain?", kind: "thought" },
    { id: "b4", x: 720, y: 620, w: 340, h: 140, text: "I have not come to ask forgiveness.", kind: "dialogue" },
    { id: "b5", x: 120, y: 1400, w: 340, h: 120, text: "That crest… that is a royal knight's cloak.", kind: "thought" },
  ] as BubbleDef[],
};

export const skills = [
  { id: "line", label: "Line control", value: 0.72 },
  { id: "anatomy", label: "Anatomy", value: 0.54 },
  { id: "perspective", label: "Perspective", value: 0.48 },
  { id: "composition", label: "Composition", value: 0.66 },
  { id: "storytelling", label: "Storytelling", value: 0.71 },
  { id: "rendering", label: "Rendering", value: 0.39 },
];
