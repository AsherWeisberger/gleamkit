import type { ReactNode } from "react";

/** Staggered line reveal. Original, in-repo. */
export function LineReveal({ children, className = "" }: { children: ReactNode[]; className?: string }) {
  return (
    <span className={"line-reveal " + className}>
      {children.map((child, i) => (
        <span key={i} className="line-reveal-row" style={{ animationDelay: i * 70 + "ms" }}>
          {child}
        </span>
      ))}
    </span>
  );
}
