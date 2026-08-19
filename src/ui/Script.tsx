import { useKit } from "../store";
import { LANGS } from "../engine/langs";
import { Scramble } from "../kinetic/Scramble";

export function Script() {
  const shot = useKit((s) => s.shot);
  const stepIndex = useKit((s) => s.stepIndex);
  const setCode = useKit((s) => s.setCode);
  const setFilename = useKit((s) => s.setFilename);
  const setLang = useKit((s) => s.setLang);
  const setFocusLine = useKit((s) => s.setFocusLine);
  const clearFocus = useKit((s) => s.clearFocus);
  const step = shot.steps[stepIndex];
  const code = step?.code || "";
  const focus = step?.focus || [];
  const lineCount = code.split("\n").length;

  return (
    <aside className="script desk-only">
      <p className="kicker">Script</p>
      <label className="file-field">
        Filename
        <input
          value={shot.filename}
          onChange={(e) => setFilename(e.target.value)}
          spellCheck={false}
        />
      </label>
      <p className="file-shown">
        <Scramble text={shot.filename} />
      </p>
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
      <textarea
        className="manuscript"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        aria-label="Code"
      />
      <p className="kicker">Line focus</p>
      <p className="lede tight">Tap a line to dim the rest. The shot keeps the rest quiet.</p>
      <div className="focus-rows">
        {Array.from({ length: Math.min(lineCount, 40) }, (_, i) => (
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
    </aside>
  );
}
