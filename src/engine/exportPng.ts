import type { Frame, Shot } from "../types";
import { renderPng } from "./render";

export async function keepPng(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 8000);
}

export async function copyPng(blob: Blob) {
  const item = new ClipboardItem({ "image/png": blob });
  await navigator.clipboard.write([item]);
}

export async function pngOf(shot: Shot, frame: Frame, focus: number[]) {
  return renderPng({ shot, frame, focus }, 2);
}

export function pngName(filename: string) {
  const base = (filename || "gleam").replace(/\.[^.]+$/, "") || "gleam";
  return `${base}.png`;
}
