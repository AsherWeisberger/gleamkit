import type { ChromeKind, Frame, SceneId, Shot } from "../types";
import { FOG, INK, MUTE, PAPER, SAND } from "../types";
import { paintScene, sceneIsLight } from "./scenes";

export const FONT = 'IBM Plex Mono, ui-monospace, Menlo, monospace';

export type DrawInput = {
  shot: Shot;
  frame: Frame;
  focus: number[];
  width?: number;
  height?: number;
};

export type Metrics = {
  canvasW: number;
  canvasH: number;
  windowX: number;
  windowY: number;
  windowW: number;
  windowH: number;
  titleH: number;
  charW: number;
  lineH: number;
  pad: number;
  gutter: number;
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function measureChar(ctx: CanvasRenderingContext2D, fontSize: number) {
  ctx.font = `500 ${fontSize}px ${FONT}`;
  return ctx.measureText("M").width || fontSize * 0.62;
}

export function layout(ctx: CanvasRenderingContext2D, shot: Shot, frame: Frame): Metrics {
  const fontSize = shot.fontSize;
  const lineH = Math.round(fontSize * 1.68);
  ctx.font = `500 ${fontSize}px ${FONT}`;
  const charW = measureChar(ctx, fontSize);
  const lines = frame.lines;
  let maxChars = 12;
  for (const line of lines) {
    const n = line.tokens.reduce((a, t) => a + t.text.length, 0);
    if (n > maxChars) maxChars = n;
  }
  const gutter = shot.lineNumbers ? Math.max(28, String(Math.max(1, lines.length)).length * charW + 16) : 8;
  const innerPadX = 22;
  const innerPadY = 18;
  const titleH = shot.chrome === "none" ? 22 : 44;
  const codeW = maxChars * charW;
  const codeH = Math.max(1, lines.length) * lineH;
  const windowW = Math.ceil(Math.max(320, Math.min(920, gutter + codeW + innerPadX * 2 + 8)));
  const windowH = Math.ceil(titleH + innerPadY * 2 + codeH + 8);
  const pad = shot.padding;
  const canvasW = Math.ceil(windowW + pad * 2);
  const canvasH = Math.ceil(windowH + pad * 2);
  return {
    canvasW,
    canvasH,
    windowX: pad,
    windowY: pad,
    windowW,
    windowH,
    titleH,
    charW,
    lineH,
    pad,
    gutter,
  };
}

function windowFill(scene: SceneId) {
  if (scene === "paper") return "#17181e";
  return "#14151b";
}

function drawChrome(
  ctx: CanvasRenderingContext2D,
  m: Metrics,
  chrome: ChromeKind,
  filename: string,
  radius: number,
) {
  const { windowX: x, windowY: y, windowW: w, titleH } = m;
  if (chrome === "none") {
    ctx.fillStyle = FOG;
    ctx.globalAlpha = 0.85;
    ctx.font = `500 11px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText(filename, x + 16, y + titleH / 2);
    ctx.globalAlpha = 1;
    return;
  }

  ctx.fillStyle = "rgba(240,239,236,0.04)";
  ctx.fillRect(x, y, w, titleH);
  ctx.fillStyle = "rgba(240,239,236,0.08)";
  ctx.fillRect(x, y + titleH - 1, w, 1);

  if (chrome === "mac") {
    const cy = y + titleH / 2;
    const dots = [
      { x: x + 20, c: MUTE },
      { x: x + 38, c: FOG },
      { x: x + 56, c: SAND },
    ];
    for (const d of dots) {
      ctx.beginPath();
      ctx.fillStyle = d.c;
      ctx.arc(d.x, cy, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = FOG;
    ctx.font = `500 12px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(filename, x + w / 2, cy + 0.5);
    ctx.textAlign = "left";
  } else {
    ctx.fillStyle = FOG;
    ctx.font = `500 12px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText(filename, x + 16, y + titleH / 2);
    const bx = x + w - 16;
    const cy = y + titleH / 2;
    ctx.strokeStyle = FOG;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 10, cy - 5, 10, 10);
    ctx.beginPath();
    ctx.moveTo(bx - 28, cy + 5);
    ctx.lineTo(bx - 18, cy + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 50, cy - 4);
    ctx.lineTo(bx - 42, cy + 4);
    ctx.moveTo(bx - 42, cy - 4);
    ctx.lineTo(bx - 50, cy + 4);
    ctx.stroke();
    void radius;
  }
}

export function drawShot(ctx: CanvasRenderingContext2D, input: DrawInput, dpr = 1) {
  const { shot, frame, focus } = input;
  const m = layout(ctx, shot, frame);
  const w = input.width || m.canvasW;
  const h = input.height || m.canvasH;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  paintScene(ctx, w, h, shot.scene);

  const { windowX: x, windowY: y, windowW: ww, windowH: wh, titleH, lineH, gutter } = m;
  const r = shot.radius;

  ctx.save();
  ctx.shadowColor = "rgba(13,15,20,0.55)";
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 22;
  roundRect(ctx, x, y, ww, wh, r);
  ctx.fillStyle = windowFill(shot.scene);
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, x, y, ww, wh, r);
  ctx.clip();

  ctx.fillStyle = windowFill(shot.scene);
  ctx.fillRect(x, y, ww, wh);

  drawChrome(ctx, m, shot.chrome, shot.filename, r);

  const innerX = x + 18;
  const innerY = y + titleH + 16;
  const codeX = innerX + gutter;
  ctx.font = `500 ${shot.fontSize}px ${FONT}`;
  ctx.textBaseline = "alphabetic";

  const hasFocus = focus.length > 0;
  const focusSet = new Set(focus);

  for (let i = 0; i < frame.lines.length; i++) {
    const line = frame.lines[i];
    const reveal = frame.reveal[i] ?? 1;
    if (reveal <= 0.01) continue;
    const ly = innerY + i * lineH;
    const dim = hasFocus && !focusSet.has(i + 1);
    const alpha = (dim ? 0.28 : 1) * reveal;
    const slide = (1 - reveal) * 10;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(0, slide);

    if (hasFocus && focusSet.has(i + 1) && reveal > 0.6) {
      ctx.fillStyle = "rgba(217,204,172,0.08)";
      ctx.fillRect(x, ly - shot.fontSize + 2, ww, lineH);
      ctx.fillStyle = SAND;
      ctx.fillRect(x, ly - shot.fontSize + 2, 3, lineH);
    }

    if (shot.lineNumbers) {
      ctx.fillStyle = MUTE;
      ctx.font = `400 ${Math.max(10, shot.fontSize - 3)}px ${FONT}`;
      ctx.textAlign = "right";
      ctx.fillText(String(i + 1), innerX + gutter - 12, ly);
      ctx.textAlign = "left";
    }

    let tx = codeX;
    ctx.font = `500 ${shot.fontSize}px ${FONT}`;
    for (const tok of line.tokens) {
      let font = `500 ${shot.fontSize}px ${FONT}`;
      if (tok.fontStyle === "italic") font = `italic 500 ${shot.fontSize}px ${FONT}`;
      if (tok.fontStyle === "bold") font = `600 ${shot.fontSize}px ${FONT}`;
      if (tok.fontStyle === "italic-bold") font = `italic 600 ${shot.fontSize}px ${FONT}`;
      ctx.font = font;
      ctx.fillStyle = tok.color || PAPER;
      ctx.fillText(tok.text, tx, ly);
      tx += ctx.measureText(tok.text).width;
    }
    ctx.restore();
  }

  if (frame.cursor) {
    const last = frame.lines[frame.lines.length - 1];
    const lastI = Math.max(0, frame.lines.length - 1);
    const lastW = last ? last.tokens.reduce((a, t) => {
      ctx.font = `500 ${shot.fontSize}px ${FONT}`;
      return a + ctx.measureText(t.text).width;
    }, 0) : 0;
    const cx = codeX + lastW + 1;
    const cy = innerY + lastI * lineH;
    ctx.fillStyle = SAND;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(cx, cy - shot.fontSize + 2, 7, shot.fontSize + 4);
    ctx.globalAlpha = 1;
  }

  ctx.restore();

  ctx.save();
  roundRect(ctx, x, y, ww, wh, r);
  ctx.strokeStyle = sceneIsLight(shot.scene) ? "rgba(13,15,20,0.12)" : "rgba(240,239,236,0.08)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  return m;
}

export function makeCanvas(w: number, h: number, dpr: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(w * dpr));
  canvas.height = Math.max(2, Math.round(h * dpr));
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("No canvas");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas, ctx, dpr };
}

export async function renderPng(input: DrawInput, scale = 2): Promise<Blob> {
  await document.fonts.ready.catch(() => {});
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) throw new Error("No canvas");
  const m = layout(probe, input.shot, input.frame);
  const { canvas, ctx, dpr } = makeCanvas(m.canvasW, m.canvasH, scale);
  drawShot(ctx, { ...input, width: m.canvasW, height: m.canvasH }, dpr);
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG failed"))), "image/png");
  });
}

export function measureFor(shot: Shot, frame: Frame) {
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) {
    return { canvasW: 800, canvasH: 500, windowX: 64, windowY: 64, windowW: 672, windowH: 372, titleH: 44, charW: 10, lineH: 27, pad: 64, gutter: 36 };
  }
  return layout(probe, shot, frame);
}
