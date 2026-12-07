import { useEffect, useRef, useState } from "react";
import { isTauri, native, type SystemStats } from "./native";

const HISTORY = 40;

/** Simulated stats used only in browser preview; always flagged live=false. */
function simulate(prev: SystemStats | null): SystemStats {
  const cpu = Math.max(3, Math.min(95, (prev?.cpu_percent ?? 22) + (Math.random() - 0.5) * 12));
  return {
    cpu_percent: cpu, cpu_count: 10, cpu_brand: "Simulated CPU",
    mem_used: 9.4e9 + Math.random() * 6e8, mem_total: 16 * 1024 ** 3,
    disk_used: 312e9, disk_total: 494e9, uptime_secs: (prev?.uptime_secs ?? 183_000) + 2,
    os_name: "Simulated", host_name: "preview", process_count: 412,
  };
}

export function useSystemStats(intervalMs = 2000) {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [cpuHistory, setCpuHistory] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const prev = useRef<SystemStats | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const s = isTauri ? await native.systemStats() : simulate(prev.current);
        if (!alive || !s) return;
        prev.current = s;
        setStats(s);
        setCpuHistory((h) => [...h.slice(-(HISTORY - 1)), s.cpu_percent]);
        setError(null);
      } catch (e) {
        setError(String(e));
      }
    };
    tick();
    const id = setInterval(tick, intervalMs);
    return () => { alive = false; clearInterval(id); };
  }, [intervalMs]);

  return { stats, cpuHistory, live: isTauri, error };
}
