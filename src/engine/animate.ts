import type { Frame, Line, PlayMode, Step } from "../types";
import { tokenize, tokenizeSyncFallback } from "./highlight";

export function sharedPrefix(a: string, b: string) {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a[i] === b[i]) i++;
  return i;
}

/** Morph `from` → `to` at t∈[0,1]. Delete to shared prefix, then type the rest. */
export function morphText(from: string, to: string, t: number): { text: string; cursor: boolean } {
  if (from === to) return { text: to, cursor: false };
  const p = sharedPrefix(from, to);
  const del = from.length - p;
  const add = to.length - p;
  const delW = del === 0 ? 0 : 0.38;
  const addW = 1 - delW;
  if (t <= 0) return { text: from, cursor: true };
  if (t >= 1) return { text: to, cursor: false };
  if (del > 0 && t < delW) {
    const n = Math.round((t / delW) * del);
    return { text: from.slice(0, from.length - n), cursor: true };
  }
  const u = del === 0 ? t : (t - delW) / Math.max(0.001, addW);
  const n = Math.round(Math.max(0, Math.min(1, u)) * add);
  return { text: to.slice(0, p + n), cursor: u < 1 };
}

export function lineRevealMask(lineCount: number, t: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < lineCount; i++) {
    const start = lineCount <= 1 ? 0 : (i / lineCount) * 0.72;
    const local = (t - start) / 0.28;
    out.push(Math.max(0, Math.min(1, local)));
  }
  return out;
}

export type Playhead = {
  step: number;
  local: number;
  phase: "in" | "hold";
};

export function stepDuration(step: Step, prevLen: number, mode: PlayMode) {
  const chars = Math.max(8, step.code.length);
  const inDur = mode === "lines" ? Math.max(0.7, step.code.split("\n").length * 0.12) : Math.max(0.85, Math.min(4.2, chars * 0.028 + Math.abs(step.code.length - prevLen) * 0.012));
  return { inDur, hold: Math.max(0.35, step.hold) };
}

export function timeline(steps: Step[], mode: PlayMode) {
  let t = 0;
  const marks: { start: number; inDur: number; hold: number; end: number }[] = [];
  let prevLen = 0;
  for (const step of steps) {
    const d = stepDuration(step, prevLen, mode);
    marks.push({ start: t, inDur: d.inDur, hold: d.hold, end: t + d.inDur + d.hold });
    t += d.inDur + d.hold;
    prevLen = step.code.length;
  }
  return { total: t, marks };
}

export function playheadAt(steps: Step[], mode: PlayMode, time: number, loop: boolean): Playhead {
  if (steps.length === 0) return { step: 0, local: 1, phase: "hold" };
  const { total, marks } = timeline(steps, mode);
  let t = time;
  if (loop && total > 0) t = ((t % total) + total) % total;
  else t = Math.max(0, Math.min(total, t));
  for (let i = 0; i < marks.length; i++) {
    const m = marks[i];
    if (t <= m.end || i === marks.length - 1) {
      const into = t - m.start;
      if (into < m.inDur) return { step: i, local: m.inDur <= 0 ? 1 : into / m.inDur, phase: "in" };
      return { step: i, local: 1, phase: "hold" };
    }
  }
  return { step: steps.length - 1, local: 1, phase: "hold" };
}

export async function frameFor(
  steps: Step[],
  lang: string,
  mode: PlayMode,
  head: Playhead,
): Promise<Frame> {
  const cur = steps[head.step] || steps[0];
  const prev = steps[head.step - 1];
  const from = prev ? prev.code : "";
  const to = cur?.code || "";
  let text = to;
  let cursor = false;
  let reveal: number[] = [];

  if (head.phase === "in") {
    if (mode === "lines" && !prev) {
      text = to;
      reveal = lineRevealMask(to.split("\n").length, head.local);
    } else {
      const m = morphText(from, to, head.local);
      text = m.text;
      cursor = m.cursor;
      if (mode === "lines") reveal = lineRevealMask(text.split("\n").length, head.local);
    }
  } else {
    reveal = to.split("\n").map(() => 1);
  }

  let lines: Line[];
  try {
    lines = await tokenize(text, lang);
  } catch {
    lines = tokenizeSyncFallback(text);
  }
  if (reveal.length !== lines.length) {
    reveal = lines.map((_, i) => (reveal[i] == null ? 1 : reveal[i]));
  }
  return { lines, cursor, reveal };
}

export function focusFor(steps: Step[], head: Playhead): number[] {
  const cur = steps[head.step];
  if (!cur) return [];
  if (head.phase === "in" && head.local < 0.55) return [];
  return cur.focus;
}
