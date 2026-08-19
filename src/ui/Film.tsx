import { useKit, timeline } from "../store";

export function Film() {
  const shot = useKit((s) => s.shot);
  const stepIndex = useKit((s) => s.stepIndex);
  const clock = useKit((s) => s.clock);
  const playing = useKit((s) => s.playing);
  const loop = useKit((s) => s.loop);
  const selectStep = useKit((s) => s.selectStep);
  const addStep = useKit((s) => s.addStep);
  const deleteStep = useKit((s) => s.deleteStep);
  const togglePlay = useKit((s) => s.togglePlay);
  const setLoop = useKit((s) => s.setLoop);
  const scrub = useKit((s) => s.scrub);
  const { total, marks } = timeline(shot.steps, shot.mode);
  const pct = total > 0 ? Math.min(1, clock / total) : 0;

  return (
    <div className="film desk-only">
      <button type="button" className="btn solid play" onClick={togglePlay}>
        {playing ? "Pause" : "Play"}
      </button>
      <button type="button" className={"chip-btn" + (loop ? " on" : "")} onClick={() => setLoop(!loop)}>
        Loop
      </button>
      <div className="strip" role="list">
        {shot.steps.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="listitem"
            className={"cell" + (i === stepIndex ? " on" : "")}
            onClick={() => void selectStep(i)}
          >
            <em>0{i + 1}</em>
            <span>{s.code.split("\n")[0].slice(0, 22) || "empty"}</span>
            {shot.steps.length > 1 ? (
              <b
                onClick={(e) => {
                  e.stopPropagation();
                  deleteStep(s.id);
                }}
              >
                ×
              </b>
            ) : null}
          </button>
        ))}
        <button type="button" className="cell add" onClick={addStep}>
          + Step
        </button>
      </div>
      <label className="scrub">
        <span className="sr">Scrub</span>
        <input
          type="range"
          min={0}
          max={Math.max(0.01, total)}
          step={0.01}
          value={clock}
          onChange={(e) => scrub(Number(e.target.value))}
          style={{ ["--pct" as string]: pct }}
        />
      </label>
      <span className="clock">
        {clock.toFixed(1)}s
        {marks[stepIndex] ? ` · step ${stepIndex + 1}` : ""}
      </span>
    </div>
  );
}
