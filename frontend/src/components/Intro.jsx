import { useState } from "react";

export default function Intro({ onYes, onAsk }) {
  const [no, setNo] = useState(false);
  const [text, setText] = useState("");
  return (
    <div className="intro-wrap">
      <h1 className="hero-title" tabIndex={-1} data-autofocus>
        you're unemployed.<span className="sub">What's next?</span>
      </h1>
      <div className="hero">
        {/* TODO: replace illustration with the licensed Manhattan skyline photo from the mock. */}
        <img className="hero-img" src="/skyline.svg" alt="Manhattan skyline with the Empire State Building at sunset" />
        <div className="pill">
          <span className="pill-q">Are you unemployed and living in NY?</span>
          <div className="pill-btns">
            <button className="btn-primary" onClick={onYes}>Yes</button>
            <button className="btn-primary" onClick={() => setNo(true)}>No</button>
          </div>
        </div>
        <div className="or">or ask in your own words</div>
        <form className="ask" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onAsk(text.trim()); }}>
          <label htmlFor="ask" className="sr-only">Type your question</label>
          <input id="ask" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="e.g. I was laid off yesterday in Queens. What should I do first?" />
          <button className="btn-primary" disabled={!text.trim()}>Ask</button>
        </form>
        {no && <p className="hero-msg" role="status">This guide is for New Yorkers who are out of work. Come back anytime.</p>}
      </div>
    </div>
  );
}
