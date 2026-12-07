import { AppWindow, Calendar, Code2, Compass, Folder, Mail, MessageCircle, Music, NotebookPen, Settings, SquareTerminal, Hash, Headphones, type LucideIcon } from "lucide-react";
export const APP_ICONS: Record<string, { icon: LucideIcon; hue: number }> = {
  safari: { icon: Compass, hue: 205 }, finder: { icon: Folder, hue: 215 }, terminal: { icon: SquareTerminal, hue: 140 },
  mail: { icon: Mail, hue: 210 }, calendar: { icon: Calendar, hue: 0 }, notes: { icon: NotebookPen, hue: 45 },
  music: { icon: Music, hue: 345 }, messages: { icon: MessageCircle, hue: 130 }, settings: { icon: Settings, hue: 230 },
  vscode: { icon: Code2, hue: 205 }, spotify: { icon: Headphones, hue: 145 }, slack: { icon: Hash, hue: 290 },
};
export const appIcon = (id: string) => APP_ICONS[id] ?? { icon: AppWindow, hue: 260 };
