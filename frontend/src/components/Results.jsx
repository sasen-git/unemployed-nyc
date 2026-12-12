import { useState } from "react";

const PRI = { urgent: "Do today", this_week: "This week", soon: "Soon", optional: "Optional" };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default function Results({ result, setResult, onRestart }) {
  const [filter, setFilter] = useState("all");
  const { plan, sources = [], meta = {}, done = [] } = result;
  const actions = plan.actions || [];
  const cats = ["all", ...new Set(actions.map((a) => a.category))];
  const toggle = (i) => setResult({ ...result, done: done.includes(i) ? done.filter((x) => x !== i) : [...done, i] });

  return (
    <section>
      <div className="card">
        <div className="res-head">
          <h1>Your action plan</h1>
          <div className="res-actions">
            <button className="btn ghost" onClick={() => window.print()}>Print</button>
            <button className="btn ghost" onClick={onRestart}>Start over</button>
          </div>
        </div>
        <p className="lead">{plan.summary}</p>
        {plan.estimated_benefits && (
          <div className="benefits"><strong>What you may qualify for:</strong> {plan.estimated_benefits}</div>
        )}
        <div className="filters">
          {cats.map((c) => (
            <button key={c} className={`chip ${c === filter ? "on" : ""}`} onClick={() => setFilter(c)}>
              {c === "all" ? "All" : cap(c)}
            </button>
          ))}
        </div>
      </div>

      {actions.map((a, i) => (filter !== "all" && a.category !== filter) ? null : (
        <div key={i} className={`card action ${done.includes(i) ? "done" : ""}`}>
          <input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} aria-label="Mark done" />
          <div>
            <div className="badges">
              <span className={`badge ${a.priority}`}>{PRI[a.priority] || a.priority}</span>
              <span className="badge cat">{a.category}</span>
            </div>
            <h3>{i + 1}. {a.title}</h3>
            <p className="why">{a.why}</p>
            {a.deadline && <div className="deadline">⏰ {a.deadline}</div>}
            <ol>{(a.steps || []).map((s, j) => <li key={j}>{s}</li>)}</ol>
            <div className="links">
              {(a.links || []).filter((l) => /^https?:\/\//.test(l.url)).map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>
              ))}
            </div>
          </div>
        </div>
      ))}

      {plan.watch_outs?.length > 0 && (
        <div className="card">
          <h3>⚠️ Watch out for</h3>
          <ul>{plan.watch_outs.map((w, i) => <li key={i}>{w}</li>)}</ul>
        </div>
      )}

      <details className="card sources">
        <summary>Live sources searched with Tavily</summary>
        {sources.map((s) => (
          <div key={s.topic}>
            <h4>{s.topic}</h4>
            {s.results.map((r) => <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">{r.title || r.url}</a>)}
          </div>
        ))}
      </details>
      <p className="fine center">
        Built with {meta.searches ?? "?"} live Tavily searches + {meta.model || "Claude"} in {meta.seconds ?? "?"}s.
        Not legal advice; always confirm on the official site.
      </p>
    </section>
  );
}
