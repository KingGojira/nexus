import { Component, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

/** Isolates module crashes so the shell and navigation keep working. */
export class ModuleBoundary extends Component<{ name: string; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="glass mx-auto mt-16 max-w-lg rounded-2xl p-8 text-center">
        <TriangleAlert className="mx-auto mb-3 text-amber-300" />
        <h2 className="mb-1 text-lg font-semibold">The “{this.props.name}” module crashed</h2>
        <p className="mb-4 text-sm text-white/50">{this.state.error.message}</p>
        <button onClick={() => this.setState({ error: null })} className="rounded-xl bg-white/10 px-4 py-2 text-sm cursor-pointer">Retry</button>
      </div>
    );
  }
}
