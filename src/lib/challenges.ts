export interface Challenge {
  id: string;
  category: "Anatomy" | "Perspective" | "Expression" | "Storyboard" | "Composition";
  prompt: string;
  minutes: number;
}

export const challenges: Challenge[] = [
  { id: "c1", category: "Anatomy", prompt: "Draw a hand gripping a broken sword hilt.", minutes: 15 },
  { id: "c2", category: "Perspective", prompt: "Draw a small room in two-point perspective, empty except for one chair.", minutes: 20 },
  { id: "c3", category: "Expression", prompt: "Draw the same face showing three different levels of the same emotion.", minutes: 15 },
  { id: "c4", category: "Storyboard", prompt: "Storyboard a 4-panel sequence: a door opens, someone hesitates, they step through, the door closes.", minutes: 20 },
  { id: "c5", category: "Anatomy", prompt: "Draw a figure running, focusing on the torso twist.", minutes: 15 },
  { id: "c6", category: "Composition", prompt: "Compose a panel where the reader's eye is guided from bottom-left to top-right.", minutes: 15 },
  { id: "c7", category: "Perspective", prompt: "Draw a staircase from below, three-point perspective.", minutes: 20 },
  { id: "c8", category: "Expression", prompt: "Draw a character trying to hide that they're lying.", minutes: 15 },
  { id: "c9", category: "Anatomy", prompt: "Draw two hands clasped together in worry.", minutes: 15 },
  { id: "c10", category: "Storyboard", prompt: "Storyboard the moment a character notices something is wrong, in 3 panels.", minutes: 20 },
  { id: "c11", category: "Composition", prompt: "Draw a wide establishing shot with a single small figure for scale.", minutes: 15 },
  { id: "c12", category: "Perspective", prompt: "Draw a rain-soaked street reflecting a streetlamp.", minutes: 20 },
];

function dayIndex() {
  const start = new Date(2026, 0, 1).getTime();
  const now = Date.now();
  return Math.floor((now - start) / (1000 * 60 * 60 * 24));
}

export function getDailyChallenge(): Challenge {
  const idx = ((dayIndex() % challenges.length) + challenges.length) % challenges.length;
  return challenges[idx];
}

export function getWeeklyChallenge(): Challenge {
  const week = Math.floor(dayIndex() / 7);
  const idx = ((week % challenges.length) + challenges.length) % challenges.length;
  return challenges[(idx + 3) % challenges.length];
}
