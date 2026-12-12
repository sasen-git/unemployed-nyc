import { useState, useEffect } from "react";
import "../toolkit.css";

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25c1.1.37 2.3.57 3.6.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" />
  </svg>
);

function usePersist(key, init) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } }, [key, v]);
  return [v, setV];
}

const Card = ({ eye, title, desc, children }) => (
  <article className="tk-card">
    <div className="tk-eye">{eye}</div>
    <h3>{title}</h3>
    <p className="tk-desc">{desc}</p>
    <div className="tk-w">{children}</div>
  </article>
);

function Dialer() {
  const rows = [
    ["File or fix a claim", "(888) 209-8124", "+18882098124", "Telephone Claims Center"],
    ["Certify by phone", "(888) 581-5812", "+18885815812", "TEL-SERVICE, automated"],
  ];
  return (
    <Card eye="Dialer" title="Call the Department of Labor" desc="Tap to call. Have your claim details ready when someone picks up.">
      {rows.map(([l, n, t, note]) => (
        <div className="tk-call" key={t}>
          <div><small>{l}</small><b>{n}</b><small>{note}</small></div>
          <a className="tk-btn-round" href={`tel:${t}`} aria-label={`Call ${n}`}><PhoneIcon /></a>
        </div>
      ))}
      <p className="tk-note">Calls go straight from your phone. We never ask for your SSN or PIN.</p>
    </Card>
  );
}

function FormBuilder({ answers }) {
  const rows = [
    ["Last employer", "from your answers", false, false],
    ["Last day worked", "from your answers", !!answers.when, false],
    ["Reason for separation", "from your answers", !!answers.how, false],
    ["Direct deposit", "you add", false, false],
    ["Employer FEIN", "on your W-2", false, true],
    ["Employers, last 18 months", "needed", false, true],
  ];
  const [c, setC] = useState(rows.map((r) => r[2]));
  const n = c.filter(Boolean).length;
  return (
    <Card eye="Form builder" title="Your claim, pre-filled" desc="Your answers turn into ready-to-paste fields for the state application, with the gaps called out before you start.">
      <div className="tk-top"><b>Unemployment claim</b><span>{n} of 6 ready</span></div>
      <div className="tk-bar"><i style={{ width: `${(n / 6) * 100}%` }} /></div>
      {rows.map((r, i) => (
        <label className="tk-row" key={r[0]}>
          <input type="checkbox" checked={c[i]} onChange={() => setC(c.map((x, j) => (j === i ? !x : x)))} />
          <span>{r[0]}</span>
          <em className={r[3] ? "warn" : ""}>{r[1]}</em>
        </label>
      ))}
    </Card>
  );
}

function Estimator() {
  const [w, setW] = useState(18000);
  const wk = w > 0 ? Math.min(869, Math.max(140, Math.round(w / 26))) : 0;
  return (
    <Card eye="Estimator" title="What you might get" desc="Roughly your best quarter's wages ÷ 26, between $140 and $869 a week, for up to 26 weeks.">
      <label className="tk-lbl" htmlFor="tk-w">Wages in your best quarter</label>
      <div className="tk-money"><span>$</span><input id="tk-w" type="number" min="0" value={w} onChange={(e) => setW(Number(e.target.value))} /></div>
      <div className="tk-big">${wk.toLocaleString("en-US")}<small> / week</small></div>
      <div className="tk-note" style={{ marginTop: 0 }}>Up to ${(wk * 26).toLocaleString("en-US")} over 26 weeks</div>
      <p className="tk-note">Estimate only. NYS DOL decides your actual rate.</p>
    </Card>
  );
}

function PartTime() {
  const [h, setH] = useState(12);
  const p = h <= 10 ? 100 : h <= 16 ? 75 : h <= 21 ? 50 : h <= 30 ? 25 : 0;
  return (
    <Card eye="Part-time check" title="Can I pick up a shift?" desc="New York cuts benefits by hours worked, not dollars. Slide to see what a week of part-time work does to your check.">
      <div className="tk-top"><span>Hours worked this week</span><b className="tk-mono">{h} hrs</b></div>
      <input className="tk-range" type="range" min="0" max="40" step="1" value={h} onChange={(e) => setH(Number(e.target.value))} aria-label="Hours worked this week" />
      <div className="tk-big">{p}%<small> of your weekly benefit</small></div>
      <div className="tk-bar"><i style={{ width: `${p}%` }} /></div>
      <p className="tk-note">Over 30 hours, or gross pay above $869, pays $0 that week.</p>
    </Card>
  );
}

