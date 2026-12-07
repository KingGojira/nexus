import { createStore } from "./store";
import { seedAutomations, seedEvents, seedProjects, seedTasks, type Automation, type CalEvent, type Project, type Task } from "./mock";

// User-editable data: starts from samples, then becomes the user's own (persisted locally).
export const tasksStore = createStore<Task[]>("tasks", seedTasks());
export const eventsStore = createStore<CalEvent[]>("events", seedEvents());
export const projectsStore = createStore<Project[]>("projects", seedProjects());
export const automationsStore = createStore<Automation[]>("automations", seedAutomations());
