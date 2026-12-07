import type { ComponentType } from "react";
import { Bot, CalendarCheck, Cpu, FolderKanban, LayoutDashboard, Music2, Rocket, Settings, Workflow, type LucideIcon } from "lucide-react";
import Home from "./home/Home";
import Assistant from "./assistant/Assistant";
import System from "./system/System";
import Music from "./music/Music";
import Calendar from "./calendar/Calendar";
import Projects from "./projects/Projects";
import Launcher from "./launcher/Launcher";
import Automations from "./automations/Automations";
import SettingsPage from "./settings/SettingsPage";

export interface ModuleDef { id: string; label: string; icon: LucideIcon; component: ComponentType; group: "core" | "tools" | "system" }

/** Single source of truth for sections: sidebar, routing, palette and assistant read this. */
export const MODULES = [
  { id: "home", label: "Home", icon: LayoutDashboard, component: Home, group: "core" },
  { id: "assistant", label: "Assistant", icon: Bot, component: Assistant, group: "core" },
  { id: "system", label: "System", icon: Cpu, component: System, group: "core" },
  { id: "music", label: "Music", icon: Music2, component: Music, group: "tools" },
  { id: "calendar", label: "Calendar & Tasks", icon: CalendarCheck, component: Calendar, group: "tools" },
  { id: "projects", label: "Projects", icon: FolderKanban, component: Projects, group: "tools" },
  { id: "launcher", label: "Launcher", icon: Rocket, component: Launcher, group: "tools" },
  { id: "automations", label: "Automations", icon: Workflow, component: Automations, group: "system" },
  { id: "settings", label: "Settings", icon: Settings, component: SettingsPage, group: "system" },
] as const satisfies readonly ModuleDef[];

export type ModuleId = (typeof MODULES)[number]["id"];
export const isModuleId = (s: string): s is ModuleId => MODULES.some((m) => m.id === s);
