import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shell/StubPage";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { db, uid, type MentorMessage, type Settings } from "@/lib/db";
import { mentorReply } from "@/lib/ai";
import { useAiTask } from "@/lib/use-ai-task";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/learn/mentor")({
  head: () => ({ meta: [{ title: "Mentor — InkForge AI" }] }),
  component: Mentor,
});

const modes: Settings["mentorPersonality"][] = ["Friendly Teacher", "Strict Mangaka", "Professional Editor", "Calm Art Coach"];

function Mentor() {
  const [settings, setSettings] = useState<Settings>(() => db.settings.get());
  const [messages, setMessages] = useState<MentorMessage[]>(() => db.mentorChat.get());
  const [input, setInput] = useState("");
  const { loading, error, run } = useAiTask<string>();
  const profile = db.learningProfile.get();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function setPersona(p: Settings["mentorPersonality"]) {
    const next = { ...settings, mentorPersonality: p };
    setSettings(next);
    db.settings.save(next);
  }

  async function send(text: string) {
    if (!text.trim()) return;
    const userMsg: MentorMessage = { id: uid("msg"), role: "user", text, at: Date.now() };
    db.mentorChat.push(userMsg);
    setMessages((m) => [...m, userMsg]);
    setInput("");
    const reply = await run(() =>
      mentorReply({
        persona: settings.mentorPersonality,
        learningLevel: profile.level,
        priorities: profile.priorities,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        message: text,
      }),
    );
    if (reply) {
      const mentorMsg: MentorMessage = { id: uid("msg"), role: "mentor", text: reply, at: Date.now() };
      db.mentorChat.push(mentorMsg);
      setMessages((m) => [...m, mentorMsg]);
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <PageHeader eyebrow="Learn" title="AI Mentor" description="Persona-driven, remembers your learning profile, always speaks in evidence." />
      <div className="grid md:grid-cols-3 gap-5">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Mentor personality</div>
          <div className="space-y-1.5">
            {modes.map((m) => (
              <button key={m} onClick={() => setPersona(m)} className={cn("w-full text-left h-9 px-3 rounded-md text-sm border", m === settings.mentorPersonality ? "border-vermilion bg-vermilion/10" : "border-border hover:border-foreground/50")}>{m}</button>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground">
            <div className="font-mono uppercase tracking-wider mb-1">Context the mentor uses</div>
            Level: {profile.level}<br />
            Priorities: {profile.priorities.slice(0, 2).join(", ") || "none yet"}
          </div>
        </div>
        <div className="md:col-span-2 rounded-xl border border-border bg-surface p-5 flex flex-col h-[520px]">
          <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1">
            {messages.length === 0 && (
              <div className="text-sm text-muted-foreground flex items-start gap-2"><Sparkles className="h-3.5 w-3.5 text-vermilion mt-0.5" /> Ask your mentor anything — about a technique, a piece of feedback, or what to focus on next.</div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cn("text-sm max-w-[85%] rounded-lg px-3 py-2", m.role === "user" ? "ml-auto bg-vermilion/10" : "border border-border")}>
                {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          {error && <div className="text-xs text-destructive mb-2">{error}</div>}
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask your mentor…" className="flex-1 h-10 px-3 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-vermilion" />
            <button type="submit" disabled={loading || !input.trim()} className="h-10 w-10 grid place-items-center rounded-md bg-vermilion text-vermilion-foreground disabled:opacity-50">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
