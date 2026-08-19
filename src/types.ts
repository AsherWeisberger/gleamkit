export type ChromeKind = "mac" | "windows" | "none";
export type SceneId = "ink" | "wash" | "dune" | "harbor" | "paper" | "eclipse" | "drift" | "nocturne";
export type PlayMode = "typewriter" | "lines";
export type KitStatus = "idle" | "booting" | "highlight" | "exporting" | "encoding";

export type Step = {
  id: string;
  code: string;
  focus: number[];
  hold: number;
};

export type Shot = {
  filename: string;
  lang: string;
  chrome: ChromeKind;
  padding: number;
  radius: number;
  fontSize: number;
  lineNumbers: boolean;
  scene: SceneId;
  mode: PlayMode;
  steps: Step[];
};

export type Token = {
  text: string;
  color: string;
  fontStyle?: "italic" | "bold" | "italic-bold";
};

export type Line = {
  tokens: Token[];
  raw: string;
};

export type Frame = {
  lines: Line[];
  cursor: boolean;
  reveal: number[];
};

export const SCENES: { id: SceneId; name: string }[] = [
  { id: "ink", name: "Ink" },
  { id: "wash", name: "Wash" },
  { id: "dune", name: "Dune" },
  { id: "harbor", name: "Harbor" },
  { id: "paper", name: "Paper" },
  { id: "eclipse", name: "Eclipse" },
  { id: "drift", name: "Drift" },
  { id: "nocturne", name: "Nocturne" },
];

export const INK = "#0D0F14";
export const MUTE = "#575860";
export const FOG = "#8C9297";
export const SAND = "#D9CCAC";
export const PAPER = "#F0EFEC";
