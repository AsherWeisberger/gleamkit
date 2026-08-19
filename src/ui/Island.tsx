import { useKit } from "../store";
import { StatusOrb, type StatusOrbState } from "./StatusOrb";

export function Island() {
  const status = useKit((s) => s.status);
  const label = useKit((s) => s.statusLabel);
  if (status === "idle") return null;
  const state: StatusOrbState =
    status === "booting" ? "connecting" : status === "highlight" ? "searching" : status === "encoding" ? "shaping" : status === "exporting" ? "composing" : "working";
  return (
    <div className="island" role="status" aria-live="polite">
      <StatusOrb label={label || "Working"} state={state} tone="dark" />
    </div>
  );
}
