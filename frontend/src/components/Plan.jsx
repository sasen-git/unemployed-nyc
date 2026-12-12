import "../plan.css";

const PRI = { urgent: "Do now", this_week: "This week", soon: "Soon", optional: "Optional" };
const ok = (l) => l && /^https?:\/\//.test(l.url || "");

export default function Plan({ data }) {
  const { plan, sources = [] } = data;
  const results = sources.flatMap((s) => s.results || []).filter((r) => /^https?:\/\//.test(r.url || ""));
  const watch = (plan.watch_outs || []).slice(0, 2);
  return (
    <section className="plan" aria-labelledby="plan-title">
      <h3 id="plan-title">Your next steps</h3>
      <p className="plan-summary">{plan.summary}</p>
      {plan.estimated_benefits && <span className="benefits">{plan.estimated_benefits}</span>}
      <ol className="plan-list">
        {(plan.actions || []).map((a, i) => {
          const links = (a.links || []).filter(ok);
          const first = links[0];
          const hasDetail = (a.steps || []).length > 0 || links.length > 0;
          const head = (
            <>
              <div className="plan-row">
                <span className="plan-num">{i + 1}</span>
                <span className="plan-title">{a.title}</span>
                <span className={`plan-chip ${a.priority}`}>{PRI[a.priority] || a.priority}</span>
                {first && (
                  <a className="plan-open" href={first.url} target="_blank" rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}>Open ↗</a>
                )}
                {hasDetail && <span className="plan-chev" aria-hidden="true" />}
              </div>
              <div className="plan-why">{a.why}{a.deadline ? ` · ${a.deadline}` : ""}</div>
            </>
          );
          return (
            <li key={i}>
              <details className="plan-item">
                <summary>{head}</summary>
                <div className="plan-detail">
                  {(a.steps || []).length > 0 && <ol>{a.steps.map((x, j) => <li key={j}>{x}</li>)}</ol>}
                  <div className="plan-links">
                    {links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label || l.url} ↗</a>)}
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
      {watch.length > 0 && <p className="plan-watch"><strong>Heads up:</strong> {watch.join(" · ")}</p>}
      <details className="plan-src">
        <summary>Sources searched live with Tavily ({results.length})</summary>
        {results.map((r) => <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">{r.title || r.url}</a>)}
      </details>
      <p className="plan-disc">Not legal advice. Always confirm details on the official site.</p>
    </section>
  );
}
