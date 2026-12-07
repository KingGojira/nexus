import { useEffect, useState } from "react";
import { isTauri, native, type AllowedApp } from "../../lib/native";
import { FALLBACK_APPS } from "../../lib/apps";
import { useConfirm } from "../../components/confirm";
import { useSettings } from "../../lib/settings";

export type LaunchResult = { ok: true; message: string } | { ok: false; message: string };

/** Allow-listed app launching with an explicit permission gate. */
export function useLauncher() {
  const [apps, setApps] = useState<AllowedApp[]>(FALLBACK_APPS);
  const confirm = useConfirm();
  const { settings } = useSettings();

  useEffect(() => { native.allowedApps().then((a) => a && setApps(a)).catch(() => {}); }, []);

  const launch = async (app: AllowedApp, requestedBy: "user" | "assistant" = "user"): Promise<LaunchResult> => {
    // Requests from the assistant always need approval, regardless of settings.
    if (settings.confirmSystemActions || requestedBy === "assistant") {
      const ok = await confirm({
        title: `Launch ${app.name}?`,
        body: requestedBy === "assistant"
          ? `The assistant wants to open “${app.name}” (allowlist id: ${app.id}). Nothing else will be executed.`
          : `NEXUS will open “${app.name}” via the native allowlist (id: ${app.id}).`,
        confirmLabel: "Launch",
      });
      if (!ok) return { ok: false, message: "Cancelled." };
    }
    if (!isTauri) return { ok: false, message: `Browser preview: can't launch native apps. Run the desktop build to open ${app.name}.` };
    try {
      await native.launchApp(app.id);
      return { ok: true, message: `Launched ${app.name}.` };
    } catch (e) {
      return { ok: false, message: String(e) };
    }
  };
  return { apps, launch };
}
