# InkForge AI

An AI-assisted manga/manhwa creation and learning workspace. Single-browser,
no login, no server database — built for a personal portfolio demo (a
handful of users, not production scale).

## What's real vs. simplified

**Real, working AI (via Groq, free tier):**
- Story Agent — brainstorming chat in the Story Bible
- Director Agent — turns a scene brief into 3 shot-list directions
- Continuity Agent — checks your story bible/cast/timeline/scenes for contradictions
- Art Mentor Agent — critiques drawings you upload (vision model)
- Skill Assessment — estimates a skill profile from 1-5 uploaded drawings
- AI Mentor — persistent, persona-driven chat

**Real, no AI needed:**
- Manual canvas editor (panels, freehand drawing, speech bubbles, layers, undo/redo, PNG export) — built on Konva
- Full CRUD for projects, characters, locations, factions, timeline, chapters, scenes
- Asset library, version checkpoints, project archive export (zip)
- Daily/weekly challenges, notifications, settings

**Deliberately NOT included:** AI image generation. This build never generates
or alters artwork — you draw it, the AI only reads and comments on it.

## Data storage

Everything lives in the browser's `localStorage` (and nowhere else — no
signup, no server database). That means:
- Data is per-browser. Clearing site data or switching browsers/devices loses it.
- It's genuinely private — nothing you create is sent anywhere except the
  specific text/image you send to the AI features, which goes only to Groq.

## Deploying on Vercel

1. Push this folder to a GitHub repo.
2. In Vercel: **New Project → Import** that repo. Framework preset: Vite (auto-detected).
3. Before the first deploy, add an environment variable:
   `GROQ_API_KEY` = your key from https://console.groq.com/keys (free, no card required)
4. Deploy. That's it — no other config needed.

If you add the env var *after* the first deploy, redeploy once so it picks it up.

## Local development

```
npm install
npm run dev
```

AI features won't work with plain `npm run dev` (that only serves the
frontend). To test AI locally, install the Vercel CLI and run `vercel dev`
instead, with `GROQ_API_KEY` in a local `.env` file (see `.env.example`).
