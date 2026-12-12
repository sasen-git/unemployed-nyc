import { useEffect, useState } from "react";

const STEPS = [
  "Searching NY Department of Labor for unemployment rules",
  "Checking SNAP & HRA ACCESS NYC requirements",
  "Looking up health coverage options",
  "Finding Workforce1 centers & free events near you",
  "Asking Claude to prioritize your checklist",
];

export default function Loading({ error, onRetry, onBack }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((x) => Math.min(x + 1, STEPS.length - 1)), 2500);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="card center">
      {!error && <div className="spinner" />}
      <h2>{error ? "Couldn't build your plan" : "Building your plan…"}</h2>
      {!error && (
        <ul className="loadsteps">
          {STEPS.map((s, i) => <li key={s} className={i < n ? "done" : ""}>{s}</li>)}
        </ul>
      )}
      {error && (
        <div className="error">
          {error}
          <div className="nav">
            <button className="btn ghost" onClick={onBack}>← Edit answers</button>
            <button className="btn primary" onClick={onRetry}>Try again</button>
          </div>
        </div>
      )}
    </section>
  );
}
