import { useKit } from "../store";
import { SCENES } from "../types";

export function Kit() {
  const shot = useKit((s) => s.shot);
  const setChrome = useKit((s) => s.setChrome);
  const setPadding = useKit((s) => s.setPadding);
  const setRadius = useKit((s) => s.setRadius);
  const setFontSize = useKit((s) => s.setFontSize);
  const setLineNumbers = useKit((s) => s.setLineNumbers);
  const setScene = useKit((s) => s.setScene);
  const setMode = useKit((s) => s.setMode);
  const exportPng = useKit((s) => s.exportPng);
  const copyPng = useKit((s) => s.copyPng);
  const exportVideo = useKit((s) => s.exportVideo);

  return (
    <aside className="kit desk-only">
      <p className="kicker">Window</p>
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
        Line numbers {shot.lineNumbers ? "on" : "off"}
      </button>

      <p className="kicker">Scene</p>
      <div className="scenes">
        {SCENES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={"scene " + s.id + (shot.scene === s.id ? " on" : "")}
            onClick={() => setScene(s.id)}
            title={s.name}
          >
            <i />
            <span>{s.name}</span>
          </button>
        ))}
      </div>

      <p className="kicker">Play</p>
      <div className="seg">
        <button type="button" className={shot.mode === "typewriter" ? "on" : ""} onClick={() => setMode("typewriter")}>
          Typewriter
        </button>
        <button type="button" className={shot.mode === "lines" ? "on" : ""} onClick={() => setMode("lines")}>
          Line reveal
        </button>
      </div>

      <p className="kicker">Export</p>
      <div className="export-acts">
        <button type="button" className="btn solid weight" onClick={() => void exportPng()}>
          PNG @2x
        </button>
        <button type="button" className="btn ghost" onClick={() => void copyPng()}>
          Copy PNG
        </button>
        <button type="button" className="btn ghost" onClick={() => void exportVideo()}>
          Video
        </button>
      </div>
      <p className="hint-mini">⌘E prints the frame. Space plays the steps. ⌘Enter adds a step.</p>
    </aside>
  );
}
