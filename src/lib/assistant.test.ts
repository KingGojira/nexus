import { describe, expect, it } from "vitest";
import { parseIntent } from "./assistant";
import { mergeSettings, DEFAULT_SETTINGS } from "./settings";

const ctx = {
  apps: [{ id: "safari", name: "Safari" }, { id: "vscode", name: "Visual Studio Code" }],
  sections: [{ id: "music", label: "Music" }, { id: "calendar", label: "Calendar & Tasks" }],
};

describe("parseIntent", () => {
  it("navigates to sections", () => {
    expect(parseIntent("open music", ctx).action).toEqual({ type: "navigate", to: "music" });
    expect(parseIntent("Go to calendar", ctx).action).toEqual({ type: "navigate", to: "calendar" });
  });
  it("proposes launching only allow-listed apps", () => {
    expect(parseIntent("launch Safari", ctx).action).toMatchObject({ type: "launch_app", appId: "safari" });
    expect(parseIntent("open visual studio code", ctx).action).toMatchObject({ appId: "vscode" });
    expect(parseIntent("open rm -rf /", ctx).action).toBeUndefined();
    expect(parseIntent("open calculator", ctx).action).toBeUndefined();
  });
  it("adds tasks", () => {
    expect(parseIntent("add task call the bank.", ctx).action).toEqual({ type: "add_task", title: "call the bank" });
    expect(parseIntent("remind me to water plants", ctx).action).toEqual({ type: "add_task", title: "water plants" });
  });
  it("is honest when it cannot answer", () => {
    expect(parseIntent("what is the meaning of life", ctx).text).toMatch(/language model/);
  });
});

describe("settings", () => {
  it("merges stored settings over defaults", () => {
    expect(mergeSettings({ accent: "blue" })).toEqual({ ...DEFAULT_SETTINGS, accent: "blue" });
    expect(mergeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
});
