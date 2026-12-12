import { useRef } from "react";

export default function Question({ q, n, total, value, onPick, onBack, note = "" }) {
  const refs = useRef([]);
  const titleId = `q-${q.id}`;
  const sel = q.options.findIndex((o) => o.label === value);

  function onKey(e, i) {
    const k = e.key;
    if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(k)) {
      e.preventDefault();
      const d = k === "ArrowDown" || k === "ArrowRight" ? 1 : -1;
      refs.current[(i + d + q.options.length) % q.options.length]?.focus();
    }
  }

  return (
    <div className="col q-timeline">
      <div className="q-top">
        <span className="q-label"><span className="q-marker" aria-hidden="true" />Question {n} of {total}</span>
        <button className="back" onClick={onBack}>← Back</button>
      </div>
      <h2 className="q-title" id={titleId} tabIndex={-1} data-autofocus>{q.title}</h2>
      <p className="help">{q.help}</p>
      <div className="options" role="radiogroup" aria-labelledby={titleId}>
        {q.options.map((o, i) => (
          <button key={o.label} ref={(el) => (refs.current[i] = el)} role="radio" aria-checked={value === o.label}
            tabIndex={sel === -1 ? (i === 0 ? 0 : -1) : sel === i ? 0 : -1}
            className="option" onClick={() => onPick(o.label)} onKeyDown={(e) => onKey(e, i)}>
            <span>
              <span className="opt-label">{o.label}</span>
              {o.sub && <span className="opt-sub">{o.sub}</span>}
            </span>
            <span className="radio" aria-hidden="true" />
          </button>
        ))}
      </div>
      {note && <p className="q-note" role="status"><span className="dot" aria-hidden="true" />{note}</p>}
    </div>
  );
}
