import { create } from "zustand";
import type { ChromeKind, Frame, KitStatus, PlayMode, SceneId, Shot, Step } from "./types";
import { defaultShot, uid } from "./sample";
import { loadShot, persistShot } from "./db";
import { bootHighlighter, tokenize } from "./engine/highlight";
import { frameFor, playheadAt, timeline, focusFor } from "./engine/animate";
import { copyPng, keepPng, pngName, pngOf } from "./engine/exportPng";
import { encodeWalkthrough, keepVideo } from "./engine/exportVideo";
import { langFromFilename } from "./engine/langs";

type Sheet = "none" | "script" | "kit" | "steps";

type Kit = {
  ready: boolean;
  status: KitStatus;
  statusLabel: string;
  toast: string;
  shot: Shot;
  stepIndex: number;
  playing: boolean;
  loop: boolean;
  clock: number;
  frame: Frame;
  focus: number[];
  sheet: Sheet;
  boot: () => Promise<void>;
  setCode: (code: string) => void;
  setFilename: (name: string) => void;
  setLang: (lang: string) => void;
  setChrome: (c: ChromeKind) => void;
  setPadding: (n: number) => void;
  setRadius: (n: number) => void;
  setFontSize: (n: number) => void;
  setLineNumbers: (on: boolean) => void;
  setScene: (s: SceneId) => void;
  setMode: (m: PlayMode) => void;
  setFocusLine: (n: number, on?: boolean) => void;
  clearFocus: () => void;
  addStep: () => void;
  duplicateStep: () => void;
  deleteStep: (id: string) => void;
  selectStep: (i: number) => void;
  setHold: (id: string, hold: number) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  setLoop: (on: boolean) => void;
  scrub: (t: number) => void;
  tick: (dt: number) => void;
  exportPng: () => Promise<void>;
  copyPng: () => Promise<void>;
  exportVideo: () => Promise<void>;
  persist: () => void;
  note: (msg: string) => void;
};

let persistTimer = 0;
let toastTimer = 0;
let raf = 0;
let lastTs = 0;

function emptyFrame(): Frame {
  return { lines: [], cursor: false, reveal: [] };
}

