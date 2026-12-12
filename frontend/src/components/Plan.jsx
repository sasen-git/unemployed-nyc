const PRI = { urgent: "Do now", this_week: "This week", soon: "Soon", optional: "Optional" };

export default function Plan({ data }) {
  const { plan, sources = [] } = data;
  return (
    <section className="plan" aria-labelledby="plan-title">
      <h3 id="plan-title">Your next steps</h3>
      <p className="plan-summary">{plan.summary}</p>
      {plan.estimated_benefits && <div className="benefits">{plan.estimated_benefits}</div>}
      {(plan.actions || []).map((a, i) => (
        <article className="step" key={i}>
          <div className="step-head">
            <span className="step-num">{i + 1}</span>
            <h4>{a.title}</h4>
            <span className={`tag ${a.priority}`}>{PRI[a.priority] || a.priority}</span>
          </div>
          <p>{a.why}</p>
          {a.deadline && <p className="deadline">{a.deadline}</p>}
          <ol>{(a.steps || []).map((x, j) => <li key={j}>{x}</li>)}</ol>
          <div className="links">
            {(a.links || []).filter((l) => /^https?:\/\//.test(l.url)).map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>
            ))}
          </div>
        </article>
      ))}
      {plan.watch_outs?.length > 0 && (
        <div className="watch"><strong>Watch out for</strong><ul>{plan.watch_outs.map((w, i) => <li key={i}>{w}</li>)}</ul></div>
      )}
      <details className="sources">
        <summary>Sources searched live with Tavily</summary>
        {sources.flatMap((s) => s.results).map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">{r.title || r.url}</a>
        ))}
      </details>
      <p className="sources">Not legal advice. Always confirm details on the official site.</p>
    </section>
  );
}
