import { useEffect, useState } from "react";

const STEPS = [
  "Searching NY Department of Labor for unemployment rules",
  "Checking SNAP & HRA ACCESS NYC requirements",
  "Looking up health coverage options",
  "Finding Workforce1 centers & free events near you",
  "Asking Claude to prioritize your checklist",
];

export default function Loading({ error, onRetry, onBack }) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSecs((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const n = Math.min(Math.floor(secs / 6), STEPS.length - 1);
  return (
    <section className="card center">
      {!error && <div className="spinner" />}
      <h2>{error ? "Couldn't build your plan" : "Building your plan…"}</h2>
      {!error && (
        <ul className="loadsteps">
          {STEPS.map((s, i) => <li key={s} className={i < n ? "done" : ""}>{s}</li>)}
        </ul>
      )}
      {!error && (
        <p className="fine">
          {secs}s · This usually takes 30–60 seconds{secs > 45 ? " (the server may be waking up, hang tight)" : ""}.
        </p>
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
