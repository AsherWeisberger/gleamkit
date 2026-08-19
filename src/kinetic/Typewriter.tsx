import { useEffect, useState } from "react";

/** Originkit-class typewriter. Original, in-repo. */
export function Typewriter({ text, className = "", cps = 28 }: { text: string; className?: string; cps?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setN(i);
      if (i >= text.length) window.clearInterval(id);
    }, Math.max(12, 1000 / cps));
    return () => window.clearInterval(id);
  }, [text, cps]);
  return (
    <span className={className}>
      {text.slice(0, n)}
      {n < text.length ? <span className="caret" aria-hidden="true" /> : null}
    </span>
  );
}
