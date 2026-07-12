import { db, uid, notify, type ContinuityReport } from "@/lib/db";
import { runContinuityCheck } from "@/lib/ai";

/** Runs a real continuity check for a project and persists the report. Shared by the Continuity page and the Studio Inspector so both use identical logic. */
export async function checkProjectContinuity(projectId: string): Promise<ContinuityReport> {
  const bible = db.storyBible.get(projectId);
  const characters = db.characters.all().filter((c) => c.projectId === projectId);
  const timeline = db.timeline.all().filter((t) => t.projectId === projectId).sort((a, b) => a.order - b.order);
  const scenes = db.scenes.all().filter((s) => s.projectId === projectId);

  const r = await runContinuityCheck({
    premise: bible?.premise ?? "",
    characters: characters.map((c) => ({ name: c.name, appearance: c.appearance, injuries: c.injuries, secrets: c.secrets })),
    timeline: timeline.map((t) => ({ title: t.title, when: t.when, description: t.description })),
    scenes: scenes.map((s) => ({ title: s.title, brief: s.brief, location: s.location })),
  });

  const saved: ContinuityReport = {
    id: uid("report"),
    projectId,
    createdAt: Date.now(),
    score: r.score,
    issues: r.issues.map((i) => ({ id: uid("issue"), ...i, resolved: false })),
  };
  db.continuityReports.save(saved);
  const critical = saved.issues.filter((i) => i.severity !== "ok").length;
  if (critical > 0) notify("continuity", `Continuity check found ${critical} issue${critical === 1 ? "" : "s"}.`);
  return saved;
}

export function latestContinuityReport(projectId: string): ContinuityReport | undefined {
  return db.continuityReports.all().filter((r) => r.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt)[0];
}
