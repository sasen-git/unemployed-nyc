import "../howitworks.css";
import Toolkit from "./Toolkit.jsx";

const COLUMNS = [
  {
    name: "Money & benefits",
    cards: [
      ["Unemployment Insurance", "weekly benefit rate for my last salary", "dol.ny.gov"],
      ["Filing & certification", "when to certify this week + claim status", "dol.ny.gov"],
      ["Food", "SNAP-accepting grocers & food pantries near me", "access.nyc.gov · foodhelp.nyc"],
      ["Taxes", "tax withholding on NY unemployment", "irs.gov · tax.ny.gov"],
    ],
  },
  {
    name: "Health & housing",
    cards: [
      ["Health coverage", "Essential Plan vs. COBRA cost for my household", "nystateofhealth.ny.gov"],
      ["Doctors", "in-network & sliding-scale clinics in my borough", "nyc.gov · NYC Health + Hospitals"],
      ["Rent", "One Shot Deal & emergency rent aid I qualify for", "nyc.gov/hra"],
      ["Utilities", "help paying Con Ed, heat & phone bills", "HEAP · Lifeline"],
    ],
  },
  {
    name: "Work & rights",
    cards: [
      ["Jobs", "companies hiring in my field near me", "Workforce1 · job boards"],
      ["Training", "free, funded training programs nearby", "Workforce1 Career Centers"],
      ["Legal help", "free employment lawyers & severance rights", "legalaidnyc.org"],
      ["Appeals", "how to appeal a denied NY UI claim", "uiab.ny.gov"],
    ],
  },
];

const TOPICS = [
  ["BENEFITS", "Unemployment Insurance", "Whether you likely qualify, how to file, and what to expect for your weekly benefit amount.", "NYS Department of Labor"],
  ["DEADLINES", "Filing and certification", "Your first-week filing window and weekly certification, so a missed day never costs you a payment.", "dol.ny.gov"],
  ["HEALTH", "Health coverage", "Compare COBRA against Essential Plan and Medicaid options after losing employer insurance.", "NY State of Health"],
  ["FOOD & CASH", "SNAP and cash assistance", "Check eligibility and apply for food and cash support while you look for work.", "ACCESS HRA"],
  ["HOUSING", "Rent and housing help", "Emergency rent help, One Shot Deals, and tenant protections if money gets tight.", "NYC HRA · Housing Connect"],
  ["WORK", "Job search and training", "Free career coaching, job listings, and funded training programs near you.", "Workforce1 Career Centers"],
  ["RIGHTS", "Severance and legal help", "Know your rights if you were fired, denied benefits, or owed final pay, and where to get free legal help.", "Legal Aid · NYS DOL"],
  ["APPEALS", "If your claim is denied", "How to request a hearing, what to bring, and the deadline to appeal.", "Unemployment Insurance Appeal Board"],
  ["TAXES", "Taxes on benefits", "Unemployment is taxable: how withholding works and what to expect at tax time.", "IRS · NYS Tax"],
];

const Dot = () => <span className="hiw-dot" aria-hidden="true" />;

function Node({ label, text }) {
  return (
    <div className="hiw-node">
      <span className="hiw-label">{label}</span>
      <span className="hiw-node-text">{text}</span>
    </div>
  );
}

const TIPS = [
  ["File in your first week.", "Benefits start from when you file, not when you lost your job."],
  ["Certify during the waiting week.", "Your first week isn't paid, but skipping it can stall the claim."],
  ["Report pay when you earn it.", "Report gross earnings for the week you worked, not the week you were paid."],
  ["Hours matter more than dollars.", "Ten hours or less of part-time work in a week keeps your full benefit."],
  ["Don't turn down suitable work lightly.", "Refusing a suitable job offer can cost you that week, or the whole claim."],
  ["Withhold taxes up front.", "Benefits are taxable. Choosing 10% federal withholding avoids a surprise in April."],
  ["Lost health insurance? You have 60 days.", "Losing job-based coverage opens a special enrollment window on NY State of Health."],
  ["Keep certifying while you appeal.", "If you're denied and appeal, keep certifying every week so you're paid if you win."],
];

