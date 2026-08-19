import { useEffect, useRef } from "react";

/** Pointer-reactive dot field. Cheap, DPR≤2, pauses when hidden. */
export function KineticGrid({ colors }: { colors: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cols = useRef(colors);
  cols.current = colors;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let alive = true;
    let vis = true;
    let running = false;
    let mx = -999;
    let my = -999;
    const ptr = { x: 0, y: 0 };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const gap = 28;
      const colsN = Math.ceil(w / gap) + 1;
      const rowsN = Math.ceil(h / gap) + 1;
      const pal = cols.current.length ? cols.current : ["#D9CCAC"];
      ptr.x += (mx - ptr.x) * 0.12;
      ptr.y += (my - ptr.y) * 0.12;
      for (let y = 0; y < rowsN; y++) {
        for (let x = 0; x < colsN; x++) {
          const px = x * gap + 8;
          const py = y * gap + 8;
          const dx = px - ptr.x;
          const dy = py - ptr.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          const pull = Math.max(0, 1 - d / 160);
          const ox = (dx / (d + 0.01)) * pull * 10;
          const oy = (dy / (d + 0.01)) * pull * 10;
          const breathe = reduced ? 0 : Math.sin(t / 900 + x * 0.3 + y * 0.2) * 0.35;
          ctx.globalAlpha = 0.12 + pull * 0.45;
          ctx.fillStyle = pal[(x + y) % pal.length];
          const r = 1.1 + pull * 1.8 + breathe;
          ctx.beginPath();
          ctx.arc(px - ox, py - oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const tick = (now: number) => {
      if (!alive || !running) return;
      paint(now);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!alive || running) return;
      if (!vis || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      mx = e.clientX - b.left;
      my = e.clientY - b.top;
    };
    const onVis = () => (document.hidden ? stop() : start());
    const io = new IntersectionObserver((entries) => {
      vis = !!(entries[0] && entries[0].isIntersecting);
      vis ? start() : stop();
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize);
    resize();
    paint(0);
    start();
    return () => {
      alive = false;
      stop();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="kinetic-grid" aria-hidden="true" />;
}
