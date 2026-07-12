import { createFileRoute, useParams } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { db, type StoryBible, type Character } from "@/lib/db";
import { askStoryAssistant } from "@/lib/ai";
import { useAiTask } from "@/lib/use-ai-task";

export const Route = createFileRoute("/app/projects/$projectId/story")({
  head: () => ({ meta: [{ title: "Story Bible — InkForge AI" }] }),
  component: Story,
});

const suggestedQuestions = [
  "What does the protagonist want emotionally, not just plot-wise?",
  "Suggest 3 ways to raise the stakes in the next chapter.",
  "What's a piece of foreshadowing I could plant now?",
];

function emptyBible(projectId: string): StoryBible {
  return { projectId, premise: "", genre: "", themes: "", tone: "", targetAudience: "", worldRules: "", powerSystem: "", synopsis: "" };
}

function Story() {
  const { projectId } = useParams({ from: "/app/projects/$projectId/story" });
  const [bible, setBible] = useState<StoryBible>(() => db.storyBible.get(projectId) ?? emptyBible(projectId));
  const [characters, setCharacters] = useState<Character[]>([]);
  const [chat, setChat] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const { loading, error, run } = useAiTask<string>();
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCharacters(db.characters.all().filter((c) => c.projectId === projectId));
  }, [projectId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  function field<K extends keyof StoryBible>(key: K) {
    return {
      value: bible[key] as string,
      onChange: (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
        const next = { ...bible, [key]: e.target.value };
        setBible(next);
      },
      onBlur: () => db.storyBible.save(bible),
    };
  }

  async function ask(question: string) {
    if (!question.trim()) return;
    const userMsg = { role: "user" as const, text: question };
    setChat((c) => [...c, userMsg]);
    setInput("");
    const reply = await run(() =>
      askStoryAssistant({
        premise: bible.premise,
        genre: bible.genre,
        synopsis: bible.synopsis,
        question,
        history: chat,
      }),
    );
    if (reply) setChat((c) => [...c, { role: "assistant", text: reply }]);
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader eyebrow="Story" title="Story Bible" description="Premise, arcs, and the invisible rules that keep the story honest. Everything here saves automatically." />
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-8 space-y-5">
          <Card title="Premise">
            <textarea {...field("premise")} rows={2} placeholder="One sentence you'd tell a friend about this story…" className="w-full bg-transparent font-serif text-lg leading-snug resize-none focus:outline-none" />
          </Card>
          <div className="grid grid-cols-2 gap-5">
            <Card title="Genre"><input {...field("genre")} placeholder="e.g. Fantasy / political drama" className="w-full bg-transparent text-sm focus:outline-none" /></Card>
            <Card title="Tone"><input {...field("tone")} placeholder="e.g. Restrained, cinematic" className="w-full bg-transparent text-sm focus:outline-none" /></Card>
          </div>
          <Card title="Themes"><textarea {...field("themes")} rows={2} placeholder="What is this story really about?" className="w-full bg-transparent text-sm resize-none focus:outline-none" /></Card>
          <Card title="World rules"><textarea {...field("worldRules")} rows={2} placeholder="Rules the world must never break" className="w-full bg-transparent text-sm resize-none focus:outline-none" /></Card>
          <Card title="Power system"><textarea {...field("powerSystem")} rows={2} placeholder="Magic, tech, or politics that drives conflict" className="w-full bg-transparent text-sm resize-none focus:outline-none" /></Card>
          <Card title="Synopsis"><textarea {...field("synopsis")} rows={5} placeholder="A short overview of the story so far" className="w-full bg-transparent text-sm resize-none focus:outline-none" /></Card>
        </div>
        <div className="col-span-12 lg:col-span-4 space-y-4">
          <Card title="AI Story Agent">
            <div className="space-y-2 text-sm mb-3">
              {suggestedQuestions.map((q) => (
                <button key={q} onClick={() => ask(q)} disabled={loading} className="w-full text-left p-2.5 border border-border rounded-md text-sm hover:border-vermilion transition flex items-start gap-2 disabled:opacity-50">
                  <Sparkles className="h-3.5 w-3.5 text-vermilion mt-0.5 shrink-0" />{q}
                </button>
              ))}
            </div>
            {chat.length > 0 && (
              <div className="space-y-3 mb-3 max-h-80 overflow-y-auto pr-1">
                {chat.map((m, i) => (
                  <div key={i} className={m.role === "user" ? "text-sm font-medium" : "text-sm text-muted-foreground border-l-2 border-vermilion/40 pl-2"}>
                    {m.text}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            )}
            {error && <div className="text-xs text-destructive mb-2">{error}</div>}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about plot, dialogue, lore…"
                className="flex-1 h-9 px-2.5 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-vermilion"
              />
              <button type="submit" disabled={loading || !input.trim()} className="h-9 w-9 grid place-items-center rounded-md bg-vermilion text-vermilion-foreground disabled:opacity-50">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          </Card>
          <Card title="Cast (quick)">
            {characters.length === 0 ? (
              <p className="text-xs text-muted-foreground">No characters yet — add some on the Characters page.</p>
            ) : (
              <ul className="space-y-2">
                {characters.map((c) => (
                  <li key={c.id} className="flex items-center gap-2 text-sm">
                    {c.portrait ? (
                      <img src={c.portrait} alt="" className="h-8 w-8 rounded-md object-cover ink-hairline" />
                    ) : (
                      <div className="h-8 w-8 rounded-md bg-canvas grid place-items-center text-xs font-mono">{c.name[0]}</div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate">{c.name}</div>
                      <div className="text-[10px] font-mono text-muted-foreground truncate">{c.role}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">{title}</div>
      {children}
    </div>
  );
}
