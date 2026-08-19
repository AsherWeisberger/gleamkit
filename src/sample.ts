import type { Shot } from "./types";

const s1 = `export function gleam(t: number) {
  return t
}`;

const s2 = `export function gleam(t: number) {
  const pulse = Math.sin(t)
  return pulse
}`;

const s3 = `export function gleam(t: number) {
  const pulse = Math.sin(t) * 0.5 + 0.5
  return pulse.toFixed(2)
}`;

const s4 = `export function gleam(t: number) {
  const pulse = Math.sin(t) * 0.5 + 0.5
  const sand = "#D9CCAC"
  return { pulse: pulse.toFixed(2), sand }
}`;

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function defaultShot(): Shot {
  return {
    filename: "gleam.ts",
    lang: "typescript",
    chrome: "mac",
    padding: 64,
    radius: 18,
    fontSize: 16,
    lineNumbers: true,
    scene: "wash",
    mode: "typewriter",
    steps: [
      { id: uid(), code: s1, focus: [], hold: 0.9 },
      { id: uid(), code: s2, focus: [2], hold: 0.9 },
      { id: uid(), code: s3, focus: [2, 3], hold: 1.0 },
      { id: uid(), code: s4, focus: [3, 4], hold: 1.2 },
    ],
  };
}
