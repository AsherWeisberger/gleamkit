import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
  WebMOutputFormat,
  canEncodeVideo,
  getFirstEncodableVideoCodec,
} from "mediabunny";
import type { PlayMode, Shot } from "../types";
import { frameFor, playheadAt, timeline, focusFor } from "./animate";
import { drawShot, layout, makeCanvas } from "./render";

export const FPS = 30;

async function safe(p: Promise<boolean>) {
  try {
    return !!(await p);
  } catch {
    return false;
  }
}

export async function probeVideo() {
  const avc = await safe(canEncodeVideo("avc"));
  const vp9 = await safe(canEncodeVideo("vp9"));
  const vp8 = await safe(canEncodeVideo("vp8"));
  let recWebm = false;
  let recMp4 = false;
  try {
    recWebm = typeof MediaRecorder !== "undefined" && (MediaRecorder.isTypeSupported("video/webm;codecs=vp9") || MediaRecorder.isTypeSupported("video/webm;codecs=vp8") || MediaRecorder.isTypeSupported("video/webm"));
  } catch { recWebm = false; }
  try {
    recMp4 = typeof MediaRecorder !== "undefined" && (MediaRecorder.isTypeSupported("video/mp4") || MediaRecorder.isTypeSupported("video/mp4;codecs=avc1"));
  } catch { recMp4 = false; }
  return { avc, vp9, vp8, recWebm, recMp4, mp4: avc || recMp4, webm: vp9 || vp8 || recWebm };
}

export type EncodeOpts = {
  shot: Shot;
  loopOnce?: boolean;
  format?: "webm" | "mp4";
  onProgress?: (p: number, label: string) => void;
};

async function longestFrame(shot: Shot) {
  let best = shot.steps[0]?.code || "";
  for (const s of shot.steps) if (s.code.length > best.length) best = s.code;
  const dummy = await frameFor([{ id: "x", code: best, focus: [], hold: 1 }], shot.lang, shot.mode, { step: 0, local: 1, phase: "hold" });
  const probe = document.createElement("canvas").getContext("2d")!;
  return layout(probe, shot, dummy);
}

async function paintAt(
  ctx: CanvasRenderingContext2D,
  shot: Shot,
  mode: PlayMode,
  t: number,
  w: number,
  h: number,
  dpr: number,
) {
  const head = playheadAt(shot.steps, mode, t, false);
  const frame = await frameFor(shot.steps, shot.lang, mode, head);
  const focus = focusFor(shot.steps, head);
  drawShot(ctx, { shot, frame, focus, width: w, height: h }, dpr);
}

export async function encodeWalkthrough(opts: EncodeOpts): Promise<{ blob: Blob; filename: string }> {
  await document.fonts.ready.catch(() => {});
  const shot = opts.shot;
  const mode = shot.mode;
  const { total } = timeline(shot.steps, mode);
  const duration = Math.max(1.2, total);
  const m = await longestFrame(shot);
  const w = m.canvasW;
  const h = m.canvasH;
  const support = await probeVideo();
  opts.onProgress?.(0.02, "Preparing encode");
  const prefer = opts.format || "webm";
  const order: Array<"webm" | "mp4"> = prefer === "mp4" ? ["mp4", "webm"] : ["webm", "mp4"];
  for (const fmt of order) {
    const can = fmt === "webm" ? (support.vp9 || support.vp8) : support.avc;
    if (!can) continue;
    try {
      const blob = await encodeWebCodecs(shot, mode, duration, w, h, fmt, opts.onProgress);
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      return { blob, filename: fileName(shot.filename, ext) };
    } catch (err) {
      console.warn(fmt + " webcodecs failed", err);
    }
  }

  const blob = await encodeRecorder(shot, mode, duration, w, h, support, opts.onProgress);
  const ext = blob.type.includes("mp4") ? "mp4" : "webm";
  return { blob, filename: fileName(shot.filename, ext) };
}

async function encodeWebCodecs(
  shot: Shot,
  mode: PlayMode,
  duration: number,
  w: number,
  h: number,
  format: "mp4" | "webm",
  onProgress?: (p: number, label: string) => void,
) {
  const { canvas, ctx, dpr } = makeCanvas(w, h, 2);
  const codecs = format === "mp4" ? (["avc"] as const) : (["vp9", "vp8"] as const);
  const vCodec = await getFirstEncodableVideoCodec([...codecs]);
  if (!vCodec) throw new Error("No video codec");
  const videoSource = new CanvasSource(canvas, {
    codec: vCodec,
    quality: new Quality({ bitrate: 6_000_000 }),
  });
  const output = new Output({
    format: format === "mp4" ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat(),
    target: new BufferTarget(),
  });
  output.addVideoTrack(videoSource, { frameRate: FPS });
  await output.start();
  const total = Math.max(1, Math.round(duration * FPS));
  for (let i = 0; i < total; i++) {
    const t = i / FPS;
    await paintAt(ctx, shot, mode, t, w, h, dpr);
    await videoSource.add(i / FPS, 1 / FPS, { keyFrame: i % 30 === 0 });
    if (i % 4 === 0) onProgress?.(0.05 + (i / total) * 0.9, `Encoding ${Math.floor(i / FPS)}s`);
  }
  videoSource.close();
  onProgress?.(0.97, format === "mp4" ? "Writing MP4" : "Writing WebM");
  await output.finalize();
  const buf = output.target.buffer;
  if (!buf) throw new Error("Empty encode");
  return new Blob([buf], { type: format === "mp4" ? "video/mp4" : "video/webm" });
}

async function encodeRecorder(
  shot: Shot,
  mode: PlayMode,
  duration: number,
  w: number,
  h: number,
  support: Awaited<ReturnType<typeof probeVideo>>,
  onProgress?: (p: number, label: string) => void,
) {
  const { canvas, ctx, dpr } = makeCanvas(w, h, 2);
  const stream = canvas.captureStream(FPS);
  const mime = pickMime(support);
  let rec: MediaRecorder;
  try {
    rec = mime
      ? new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 })
      : new MediaRecorder(stream, { videoBitsPerSecond: 5_000_000 });
  } catch {
    rec = new MediaRecorder(stream);
  }
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  const type = rec.mimeType || mime || "video/webm";
  const done = new Promise<Blob>((resolve, reject) => {
    rec.onstop = () => {
      const blob = new Blob(chunks, { type });
      if (!blob.size) reject(new Error("MediaRecorder produced an empty file"));
      else resolve(blob);
    };
    rec.onerror = () => reject(new Error("MediaRecorder failed"));
  });
  rec.start(120);
  const total = Math.max(1, Math.round(duration * FPS));
  for (let i = 0; i < total; i++) {
    await paintAt(ctx, shot, mode, i / FPS, w, h, dpr);
    if (i % 6 === 0) onProgress?.(i / total, `Recording ${Math.floor(i / FPS)}s`);
    await new Promise((r) => setTimeout(r, 1000 / FPS));
  }
  rec.stop();
  return done;
}

function pickMime(support: Awaited<ReturnType<typeof probeVideo>>) {
  const cands = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    support.recMp4 ? "video/mp4" : "",
  ].filter(Boolean);
  for (const c of cands) {
    try {
      if (MediaRecorder.isTypeSupported(c)) return c;
    } catch { /* skip */ }
  }
  return "";
}

function fileName(filename: string, ext: string) {
  const base = (filename || "gleam").replace(/\.[^.]+$/, "") || "gleam";
  return `${base}.${ext}`;
}

export function keepVideo(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 12000);
}
