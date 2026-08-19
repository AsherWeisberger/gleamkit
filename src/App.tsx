import { useEffect } from "react";
import { useKit } from "./store";
import { Desk } from "./ui/Desk";

export function App() {
  const boot = useKit((s) => s.boot);

  useEffect(() => {
    let alive = true;
    requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (alive) void boot();
      }, 0);
    });
    return () => {
      alive = false;
    };
  }, [boot]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const s = useKit.getState();
      if ((e.metaKey || e.ctrlKey) && (e.key === "e" || e.key === "E")) {
        e.preventDefault();
        void s.exportPng();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        s.addStep();
        return;
      }
      if (!typing && e.code === "Space" && !e.repeat) {
        e.preventDefault();
        s.togglePlay();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <Desk />;
}
