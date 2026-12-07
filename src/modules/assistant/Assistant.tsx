import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, Sparkles, Trash2, User } from "lucide-react";
import { Button, PageHeader, SourceBadge, cx } from "../../components/ui";
import { useChat } from "./useChat";

const SUGGESTIONS = ["help", "open system", "add task review pull requests", "open safari", "what time is it"];

export function Orb({ size = 56, active }: { size?: number; active?: boolean }) {
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <div className={cx("absolute inset-0 rounded-full accent-gradient blur-xl opacity-60", active && "animate-orb")} />
      <div className="relative h-full w-full rounded-full accent-gradient animate-orb" style={{ boxShadow: "inset 0 -8px 20px rgb(0 0 0 / .35), inset 0 6px 14px rgb(255 255 255 / .35)" }} />
    </div>
  );
}

export default function Assistant() {
  const { messages, busy, send, clear, provider } = useChat();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const submit = () => { send(draft); setDraft(""); };

  return (
    <div className="flex h-[calc(100vh-6.5rem)] flex-col">
      <PageHeader title="Assistant" subtitle={`Engine: ${provider.name}`}>
        <SourceBadge live={false} label={provider.isModel ? "AI model" : "No AI model"} />
        <Button onClick={clear} title="Clear conversation"><Trash2 size={14} /> Clear</Button>
      </PageHeader>

      <div className="glass flex min-h-0 flex-1 flex-col rounded-2xl animate-fade-up">
        <div className="flex-1 space-y-4 overflow-y-auto p-6" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={cx("flex gap-3 animate-fade-up", m.role === "user" && "flex-row-reverse")}>
              <div className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-xl", m.role === "user" ? "bg-white/10" : "accent-gradient")}>
                {m.role === "user" ? <User size={15} /> : <Bot size={15} />}
              </div>
              <div className={cx("max-w-[70%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                m.role === "user" ? "bg-[rgb(var(--accent)/.18)] ring-1 ring-[rgb(var(--accent)/.3)]" : "bg-white/[.05] ring-1 ring-white/[.07]")}>
                {m.text}
                {m.action && <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-black/30 px-2 py-0.5 text-[11px] text-accent-2"><Sparkles size={11} />{m.action.type.replace("_", " ")}</div>}
              </div>
            </div>
          ))}
          {busy && <div className="flex items-center gap-3 text-sm text-white/40"><Orb size={22} active /> Processing…</div>}
          <div ref={endRef} />
        </div>

        <div className="border-t border-white/5 p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} disabled={busy}
                className="rounded-full bg-white/[.04] px-3 py-1 text-xs text-white/55 ring-1 ring-white/[.08] transition hover:bg-white/[.08] hover:text-white cursor-pointer">{s}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex items-end gap-3 rounded-2xl bg-white/[.04] p-2 ring-1 ring-white/10 focus-within:ring-[rgb(var(--accent)/.5)]">
            <textarea ref={inputRef} rows={1} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Message the assistant"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
              placeholder="Ask NEXUS or give a command…" className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-white/30" />
            <button type="submit" disabled={!draft.trim() || busy} aria-label="Send"
              className="grid h-10 w-10 place-items-center rounded-xl accent-gradient text-white transition disabled:opacity-30 cursor-pointer"><ArrowUp size={18} /></button>
          </form>
        </div>
      </div>
    </div>
  );
}
