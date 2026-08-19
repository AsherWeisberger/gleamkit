import { FOG, INK, MUTE, PAPER, SAND, type SceneId } from "../types";

let grain: HTMLCanvasElement | null = null;

function grainCanvas() {
  if (grain) return grain;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const img = g.createImageData(128, 128);
  let s = 7919;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const n = s / 2147483647;
    const v = n * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 38 + n * 28;
  }
  g.putImageData(img, 0, 0);
  grain = c;
  return c;
}

export function paintGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.07) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "overlay";
  const g = grainCanvas();
  const pat = ctx.createPattern(g, "repeat");
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function fill(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
}

export function paintScene(ctx: CanvasRenderingContext2D, w: number, h: number, scene: SceneId) {
  switch (scene) {
    case "ink": {
      fill(ctx, w, h, INK);
      paintGrain(ctx, w, h, 0.08);
      break;
    }
    case "wash": {
      fill(ctx, w, h, INK);
      const rad = ctx.createRadialGradient(w * 0.72, h * 0.18, 8, w * 0.6, h * 0.3, Math.max(w, h) * 0.72);
      rad.addColorStop(0, "rgba(217,204,172,0.22)");
      rad.addColorStop(0.45, "rgba(217,204,172,0.06)");
      rad.addColorStop(1, "rgba(13,15,20,0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
      const rim = ctx.createRadialGradient(w * 0.2, h * 0.9, 0, w * 0.2, h * 0.9, h);
      rim.addColorStop(0, "rgba(140,146,151,0.12)");
      rim.addColorStop(1, "transparent");
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, w, h);
      paintGrain(ctx, w, h, 0.09);
      break;
    }
    case "dune": {
      fill(ctx, w, h, INK);
      const lin = ctx.createLinearGradient(0, 0, w, h);
      lin.addColorStop(0, INK);
      lin.addColorStop(0.45, MUTE);
      lin.addColorStop(0.72, "rgba(217,204,172,0.35)");
      lin.addColorStop(1, SAND);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = lin;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      paintGrain(ctx, w, h, 0.11);
      break;
    }
    case "harbor": {
      fill(ctx, w, h, INK);
      ctx.fillStyle = MUTE;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(w * 0.58, 0, w * 0.42, h);
      ctx.globalAlpha = 1;
      const split = ctx.createLinearGradient(w * 0.5, 0, w * 0.7, 0);
      split.addColorStop(0, "rgba(13,15,20,0)");
      split.addColorStop(1, "rgba(217,204,172,0.08)");
      ctx.fillStyle = split;
      ctx.fillRect(0, 0, w, h);
      paintGrain(ctx, w, h, 0.08);
      break;
    }
    case "paper": {
      fill(ctx, w, h, PAPER);
      const v = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, Math.max(w, h) * 0.7);
      v.addColorStop(0, "rgba(217,204,172,0.0)");
      v.addColorStop(1, "rgba(217,204,172,0.28)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);
      paintGrain(ctx, w, h, 0.05);
      break;
    }
    case "eclipse": {
      fill(ctx, w, h, INK);
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.62;
      for (let i = 5; i >= 1; i--) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * (i / 5), 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? MUTE : INK;
        ctx.globalAlpha = 0.18 + i * 0.04;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(cx + r * 0.12, cy - r * 0.08, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = SAND;
      ctx.globalAlpha = 0.16;
      ctx.fill();
      ctx.globalAlpha = 1;
      paintGrain(ctx, w, h, 0.08);
      break;
    }
    case "drift": {
      fill(ctx, w, h, INK);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.32);
      ctx.translate(-w / 2, -h / 2);
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 === 0 ? MUTE : FOG;
        ctx.globalAlpha = 0.07 + (i % 3) * 0.03;
        ctx.fillRect(-w, (h / 9) * i, w * 3, h / 18);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      const glow = ctx.createRadialGradient(w * 0.8, h * 0.15, 0, w * 0.8, h * 0.15, w * 0.5);
      glow.addColorStop(0, "rgba(217,204,172,0.18)");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      paintGrain(ctx, w, h, 0.1);
      break;
    }
    case "nocturne": {
      fill(ctx, w, h, INK);
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, INK);
      sky.addColorStop(0.62, INK);
      sky.addColorStop(1, "rgba(217,204,172,0.28)");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = PAPER;
      let s = 1337;
      for (let i = 0; i < 42; i++) {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        const x = (s % 1000) / 1000 * w;
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        const y = ((s % 1000) / 1000) * h * 0.62;
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        const a = 0.12 + ((s % 100) / 100) * 0.35;
        ctx.globalAlpha = a;
        ctx.fillRect(x, y, 1.4, 1.4);
      }
      ctx.globalAlpha = 1;
      paintGrain(ctx, w, h, 0.07);
      break;
    }
  }
}

export function sceneIsLight(scene: SceneId) {
  return scene === "paper" || scene === "dune";
}
