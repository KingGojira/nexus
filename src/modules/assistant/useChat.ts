import { useState } from "react";
import { localProvider, type AssistantAction, type ChatMessage } from "../../lib/assistant";
import { createStore } from "../../lib/store";
import { MODULES, isModuleId } from "../registry";
import { tasksStore } from "../../lib/data";
import { uid } from "../../lib/format";
import { useNavigate } from "../../lib/nav";
import { useLauncher } from "../launcher/useLauncher";

const welcome: ChatMessage = { id: "welcome", role: "assistant", at: Date.now(),
  text: "NEXUS assistant online in offline mode. No language model is connected yet — I handle built-in commands only. Type “help” to see them." };
export const chatStore = createStore<ChatMessage[]>("chat", [welcome]);
const provider = localProvider;

export function useChat() {
  const messages = chatStore.use();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { apps, launch } = useLauncher();

  const push = (m: Omit<ChatMessage, "id" | "at">) => chatStore.set((ms) => [...ms, { ...m, id: uid(), at: Date.now() }]);

  /** Executes a proposed action after validating it against known-safe targets. */
  const execute = async (a: AssistantAction) => {
    if (a.type === "navigate" && isModuleId(a.to)) navigate(a.to);
    if (a.type === "add_task") tasksStore.set((t) => [{ id: uid(), title: a.title, done: false, priority: "med" }, ...t]);
    if (a.type === "launch_app") {
      const app = apps.find((x) => x.id === a.appId);
      if (!app) return push({ role: "assistant", text: "That app isn't on the allowlist, so I won't launch it." });
      const r = await launch(app, "assistant");
      push({ role: "assistant", text: r.message });
    }
  };

  const send = async (text: string) => {
    const input = text.trim();
    if (!input || busy) return;
    push({ role: "user", text: input });
    setBusy(true);
    try {
      const r = await provider.reply(input, chatStore.get(), { apps, sections: MODULES.map(({ id, label }) => ({ id, label })) });
      push({ role: "assistant", text: r.text, action: r.action });
      if (r.action) await execute(r.action);
    } finally {
      setBusy(false);
    }
  };
  const clear = () => chatStore.set([{ ...welcome, at: Date.now() }]);
  return { messages, busy, send, clear, provider };
}
