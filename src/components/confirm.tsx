import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import { Button } from "./ui";

interface Request { title: string; body: string; confirmLabel?: string; danger?: boolean; resolve: (ok: boolean) => void }
type ConfirmFn = (r: Omit<Request, "resolve">) => Promise<boolean>;
const Ctx = createContext<ConfirmFn>(async () => false);

/** Explicit user permission gate for any system-affecting action. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<Request | null>(null);
  const confirm = useCallback<ConfirmFn>((r) => new Promise((resolve) => setReq({ ...r, resolve })), []);
  const close = (ok: boolean) => { req?.resolve(ok); setReq(null); };
  return (
    <Ctx.Provider value={confirm}>
      {children}
      {req && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm" onClick={() => close(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="glass animate-fade-up w-[420px] rounded-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-300"><ShieldAlert size={20} /></div>
              <h2 id="confirm-title" className="text-lg font-semibold">{req.title}</h2>
            </div>
            <p className="mb-6 text-sm leading-relaxed text-white/60">{req.body}</p>
            <div className="flex justify-end gap-2">
              <Button onClick={() => close(false)} autoFocus>Cancel</Button>
              <Button variant={req.danger ? "danger" : "primary"} onClick={() => close(true)}>{req.confirmLabel ?? "Allow"}</Button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
export const useConfirm = () => useContext(Ctx);
