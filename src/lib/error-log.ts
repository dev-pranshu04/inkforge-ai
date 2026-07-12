// Lightweight local error logging. This app has no backend telemetry —
// errors are just logged to the console so they show up in the browser
// devtools / Vercel function logs during development and demoing.
export function logAppError(error: unknown, context: Record<string, unknown> = {}) {
  // eslint-disable-next-line no-console
  console.error("[InkForge]", error, context);
}
