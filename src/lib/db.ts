// InkForge local data layer.
//
// This app has no login and no server database (by design — it's a small,
// single-browser portfolio build). Everything is stored in the browser via
// localStorage, namespaced under "inkforge:". Each entity type has its own
// key so reads/writes stay small and fast.
//
// If localStorage is unavailable (private browsing edge cases, quota
// exceeded, etc.) every function fails soft — it logs and returns a safe
// default instead of throwing, so a storage hiccup never crashes the app.

const NS = "inkforge:v1:";

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(NS + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`[db] failed to read "${key}"`, err);
    return fallback;
  }
}

let lastFailureNotice = 0;
function reportStorageFailure() {
  const now = Date.now();
  if (now - lastFailureNotice < 4000) return; // avoid spamming on repeated writes
  lastFailureNotice = now;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("inkforge:save-failed"));
  }
}

function safeSet<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[db] failed to write "${key}" (storage may be full)`, err);
    reportStorageFailure();
    return false;
  }
}

export const uid = (prefix = "id") =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ProjectFormat = "Manga" | "Manhwa" | "Webtoon" | "Comic" | "Storyboard";
export type ContinuityHealth = "healthy" | "warning" | "critical";

export interface Project {
  id: string;
  title: string;
  format: ProjectFormat;
  premise: string;
  status: "Drafting" | "Inking" | "Review" | "Complete";
  createdAt: number;
  updatedAt: number;
  cover?: string;
  favourite?: boolean;
  archived?: boolean;
}

export interface StoryBible {
  projectId: string;
  premise: string;
  genre: string;
  themes: string;
  tone: string;
  targetAudience: string;
  worldRules: string;
  powerSystem: string;
  synopsis: string;
}

export interface Character {
  id: string;
  projectId: string;
  name: string;
  role: string;
  faction: string;
  appearance: string;
  personality: string;
  motivation: string;
  relationships: string;
  injuries: string;
  secrets: string;
  portrait?: string;
  createdAt: number;
}

export interface Location {
  id: string;
  projectId: string;
  name: string;
  description: string;
  recurringProps: string;
}

export interface Faction {
  id: string;
  projectId: string;
  name: string;
  description: string;
}

export interface TimelineEvent {
  id: string;
  projectId: string;
  title: string;
  when: string;
  description: string;
  order: number;
}

export interface Chapter {
  id: string;
  projectId: string;
  n: number;
  title: string;
  status: "Draft" | "In Production" | "Complete";
  createdAt: number;
}

export interface Scene {
  id: string;
  projectId: string;
  chapterId: string;
  title: string;
  location: string;
  emotionalGoal: string;
  brief: string;
  directions?: DirectorDirection[];
}

export interface DirectorDirection {
  id: string;
  name: string;
  shots: string[];
}

export interface ContinuityIssue {
  id: string;
  severity: "ok" | "warn" | "critical";
  category: "Character" | "Narrative" | "Visual" | "Environmental";
  title: string;
  detail: string;
  resolved: boolean;
}

export interface ContinuityReport {
  id: string;
  projectId: string;
  createdAt: number;
  score: number;
  issues: ContinuityIssue[];
}

export interface SkillScores {
  line: number;
  anatomy: number;
  perspective: number;
  composition: number;
  storytelling: number;
  rendering: number;
  hands: number;
  expressions: number;
}

export interface LearningProfile {
  level: string;
  strengths: string[];
  priorities: string[];
  skills: SkillScores;
  history: { at: number; skills: SkillScores }[];
  assessed: boolean;
}

export interface Submission {
  id: string;
  createdAt: number;
  image: string; // downscaled data URL
  goal: string;
  feedback?: CritiqueFeedback;
}

export interface CritiqueFeedback {
  estimatedLevel: string;
  confidence: number;
  strength: string;
  primaryIssue: string;
  evidence: string;
  suggestedFix: string;
  practiceExercise: string;
}

export interface MentorMessage {
  id: string;
  role: "user" | "mentor";
  text: string;
  at: number;
}

export interface NotificationItem {
  id: string;
  kind: "critique" | "continuity" | "lesson" | "system";
  text: string;
  at: number;
  read: boolean;
}

export interface ProjectAsset {
  id: string;
  projectId: string;
  name: string;
  category: "Character" | "Background" | "Prop" | "Effect" | "Speech Bubble" | "Upload";
  image: string;
  createdAt: number;
}

export interface ProjectSnapshot {
  id: string;
  projectId: string;
  label: string;
  createdAt: number;
  storyBible: StoryBible | undefined;
  characters: Character[];
  chapters: Chapter[];
  scenes: Scene[];
}

export interface StudioPageMeta {
  id: string;
  projectId: string;
  name: string;
  order: number;
  createdAt: number;
}

export interface Settings {
  mentorPersonality: "Friendly Teacher" | "Strict Mangaka" | "Professional Editor" | "Calm Art Coach";
  readingDirection: "left-to-right" | "right-to-left";
  theme: "system" | "light" | "dark";
}

// ---------------------------------------------------------------------------
// Generic collection helpers
// ---------------------------------------------------------------------------

function collection<T extends { id: string }>(key: string) {
  return {
    all(): T[] {
      return safeGet<T[]>(key, []);
    },
    get(id: string): T | undefined {
      return this.all().find((x) => x.id === id);
    },
    save(item: T): T {
      const items = this.all();
      const idx = items.findIndex((x) => x.id === item.id);
      if (idx >= 0) items[idx] = item;
      else items.push(item);
      safeSet(key, items);
      return item;
    },
    remove(id: string) {
      safeSet(key, this.all().filter((x) => x.id !== id));
    },
    setAll(items: T[]) {
      safeSet(key, items);
    },
  };
}

export const db = {
  projects: collection<Project>("projects"),
  characters: collection<Character>("characters"),
  locations: collection<Location>("locations"),
  factions: collection<Faction>("factions"),
  timeline: collection<TimelineEvent>("timeline"),
  chapters: collection<Chapter>("chapters"),
  scenes: collection<Scene>("scenes"),
  continuityReports: collection<ContinuityReport>("continuity_reports"),
  submissions: collection<Submission>("submissions"),
  notifications: collection<NotificationItem>("notifications"),
  assets: collection<ProjectAsset>("project_assets"),
  snapshots: collection<ProjectSnapshot>("project_snapshots"),
  studioPages: collection<StudioPageMeta>("studio_pages"),

  storyBible: {
    get(projectId: string): StoryBible | undefined {
      return safeGet<StoryBible[]>("story_bibles", []).find((s) => s.projectId === projectId);
    },
    save(bible: StoryBible) {
      const all = safeGet<StoryBible[]>("story_bibles", []);
      const idx = all.findIndex((s) => s.projectId === bible.projectId);
      if (idx >= 0) all[idx] = bible;
      else all.push(bible);
      safeSet("story_bibles", all);
    },
  },

  studioPage: {
    key(projectId: string, pageId: string) {
      return `studio_page:${projectId}:${pageId}`;
    },
    get<T>(projectId: string, pageId: string): T | undefined {
      return safeGet<T | undefined>(this.key(projectId, pageId), undefined);
    },
    save<T>(projectId: string, pageId: string, data: T) {
      safeSet(this.key(projectId, pageId), data);
    },
    remove(projectId: string, pageId: string) {
      try {
        localStorage.removeItem(NS + this.key(projectId, pageId));
      } catch {
        /* ignore */
      }
    },
  },

  learningProfile: {
    get(): LearningProfile {
      return safeGet<LearningProfile>("learning_profile", {
        level: "Not yet assessed",
        strengths: [],
        priorities: [],
        assessed: false,
        skills: {
          line: 0.5,
          anatomy: 0.5,
          perspective: 0.5,
          composition: 0.5,
          storytelling: 0.5,
          rendering: 0.5,
          hands: 0.5,
          expressions: 0.5,
        },
        history: [],
      });
    },
    save(profile: LearningProfile) {
      safeSet("learning_profile", profile);
    },
  },

  mentorChat: {
    get(): MentorMessage[] {
      return safeGet<MentorMessage[]>("mentor_chat", []);
    },
    push(msg: MentorMessage) {
      const all = this.get();
      all.push(msg);
      safeSet("mentor_chat", all.slice(-100));
    },
  },

  settings: {
    get(): Settings {
      return safeGet<Settings>("settings", {
        mentorPersonality: "Friendly Teacher",
        readingDirection: "left-to-right",
        theme: "system",
      });
    },
    save(s: Settings) {
      safeSet("settings", s);
    },
  },
};

export function notify(kind: NotificationItem["kind"], text: string) {
  db.notifications.save({ id: uid("notif"), kind, text, at: Date.now(), read: false });
}

/** Deletes a project and everything scoped to it, so deleted projects don't leave orphaned data behind. */
export function deleteProjectCascade(projectId: string) {
  db.characters.all().filter((c) => c.projectId === projectId).forEach((c) => db.characters.remove(c.id));
  db.locations.all().filter((l) => l.projectId === projectId).forEach((l) => db.locations.remove(l.id));
  db.factions.all().filter((f) => f.projectId === projectId).forEach((f) => db.factions.remove(f.id));
  db.timeline.all().filter((t) => t.projectId === projectId).forEach((t) => db.timeline.remove(t.id));
  db.chapters.all().filter((c) => c.projectId === projectId).forEach((c) => db.chapters.remove(c.id));
  db.scenes.all().filter((s) => s.projectId === projectId).forEach((s) => db.scenes.remove(s.id));
  db.continuityReports.all().filter((r) => r.projectId === projectId).forEach((r) => db.continuityReports.remove(r.id));
  db.assets.all().filter((a) => a.projectId === projectId).forEach((a) => db.assets.remove(a.id));
  db.snapshots.all().filter((s) => s.projectId === projectId).forEach((s) => db.snapshots.remove(s.id));
  const pages = db.studioPages.all().filter((p) => p.projectId === projectId);
  pages.forEach((p) => {
    db.studioPage.remove(projectId, p.id);
    db.studioPages.remove(p.id);
  });
  db.studioPage.remove(projectId, "page-1");
  db.projects.remove(projectId);
}