export default function HowItWorks({ onStart, answers = {} }) {
  return (
    <div className="hiw">
      <section className="hiw-intro hiw-intro-compact">
        <h1 className="hiw-h1" tabIndex={-1} data-autofocus>
          a few answers in. <span className="hiw-grey">a real plan out.</span>
        </h1>
        <p className="hiw-lead">
          Tavily searches New York sources live; Claude turns the results into steps for your situation.
        </p>
      </section>

      <section className="hiw-flow">
        <div className="hiw-first">
          <Node label="YOU" text="Answer 5 quick questions" />
          <a className="hiw-tk-chip" href="#toolkit"
            onClick={(e) => { e.preventDefault(); document.getElementById("toolkit")?.scrollIntoView({ behavior: "smooth" }); }}>
            <span className="hiw-tk-tag">Toolkit</span> 8 tools · 8 tips <span aria-hidden="true">⌄</span>
          </a>
        </div>
        <div className="hiw-line" />
        <Node label="CLAUDE" text="Builds your profile" />
        <div className="hiw-line" />
        <div className="hiw-panel">
          <div className="hiw-node hiw-node-top">
            <img src="/brand/tavily.svg" alt="Tavily" height="22" className="hiw-logo" />
            <span className="hiw-node-text">Runs live, local searches for each thread</span>
          </div>
          <div className="hiw-cols">
            {COLUMNS.map((col) => (
              <div className="hiw-col" key={col.name}>
                <div className="hiw-pill">{col.name}</div>
                {col.cards.map(([title, q, src]) => (
                  <div className="hiw-card" key={title}>
                    <div className="hiw-card-title">{title}</div>
                    <div className="hiw-query">
                      <Dot />
                      <span>“{q}”</span>
                    </div>
                    <div className="hiw-src">{src}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="hiw-line" />
        <Node label="CLAUDE" text="Cross-checks, ranks, rewrites in plain language" />
        <div className="hiw-line" />
        <div className="hiw-node hiw-final">
          <span className="hiw-label">YOU</span>
          <span className="hiw-node-text">Get your next steps</span>
          <div className="hiw-chips">
            <span>Today</span>
            <span>This week</span>
            <span>This month</span>
          </div>
        </div>
      </section>

      <Toolkit answers={answers} />

      <section className="hiw-tips">
        <div className="hiw-head">
          <h2 className="hiw-h2">Tips most people learn too late</h2>
          <span className="hiw-head-note">Checked against official sources</span>
        </div>
        <ol className="hiw-tip-list">
          {TIPS.map(([t, d], i) => (
            <li key={t}>
              <span className="hiw-tip-n">{String(i + 1).padStart(2, "0")}</span>
              <div><div className="hiw-tip-t">{t}</div><div className="hiw-tip-d">{d}</div></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="hiw-topics">
        <div className="hiw-head">
          <h2 className="hiw-h2">What it can help with</h2>
          <span className="hiw-head-note">
            <Dot />
            Each topic is searched live with Tavily
          </span>
        </div>
        <div className="hiw-grid">
          {TOPICS.map(([eyebrow, title, desc, src]) => (
            <article className="hiw-topic" key={title}>
              <div className="hiw-topic-eyebrow">{eyebrow}</div>
              <h3 className="hiw-topic-title">{title}</h3>
              <p className="hiw-topic-desc">{desc}</p>
              <div className="hiw-topic-src">
                <Dot />
                <span>{src}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="hiw-cta-wrap">
        <div className="hiw-cta">
          <span className="hiw-cta-text">Ready to see your next steps?</span>
          <button type="button" className="hiw-btn" onClick={onStart}>
            Start
          </button>
        </div>
        <p className="hiw-disclaimer">
          This guide isn't affiliated with New York City or New York State and isn't legal advice.
          Always confirm details on the official source it links to.
        </p>
      </section>
    </div>
  );
}
