// Vercel Edge Function — proxies chat requests to Groq's free, OpenAI-compatible
// API. The API key lives only in the Vercel environment variable GROQ_API_KEY
// and is never sent to the browser.
//
// Request body:
//   {
//     kind: "text" | "vision",   // which Groq model family to use
//     messages: [...],           // OpenAI-style chat messages
//     json?: boolean,            // ask the model to return strict JSON
//     temperature?: number,
//     max_tokens?: number
//   }

export const config = { runtime: "edge" };

// NOTE: Groq deprecated llama-3.3-70b-versatile and meta-llama/llama-4-scout
// on 2026-06-17. Using their officially recommended replacements instead.
const TEXT_MODEL = "openai/gpt-oss-120b";
const VISION_MODEL = "qwen/qwen3.6-27b";

const MAX_TOKENS_CAP = 1200;

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: unknown;
};

interface RequestBody {
  kind?: "text" | "vision";
  messages?: ChatMessage[];
  json?: boolean;
  temperature?: number;
  max_tokens?: number;
}

function cors(res: Response): Response {
  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return res;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return cors(new Response(null, { status: 204 }));
  }

  if (req.method !== "POST") {
    return cors(new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 }));
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return cors(
      new Response(
        JSON.stringify({
          error:
            "GROQ_API_KEY is not set on the server. Add it in Vercel → Project → Settings → Environment Variables, then redeploy.",
        }),
        { status: 500 },
      ),
    );
  }

  let body: RequestBody;
  try {
    body = await req.json();
  } catch {
    return cors(new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400 }));
  }

  const { kind = "text", messages, json = false, temperature = 0.6, max_tokens } = body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return cors(new Response(JSON.stringify({ error: "messages[] is required" }), { status: 400 }));
  }

  const model = kind === "vision" ? VISION_MODEL : TEXT_MODEL;
  const cappedTokens = Math.min(max_tokens ?? MAX_TOKENS_CAP, MAX_TOKENS_CAP);

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: cappedTokens,
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      const message =
        (data && (data.error?.message || data.message)) || `Groq API error (${upstream.status})`;
      return cors(new Response(JSON.stringify({ error: message }), { status: upstream.status }));
    }

    const text: string = data?.choices?.[0]?.message?.content ?? "";
    return cors(new Response(JSON.stringify({ text }), { status: 200 }));
  } catch (err) {
    return cors(
      new Response(
        JSON.stringify({ error: err instanceof Error ? err.message : "Unknown server error" }),
        { status: 502 },
      ),
    );
  }
}