export const useKit = create<Kit>((set, get) => ({
  ready: false,
  status: "booting",
  statusLabel: "Threading the highlighter",
  toast: "",
  shot: defaultShot(),
  stepIndex: 0,
  playing: false,
  loop: true,
  clock: 0,
  frame: emptyFrame(),
  focus: [],
  sheet: "none",

  boot: async () => {
    set({ status: "booting", statusLabel: "Threading the highlighter", ready: true });
    try {
      await bootHighlighter();
    } catch (err) {
      console.warn(err);
    }
    set({ statusLabel: "Opening the last shot" });
    const shot = await loadShot(defaultShot());
    set({ shot, stepIndex: 0, status: "highlight", statusLabel: "Lighting the type" });
    await get().selectStep(0);
    set({ status: "idle", statusLabel: "" });
  },

  persist: () => {
    window.clearTimeout(persistTimer);
    persistTimer = window.setTimeout(() => {
      void persistShot(get().shot);
    }, 280);
  },

  note: (msg) => {
    set({ toast: msg });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => set({ toast: "" }), 2200);
  },

  setCode: (code) => {
    const shot = get().shot;
    const i = get().stepIndex;
    const steps = shot.steps.map((s, n) => (n === i ? { ...s, code } : s));
    set({ shot: { ...shot, steps } });
    get().persist();
    void refreshFrame();
  },

  setFilename: (name) => {
    const lang = langFromFilename(name) || get().shot.lang;
    set({ shot: { ...get().shot, filename: name, lang } });
    get().persist();
    void refreshFrame();
  },

  setLang: (lang) => {
    set({ shot: { ...get().shot, lang } });
    get().persist();
    void refreshFrame();
  },

  setChrome: (chrome) => {
    set({ shot: { ...get().shot, chrome } });
    get().persist();
  },

  setPadding: (padding) => {
    set({ shot: { ...get().shot, padding } });
    get().persist();
  },

  setRadius: (radius) => {
    set({ shot: { ...get().shot, radius } });
    get().persist();
  },

  setFontSize: (fontSize) => {
    set({ shot: { ...get().shot, fontSize } });
    get().persist();
  },

  setLineNumbers: (lineNumbers) => {
    set({ shot: { ...get().shot, lineNumbers } });
    get().persist();
  },

  setScene: (scene) => {
    set({ shot: { ...get().shot, scene } });
    get().persist();
  },

  setMode: (mode) => {
    set({ shot: { ...get().shot, mode } });
    get().persist();
  },

  setFocusLine: (n, on) => {
    const shot = get().shot;
    const i = get().stepIndex;
    const step = shot.steps[i];
    if (!step) return;
    const has = step.focus.includes(n);
    const nextOn = on == null ? !has : on;
    const focus = nextOn ? Array.from(new Set([...step.focus, n])).sort((a, b) => a - b) : step.focus.filter((x) => x !== n);
    const steps = shot.steps.map((s, idx) => (idx === i ? { ...s, focus } : s));
    set({ shot: { ...shot, steps }, focus });
    get().persist();
  },

  clearFocus: () => {
    const shot = get().shot;
    const i = get().stepIndex;
    const steps = shot.steps.map((s, idx) => (idx === i ? { ...s, focus: [] } : s));
    set({ shot: { ...shot, steps }, focus: [] });
    get().persist();
  },

  addStep: () => {
    const shot = get().shot;
    const cur = shot.steps[get().stepIndex];
    const step: Step = {
      id: uid(),
      code: cur?.code || "",
      focus: cur?.focus ? [...cur.focus] : [],
      hold: 0.9,
    };
    const steps = [...shot.steps];
    steps.splice(get().stepIndex + 1, 0, step);
    set({ shot: { ...shot, steps }, stepIndex: get().stepIndex + 1 });
    get().persist();
    get().note("Step added");
    void refreshFrame();
  },

  duplicateStep: () => get().addStep(),

  deleteStep: (id) => {
    const shot = get().shot;
    if (shot.steps.length <= 1) return;
    const steps = shot.steps.filter((s) => s.id !== id);
    const stepIndex = Math.min(get().stepIndex, steps.length - 1);
    set({ shot: { ...shot, steps }, stepIndex });
    get().persist();
    void get().selectStep(stepIndex);
  },

  selectStep: async (i) => {
    const shot = get().shot;
    const stepIndex = Math.max(0, Math.min(shot.steps.length - 1, i));
    const { marks } = timeline(shot.steps, shot.mode);
    const mark = marks[stepIndex];
    const clock = mark ? mark.start + mark.inDur : 0;
    set({ stepIndex, playing: false, clock, status: "highlight", statusLabel: "Lighting the type" });
    const head = { step: stepIndex, local: 1, phase: "hold" as const };
    const frame = await frameFor(shot.steps, shot.lang, shot.mode, head);
    const focus = shot.steps[stepIndex]?.focus || [];
    set({ frame, focus, status: "idle", statusLabel: "" });
  },

  setHold: (id, hold) => {
    const shot = get().shot;
    const steps = shot.steps.map((s) => (s.id === id ? { ...s, hold } : s));
    set({ shot: { ...shot, steps } });
    get().persist();
  },

  play: () => {
    if (get().playing) return;
    const { total } = timeline(get().shot.steps, get().shot.mode);
    let clock = get().clock;
    if (clock >= total - 0.05) clock = 0;
    set({ playing: true, clock });
    lastTs = 0;
    cancelAnimationFrame(raf);
    const loop = (ts: number) => {
      if (!get().playing) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      get().tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  },

  pause: () => {
    set({ playing: false });
    cancelAnimationFrame(raf);
  },

  togglePlay: () => {
    if (get().playing) get().pause();
    else get().play();
  },

  setLoop: (loop) => set({ loop }),

  scrub: (t) => {
    set({ playing: false, clock: Math.max(0, t) });
    cancelAnimationFrame(raf);
    void refreshFromClock();
  },

  tick: (dt) => {
    const shot = get().shot;
    const { total } = timeline(shot.steps, shot.mode);
    let clock = get().clock + dt;
    if (clock >= total) {
      if (get().loop) clock = clock % total;
      else {
        clock = total;
        set({ playing: false, clock });
        void refreshFromClock();
        return;
      }
    }
    set({ clock });
    void refreshFromClock();
  },

  exportPng: async () => {
    const { shot, frame, focus } = get();
    set({ status: "exporting", statusLabel: "Printing the frame" });
    try {
      const blob = await pngOf(shot, frame, focus);
      await keepPng(blob, pngName(shot.filename));
      get().note("PNG saved");
    } catch (err) {
      get().note(err instanceof Error ? err.message : "PNG failed");
    } finally {
      set({ status: "idle", statusLabel: "" });
    }
  },

  copyPng: async () => {
    const { shot, frame, focus } = get();
    set({ status: "exporting", statusLabel: "Copying the frame" });
    try {
      const blob = await pngOf(shot, frame, focus);
      await copyPng(blob);
      get().note("PNG on clipboard");
    } catch (err) {
      get().note(err instanceof Error ? err.message : "Copy failed");
    } finally {
      set({ status: "idle", statusLabel: "" });
    }
  },

  exportVideo: async () => {
    const shot = get().shot;
    set({ status: "encoding", statusLabel: "Encoding the walkthrough" });
    get().pause();
    try {
      const { blob, filename } = await encodeWalkthrough({
        shot,
        onProgress: (p, label) => set({ status: "encoding", statusLabel: label, }),
      });
      keepVideo(blob, filename);
      get().note("Video saved");
    } catch (err) {
      get().note(err instanceof Error ? err.message : "Video failed");
    } finally {
      set({ status: "idle", statusLabel: "" });
    }
  },
}));

async function refreshFrame() {
  const s = useKit.getState();
  const step = s.shot.steps[s.stepIndex];
  if (!step) return;
  try {
    const lines = await tokenize(step.code, s.shot.lang);
    useKit.setState({
      frame: { lines, cursor: false, reveal: lines.map(() => 1) },
      focus: step.focus,
    });
  } catch {
    /* keep last */
  }
}

async function refreshFromClock() {
  const s = useKit.getState();
  const head = playheadAt(s.shot.steps, s.shot.mode, s.clock, s.loop);
  const frame = await frameFor(s.shot.steps, s.shot.lang, s.shot.mode, head);
  const focus = focusFor(s.shot.steps, head);
  useKit.setState({ frame, focus, stepIndex: head.step });
}

export { timeline };
