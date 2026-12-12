export default function Intro({ onStart, error }) {
  return (
    <section className="card center">
      <h1>Lost your job in New York City?</h1>
      <p className="lead">
        Answer a few quick questions. We'll search live NYC and New York State sources and build a personalized,
        step-by-step checklist: unemployment, SNAP, health coverage, rent help, job programs and free events.
      </p>
      <button className="btn primary big" onClick={onStart}>Get my action plan →</button>
      <p className="fine">About 2 minutes · Your answers stay in your browser and are only used to build your plan.</p>
      {error && <div className="error">Can't reach the server: {error}</div>}
    </section>
  );
}
