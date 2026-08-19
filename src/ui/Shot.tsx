import { useEffect, useRef } from "react";
import { useKit } from "../store";
import { drawShot, measureFor } from "../engine/render";
import { Typewriter } from "../kinetic/Typewriter";
import { LineReveal } from "../kinetic/LineReveal";

export function Shot() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const shot = useKit((s) => s.shot);
  const frame = useKit((s) => s.frame);
  const focus = useKit((s) => s.focus);
  const empty = !shot.steps[0]?.code.trim() && shot.steps.every((s) => !s.code.trim());

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || empty) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paint = () => {
      const m = measureFor(shot, frame);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const maxW = wrap.clientWidth - 24;
      const maxH = wrap.clientHeight - 24;
      const scale = Math.min(1, maxW / m.canvasW, maxH / m.canvasH);
      const cssW = Math.max(2, m.canvasW * scale);
      const cssH = Math.max(2, m.canvasH * scale);
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(m.canvasW * dpr);
      canvas.height = Math.round(m.canvasH * dpr);
      drawShot(ctx, { shot, frame, focus, width: m.canvasW, height: m.canvasH }, dpr);
    };

    void document.fonts.ready.then(paint);
    paint();
    const ro = new ResizeObserver(() => paint());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [shot, frame, focus, empty]);

  return (
    <div className="shot-wrap" ref={wrapRef}>
      {empty ? (
        <div className="empty">
          <p className="empty-kicker">In the tab</p>
          <h2 className="empty-mark">
            <LineReveal>
              {["Gleam", "kit"]}
            </LineReveal>
          </h2>
          <p className="empty-lede">
            <Typewriter text="Code shots that never leave this tab." cps={22} />
          </p>
        </div>
      ) : (
        <canvas ref={canvasRef} className="shot-canvas" aria-label="Code shot preview" />
      )}
    </div>
  );
}
