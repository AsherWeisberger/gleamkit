import { useKit } from "../store";
import { Island } from "./Island";
import { StatusOrb } from "./StatusOrb";
import { Shot } from "./Shot";
import { KineticGrid } from "../kinetic/Grid";
import { Script } from "./Script";
import { Kit } from "./Kit";
import { Film } from "./Film";
import { LANGS } from "../engine/langs";
import { SCENES } from "../types";

export function Desk() {
  const status = useKit((s) => s.status);
  const statusLabel = useKit((s) => s.statusLabel);
  const toast = useKit((s) => s.toast);
  const sheet = useKit((s) => s.sheet);
  const shot = useKit((s) => s.shot);
  const stepIndex = useKit((s) => s.stepIndex);
  const playing = useKit((s) => s.playing);
  const togglePlay = useKit((s) => s.togglePlay);
  const addStep = useKit((s) => s.addStep);
  const exportPng = useKit((s) => s.exportPng);
  const copyPng = useKit((s) => s.copyPng);
  const exportVideo = useKit((s) => s.exportVideo);
  const setCode = useKit((s) => s.setCode);
  const setFilename = useKit((s) => s.setFilename);
  const setLang = useKit((s) => s.setLang);
  const setChrome = useKit((s) => s.setChrome);
  const setPadding = useKit((s) => s.setPadding);
  const setRadius = useKit((s) => s.setRadius);
  const setFontSize = useKit((s) => s.setFontSize);
  const setLineNumbers = useKit((s) => s.setLineNumbers);
  const setScene = useKit((s) => s.setScene);
  const setMode = useKit((s) => s.setMode);
  const selectStep = useKit((s) => s.selectStep);
  const setFocusLine = useKit((s) => s.setFocusLine);
  const clearFocus = useKit((s) => s.clearFocus);
  const loop = useKit((s) => s.loop);
  const setLoop = useKit((s) => s.setLoop);

  const setSheet = (next: typeof sheet) => useKit.setState({ sheet: next === sheet ? "none" : next });
  const step = shot.steps[stepIndex];
  const code = step?.code || "";
  const focus = step?.focus || [];
  const lineCount = code.split("\n").length;

  return (
    <div className="desk">
      <div className="grain" aria-hidden="true" />
      <Island />

      <header className="mast">
        <div className="brand">
          <span className="mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <div>
            <p className="word">Gleamkit</p>
            <p className="byline">
              Made by Asher Weisberger ·{" "}
              <a href="https://x.com/AsherWeisberger" rel="noopener noreferrer">
                @AsherWeisberger
              </a>
            </p>
          </div>
        </div>
        {status !== "idle" ? (
          <StatusOrb className="orb-desk-only" label={statusLabel || "Working"} state="weaving" tone="dark" />
        ) : (
          <p className="hint desk-only">Space plays the walkthrough</p>
        )}
        <div className="mast-acts desk-only">
          <button type="button" className="text-btn" onClick={() => void copyPng()}>
            Copy
          </button>
          <button type="button" className="text-btn" onClick={() => void exportPng()}>
            PNG
          </button>
          <button type="button" className="btn solid weight" onClick={() => void exportVideo()}>
            Video
          </button>
        </div>
      </header>

      <Script />
      <section className="stage">
        <KineticGrid colors={["#D9CCAC", "#8C9297", "#575860"]} />
        <Shot />
        <Film />
      </section>
      <Kit />

      <nav className="dock" aria-label="Phone actions">
        <button type="button" className="solid" onClick={togglePlay}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className={sheet === "steps" ? "on" : ""} onClick={() => setSheet("steps")}>
          Steps
        </button>
        <button type="button" className={sheet === "script" ? "on" : ""} onClick={() => setSheet("script")}>
          Code
        </button>
        <button type="button" className={sheet === "kit" ? "on" : ""} onClick={() => setSheet("kit")}>
          Kit
        </button>
      </nav>

      {sheet !== "none" ? (
        <div className="sheet">
          <div className="sheet-head">
            <p className="kicker">{sheet === "script" ? "Script" : sheet === "kit" ? "Kit" : "Steps"}</p>
            <button type="button" className="text-btn" onClick={() => setSheet("none")}>
              Close
            </button>
          </div>
          {sheet === "script" ? (
            <>
              <label className="file-field">
                Filename
                <input value={shot.filename} onChange={(e) => setFilename(e.target.value)} spellCheck={false} />
              </label>
              <label className="file-field">
                Language
                <select value={shot.lang} onChange={(e) => setLang(e.target.value)}>
                  {LANGS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
              <textarea className="manuscript" value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} />
              <p className="kicker">Line focus</p>
              <div className="focus-rows">
                {Array.from({ length: Math.min(lineCount, 24) }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={"focus-n" + (focus.includes(i + 1) ? " on" : "")}
                    onClick={() => setFocusLine(i + 1)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button type="button" className="text-btn" onClick={clearFocus}>
                Clear focus
              </button>
            </>
          ) : null}
          {sheet === "kit" ? (
            <>
              <div className="seg">
                {(["mac", "windows", "none"] as const).map((c) => (
                  <button key={c} type="button" className={shot.chrome === c ? "on" : ""} onClick={() => setChrome(c)}>
                    {c === "mac" ? "Mac" : c === "windows" ? "Windows" : "None"}
                  </button>
                ))}
              </div>
              <label className="sl">
                <span>Padding {shot.padding}</span>
                <input type="range" min={24} max={120} value={shot.padding} onChange={(e) => setPadding(Number(e.target.value))} />
              </label>
              <label className="sl">
                <span>Radius {shot.radius}</span>
                <input type="range" min={0} max={32} value={shot.radius} onChange={(e) => setRadius(Number(e.target.value))} />
              </label>
              <label className="sl">
                <span>Type {shot.fontSize}</span>
                <input type="range" min={12} max={22} value={shot.fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
              </label>
              <button type="button" className={"chip-btn" + (shot.lineNumbers ? " on" : "")} onClick={() => setLineNumbers(!shot.lineNumbers)}>
                Line numbers
              </button>
              <div className="scenes">
                {SCENES.map((s) => (
                  <button key={s.id} type="button" className={"scene " + s.id + (shot.scene === s.id ? " on" : "")} onClick={() => setScene(s.id)}>
                    <i />
                    <span>{s.name}</span>
                  </button>
                ))}
              </div>
              <div className="seg">
                <button type="button" className={shot.mode === "typewriter" ? "on" : ""} onClick={() => setMode("typewriter")}>
                  Typewriter
                </button>
                <button type="button" className={shot.mode === "lines" ? "on" : ""} onClick={() => setMode("lines")}>
                  Lines
                </button>
              </div>
              <div className="export-acts">
                <button type="button" className="btn solid" onClick={() => void exportPng()}>
                  PNG
                </button>
                <button type="button" className="btn ghost" onClick={() => void copyPng()}>
                  Copy
                </button>
                <button type="button" className="btn ghost" onClick={() => void exportVideo()}>
                  Video
                </button>
              </div>
            </>
          ) : null}
          {sheet === "steps" ? (
            <>
              <div className="strip phone-strip">
                {shot.steps.map((s, i) => (
                  <button key={s.id} type="button" className={"cell" + (i === stepIndex ? " on" : "")} onClick={() => void selectStep(i)}>
                    <em>0{i + 1}</em>
                    <span>{s.code.split("\n")[0].slice(0, 18) || "empty"}</span>
                  </button>
                ))}
              </div>
              <div className="export-acts">
                <button type="button" className="btn solid" onClick={addStep}>
                  Add step
                </button>
                <button type="button" className={"chip-btn" + (loop ? " on" : "")} onClick={() => setLoop(!loop)}>
                  Loop
                </button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}
