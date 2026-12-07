/**
 * Assistant abstraction. The UI only talks to `AssistantProvider`, so a real
 * model (local or cloud) can be dropped in later. The AI never gets a shell:
 * it may only *propose* typed actions, which the UI validates and — for
 * system actions — asks the user to approve.
 */
import type { AllowedApp } from "./native";

export type AssistantAction =
  | { type: "navigate"; to: string }
  | { type: "launch_app"; appId: string; appName: string }
  | { type: "add_task"; title: string };

export interface ChatMessage { id: string; role: "user" | "assistant"; text: string; action?: AssistantAction; at: number }
export interface AssistantContext { apps: AllowedApp[]; sections: { id: string; label: string }[] }
export interface AssistantReply { text: string; action?: AssistantAction }

export interface AssistantProvider {
  id: string;
  name: string;
  /** true only when backed by a real language model */
  isModel: boolean;
  reply(input: string, history: ChatMessage[], ctx: AssistantContext): Promise<AssistantReply>;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

export function parseIntent(input: string, ctx: AssistantContext): AssistantReply {
  const text = norm(input);

  const task = input.match(/^\s*(?:add|create|new)\s+(?:a\s+)?task:?\s+(.+)$/i) ?? input.match(/^\s*remind me to\s+(.+)$/i);
  if (task) {
    const title = task[1].trim().replace(/[.!]$/, "");
    return { text: `Added “${title}” to your tasks.`, action: { type: "add_task", title } };
  }

  const open = text.match(/^(?:open|launch|start|go to|show)\s+(?:the\s+)?(.+?)(?:\s+app)?$/);
  if (open) {
    const target = open[1];
    const section = ctx.sections.find((s) => norm(s.label) === target || s.id === target || norm(s.label).startsWith(target));
    if (section) return { text: `Opening ${section.label}.`, action: { type: "navigate", to: section.id } };
    const app = ctx.apps.find((a) => norm(a.name) === target || a.id === target || norm(a.name).startsWith(target));
    if (app) return { text: `I can launch ${app.name}. It's on the allowlist — approve the request to continue.`, action: { type: "launch_app", appId: app.id, appName: app.name } };
    return { text: `“${open[1]}” isn't a NEXUS section or an allow-listed app. You can add apps to the allowlist in src-tauri/src/apps.rs.` };
  }

  if (/^(hi|hello|hey)\b/.test(text)) return { text: "Hello. I'm running in offline mode — I can navigate NEXUS, add tasks and launch allow-listed apps. Try “open music” or “add task call the bank”." };
  if (/\b(help|what can you do|commands)\b/.test(text))
    return { text: "Offline commands:\n• open <section> — e.g. “open calendar”\n• open <app> — e.g. “open safari” (asks permission)\n• add task <title>\n• time / date\nA language model isn't connected yet, so free-form questions won't get real answers." };
  if (/\b(time)\b/.test(text)) return { text: `It's ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.` };
  if (/\b(date|day is it|today)\b/.test(text)) return { text: `Today is ${new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}.` };

  return { text: "I don't have a language model connected yet, so I can only handle built-in commands. Type “help” to see them." };
}

/** Free, offline, deterministic. Clearly not an AI model. */
export const localProvider: AssistantProvider = {
  id: "local-commands",
  name: "Local command engine",
  isModel: false,
  async reply(input, _history, ctx) {
    await new Promise((r) => setTimeout(r, 350)); // brief "thinking" for UX feedback
    return parseIntent(input, ctx);
  },
};
