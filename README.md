# Gleamkit

Snappify-class animated code shots, fully local. Paste the snippet. Add steps. Play the typewriter. Export PNG or video. No account. No watermark. Code never leaves the tab.

Made by [Asher Weisberger](https://x.com/AsherWeisberger) ([@AsherWeisberger](https://x.com/AsherWeisberger))

Live: https://asherweisberger.github.io/gleamkit/

## Why

Snappify is a paid studio for beautiful code presentations: window chrome, line focus, animated steps, video. Ray.so and Carbon are free, but they upload the snippet. Gleamkit does the paid job in the tab — highlighter, steps, PNG, and video all stay on this origin.

## What it does

- **Paste or type** — syntax highlight locally with a bundled Shiki (20+ languages). No CDN.
- **Window chrome** — Mac dots, Windows, or none. Editable filename.
- **Padding, radius, type size, line numbers**
- **Scenes** — grain and wash backgrounds designed on the Motion palette (Ink, Wash, Dune, Harbor, Paper, Eclipse, Drift, Nocturne). Sand accent only.
- **Line focus** — light a few lines, dim the rest
- **Steps** — snapshots of the snippet. Play typewriter or line-reveal. Scrub. Loop.
- **PNG @2x** — download the current frame, or copy it. Same renderer as the preview.
- **Video** — WebM of the walkthrough, MP4 when WebCodecs allows. No watermark.
- **IndexedDB** — last snippet and steps persist on this device
- **Keys** — ⌘/Ctrl+E PNG, Space play/pause, ⌘/Ctrl+Enter add step
- **Phone (390)** — preview fills the sheet, Play in the dock, live states in a top island pill

## Privacy

Code is tokenized and encoded in this tab. IndexedDB is this origin only. There is no Gleamkit server.

## Run

```bash
bun install
bun run dev
```

Build writes `docs/` for GitHub Pages (legacy, no Actions):

```bash
bun run build
```

MIT © 2026 Asher Weisberger ([@AsherWeisberger](https://x.com/AsherWeisberger))
