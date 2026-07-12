import { db, uid } from "./db";
import { assets } from "@/data/mock";

const SEED_FLAG = "inkforge:v1:seeded";

/** Populates one demo project on first run only. Safe to call on every boot. */
export function seedIfEmpty() {
  try {
    if (localStorage.getItem(SEED_FLAG)) return;
  } catch {
    return;
  }

  if (db.projects.all().length > 0) {
    try {
      localStorage.setItem(SEED_FLAG, "1");
    } catch {
      /* ignore */
    }
    return;
  }

  const projectId = "the-last-ember";
  const now = Date.now();

  db.projects.save({
    id: projectId,
    title: "The Last Ember",
    format: "Manga",
    premise:
      "A disgraced knight returns to the capital carrying a broken royal sword and a secret that could begin a civil war.",
    status: "Inking",
    createdAt: now - 1000 * 60 * 60 * 24 * 6,
    updatedAt: now - 1000 * 60 * 60 * 2,
    cover: assets.arinEntrance,
  });

  db.storyBible.save({
    projectId,
    premise:
      "A disgraced knight returns to the capital carrying a broken royal sword and a secret that could begin a civil war.",
    genre: "Fantasy / Political drama",
    themes: "Identity, loyalty, the cost of secrets",
    tone: "Tense, quiet, occasionally lyrical",
    targetAudience: "Young adult / seinen readers",
    worldRules: "Royal knights swear blood oaths; breaking one marks the sword itself.",
    powerSystem: "No overt magic — political and martial stakes only, for now.",
    synopsis:
      "Arin Vale returns to the capital in disgrace, hiding an injury and a broken royal blade. Palace archivist Mira Solen begins noticing inconsistencies in the official record — inconsistencies that lead straight back to him.",
  });

  const arinId = uid("char");
  const miraId = uid("char");

  db.characters.save({
    id: arinId,
    projectId,
    name: "Arin Vale",
    role: "Disgraced Royal Knight",
    faction: "None (formerly Crown)",
    appearance: "Scar above the LEFT eyebrow. Jacket torn on the right shoulder.",
    personality: "Guarded, dutiful, quietly self-punishing.",
    motivation: "Protect the truth about the broken sword long enough to warn the king.",
    relationships: "Was betrothed to the princess before his disgrace.",
    injuries: "Right shoulder wound, concealed. Favours his left arm.",
    secrets: "He broke his oath sword himself, to stop a coup — not out of cowardice.",
    portrait: assets.characterArin,
    createdAt: now,
  });

  db.characters.save({
    id: miraId,
    projectId,
    name: "Mira Solen",
    role: "Junior Palace Archivist",
    faction: "Palace Library",
    appearance: "Ink-stained fingers, always carries a ledger.",
    personality: "Sharp observer, stubborn, doesn't let inconsistencies go.",
    motivation: "Prove the palace records have been quietly altered.",
    relationships: "No prior connection to Arin — meets him for the first time in Ch. 3.",
    injuries: "None.",
    secrets: "Suspects a cover-up but has no proof yet.",
    portrait: assets.characterMira,
    createdAt: now,
  });

  db.locations.save({
    id: uid("loc"),
    projectId,
    name: "Throne Room",
    description: "Vast, cold stone hall. Rain visible through tall east-facing windows.",
    recurringProps: "The gate behind the throne, the unlit central brazier.",
  });

  db.timeline.save({
    id: uid("evt"),
    projectId,
    title: "The sword is broken",
    when: "Chapter 4 (past)",
    description: "Arin breaks his own oath sword to stop a coup attempt.",
    order: 1,
  });
  db.timeline.save({
    id: uid("evt"),
    projectId,
    title: "Arin returns to the capital",
    when: "Chapter 3, present",
    description: "He enters the throne room before dawn, hiding his injury.",
    order: 2,
  });

  const ch1 = uid("ch");
  const ch2 = uid("ch");
  const ch3 = uid("ch");
  db.chapters.save({ id: ch1, projectId, n: 1, title: "The Long Road Home", status: "Complete", createdAt: now });
  db.chapters.save({ id: ch2, projectId, n: 2, title: "Ashes in the Rain", status: "Complete", createdAt: now });
  db.chapters.save({ id: ch3, projectId, n: 3, title: "The Throne Before Dawn", status: "In Production", createdAt: now });

  db.scenes.save({
    id: uid("sc"),
    projectId,
    chapterId: ch3,
    title: "Arrival at the throne room",
    location: "Throne Room · Pre-dawn",
    emotionalGoal: "Establish Arin's return without revealing him to Mira.",
    brief: "A defeated knight enters the throne room while hiding a wound.",
  });

  db.notifications.save({
    id: uid("notif"),
    kind: "system",
    text: "Welcome to InkForge — this demo project was pre-loaded so you have something to explore.",
    at: now,
    read: false,
  });

  try {
    localStorage.setItem(SEED_FLAG, "1");
  } catch {
    /* ignore */
  }
}