function Reminders() {
  const today = new Date();
  const sun = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
  const days = [...Array(7)].map((_, i) => new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + i));
  const download = () => {
    const next = new Date(today.getFullYear(), today.getMonth(), today.getDate() + (7 - today.getDay()), 9, 0, 0);
    const p = (x) => String(x).padStart(2, "0");
    const f = (d) => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
    const end = new Date(next.getTime() + 30 * 60000);
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//UNYC//Toolkit//EN", "BEGIN:VEVENT",
      `UID:unyc-cert-${Date.now()}@unyc`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(next)}`, `DTEND:${f(end)}`,
      "RRULE:FREQ=WEEKLY;BYDAY=SU", "SUMMARY:Certify for unemployment benefits",
      "DESCRIPTION:Certify for last week at https://labor.ny.gov", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url; a.download = "certify-weekly.ics"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <Card eye="Reminders" title="Never miss a certification" desc="Each claim week runs Monday–Sunday. Certify starting Sunday, even during your unpaid waiting week.">
      <div className="tk-days">
        {days.map((d, i) => (
          <div key={i} className={`tk-day${i === 0 ? " on" : ""}`}>{"SMTWTFS"[i]}<b>{d.getDate()}</b></div>
        ))}
      </div>
      <div className="tk-split"><span>Certify for last week</span><button className="tk-pill" onClick={download}>Add to calendar</button></div>
      <p className="tk-note">Payment usually lands within 3 business days.</p>
    </Card>
  );
}

function WorkLog() {
  const [items, setItems] = usePersist("unyc_worklog", []);
  const [t, setT] = useState("");
  const day = new Date().toLocaleDateString("en-US", { weekday: "short" });
  const add = (e) => {
    e.preventDefault();
    if (!t.trim()) return;
    setItems([...items, { id: Date.now(), text: t.trim(), day, done: false }]);
    setT("");
  };
  const n = items.filter((i) => i.done).length;
  return (
    <Card eye="Work search log" title="3 activities, every week" desc="You need at least three work search activities each week, on different days. Log them here as you go.">
      <div className="tk-top"><b>This week</b><span>{n} of 3</span></div>
      {items.length === 0 && <div className="tk-empty">No activities yet</div>}
      {items.map((it) => (
        <label className="tk-row" key={it.id}>
          <input type="checkbox" checked={it.done} onChange={() => setItems(items.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))} />
          <span>{it.text}</span><em>{it.day}</em>
        </label>
      ))}
      <form className="tk-add" onSubmit={add}>
        <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Applied, networked, interviewed..." aria-label="New activity" />
        <button className="tk-pill" type="submit">Add</button>
      </form>
      <p className="tk-note">Keep records. The DOL can ask for them, and JobZone can store them for you.</p>
    </Card>
  );
}

function Appeals({ answers }) {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const [txt, setTxt] = useState(
    `To the NYS Department of Labor:\n\nI request a hearing before an Administrative Law Judge regarding the determination on my unemployment insurance claim.\n\nReason my job ended: ${answers.how || "[reason]"}\nLast day of work: ${answers.when || "[date]"}\n\nName: [your name]\nClaim / SSN last 4: [xxxx]\nDate: ${today}\n`
  );
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(txt); setOk(true); setTimeout(() => setOk(false), 1800); } catch { /* ignore */ }
  };
  return (
    <Card eye="Appeals" title="Denied? Draft a hearing request" desc="A short, factual request built from your answers. Check the current hearing rules before you send it.">
      <textarea className="tk-ta" value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Hearing request draft" />
      <div className="tk-split" style={{ marginTop: 10 }}>
        <span className="tk-amber">30 days from your notice</span>
        <button className="tk-pill" onClick={copy}>{ok ? "Copied" : "Copy draft"}</button>
      </div>
    </Card>
  );
}

const LIST = [
  ["NY.gov ID login", ""],
  ["Social Security number", ""],
  ["Driver's license or state ID", ""],
  ["Every employer, last 18 months (names + addresses)", ""],
  ["Bank routing + account (for direct deposit)", ""],
  ["SF-8 / SF-50 or DD-214", "federal or military only"],
];

function Checklist() {
  const [c, setC] = usePersist("unyc_checklist", []);
  const tog = (i) => setC(c.includes(i) ? c.filter((x) => x !== i) : [...c, i]);
  return (
    <Card eye="Checklist" title="What to have on hand" desc="Gather these before you file so you can finish the application in one sitting.">
      {LIST.map(([l, note], i) => (
        <label className="tk-row" key={l}>
          <input type="checkbox" checked={c.includes(i)} onChange={() => tog(i)} />
          <span>{l}</span>{note && <em className="warn">{note}</em>}
        </label>
      ))}
    </Card>
  );
}

export default function Toolkit({ answers = {} }) {
  return (
    <section id="toolkit" className="tk">
      <div className="tk-head">
        <h2>The toolkit</h2>
        <p>Small tools for the parts of unemployment that trip people up</p>
      </div>
      <div className="tk-grid">
        <Dialer />
        <FormBuilder answers={answers} />
        <Estimator />
        <PartTime />
        <Reminders />
        <WorkLog />
        <Appeals answers={answers} />
        <Checklist />
      </div>
    </section>
  );
}
