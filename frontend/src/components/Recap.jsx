import { useEffect, useMemo, useState } from "react";
import { QUESTIONS } from "../content/questions.js";
import { buildPlan } from "../api.js";
import Plan from "./Plan.jsx";
import Chat from "./Chat.jsx";

// Called when the recap opens: Tavily live search + Claude action plan via the backend.
export function onComplete(answers, question) {
  return buildPlan(answers, question);
}

export default function Recap({ answers: rawAnswers, question, questions, onRestart }) {
  const qs = questions && questions.length ? questions : QUESTIONS;
  const answers = useMemo(() => {
    const out = {};
    for (const [k, v] of Object.entries(rawAnswers || {})) {
      if (k.startsWith("x_")) out[qs.find((q) => q.id === k)?.short || k] = v;
      else out[k] = v;
    }
    return out;
  }, [rawAnswers, qs]);
  const [state, setState] = useState({ status: "loading", data: null, error: "" });
  const [secs, setSecs] = useState(0);

  function run() {
    setState({ status: "loading", data: null, error: "" });
    setSecs(0);
    onComplete(answers, question)
      .then((data) => setState({ status: "done", data, error: "" }))
      .catch((e) => setState({ status: "error", data: null, error: e.message }));
  }
  useEffect(run, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (state.status !== "loading") return;
    const t = setInterval(() => setSecs((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [state.status]);

  const typedOnly = !Object.keys(answers).length && question;

  return (
    <div className="col">
      <div className="status" role="status" style={{ position: "relative" }}>
        <span className={`dot ${state.status !== "loading" ? "done" : ""}`} aria-hidden="true" />
        {state.status === "loading" && <span>Searching NYC and New York State resources… {secs > 3 && <span>({secs}s)</span>}</span>}
        {state.status === "done" && <span>Found {state.data.meta?.searches} live sources with Tavily · plan written by Claude</span>}
        {state.status === "error" && <span>Search didn't finish</span>}
      </div>
      <h2 className="recap-title" tabIndex={-1} data-autofocus>Thanks. Here's what we heard.</h2>
      <dl className="recap">
        {typedOnly ? (
          <div className="recap-row"><dt>Your question</dt><dd>{question}</dd></div>
        ) : (
          qs.filter((q) => rawAnswers?.[q.id]).map((q) => (
            <div className="recap-row" key={q.id}><dt>{q.short}</dt><dd>{rawAnswers[q.id]}</dd></div>
          ))
        )}
      </dl>
      <div className="actions-row">
        <button className="btn-outline" onClick={onRestart}>Start over</button>
        {state.status === "error" && <button className="btn-outline" onClick={run}>Try again</button>}
      </div>
      {state.status === "loading" && secs > 20 && (
        <p className="help" style={{ marginTop: 24 }}>This usually takes 30–60 seconds.</p>
      )}
      {state.status === "error" && <p className="error">{state.error}</p>}
      {state.status === "done" && (
        <>
          <Plan data={state.data} />
          <Chat answers={answers} question={question} plan={state.data.plan} />
        </>
      )}
    </div>
  );
}
