import { useEffect, useState } from "react";

function isAnswered(q, v) {
  if (q.optional) return true;
  return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== "";
}

export default function Questionnaire({ questions, answers, setAnswers, onSubmit, error }) {
  const [step, setStep] = useState(0);
  const q = questions[step];

  useEffect(() => {
    if (q?.type === "number" && answers[q.id] == null) setAnswers((a) => ({ ...a, [q.id]: q.default ?? 1 }));
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!q) return (
    <section className="card center">
      <div className="spinner" />
      <p className="fine">Loading questions… {error ? "The server is waking up, retrying." : ""}</p>
    </section>
  );

  const value = answers[q.id];
  const last = step === questions.length - 1;
  const set = (v) => setAnswers((a) => ({ ...a, [q.id]: v }));
  const next = () => { if (!isAnswered(q, answers[q.id])) return; last ? onSubmit() : setStep(step + 1); };

  function pick(v) {
    if (q.type === "single") { set(v); setTimeout(() => (last ? null : setStep((s) => s + 1)), 180); return; }
    let arr = value || [];
    if (v === q.exclusive) arr = arr.includes(v) ? [] : [v];
    else { arr = arr.filter((x) => x !== q.exclusive); arr = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]; }
    set(arr);
  }

  return (
    <section className="card">
      <div className="progress"><div id="bar" style={{ width: `${(step / questions.length) * 100}%` }} /></div>
      <div className="step-count">Question {step + 1} of {questions.length}</div>
      <h2>{q.title}</h2>
      {q.help && <p className="help">{q.help}</p>}

      {(q.type === "single" || q.type === "multi") && (
        <div className="opts">
          {q.options.map((o) => {
            const sel = q.type === "multi" ? (value || []).includes(o.value) : value === o.value;
            return (
              <button key={o.value} type="button" className={`opt ${q.type === "multi" ? "multi" : ""} ${sel ? "sel" : ""}`}
                onClick={() => pick(o.value)}>
                <span className="dot" />{o.label}
              </button>
            );
          })}
        </div>
      )}
      {q.type === "textarea" && (
        <textarea rows={4} autoFocus value={value || ""} onChange={(e) => set(e.target.value)} />
      )}
      {["text", "date", "number"].includes(q.type) && (
        <input type={q.type} autoFocus value={value ?? ""} min={q.min} max={q.max}
          onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === "Enter" && next()} />
      )}

      <div className="nav">
        <button className="btn ghost" style={{ visibility: step ? "visible" : "hidden" }} onClick={() => setStep(step - 1)}>← Back</button>
        <button className="btn primary" disabled={!isAnswered(q, value)} onClick={next}>
          {last ? "Build my plan →" : "Continue →"}
        </button>
      </div>
    </section>
  );
}
