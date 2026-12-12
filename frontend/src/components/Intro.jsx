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
        {/* One field: answer Yes/No, or type your own question and press Enter / Ask. */}
        <form className="pill" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onAsk(text.trim()); }}>
          <label htmlFor="ask" className="sr-only">Are you unemployed and living in NY? Or type your question</label>
          <input id="ask" className="pill-input" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Are you unemployed and living in NY?" autoComplete="off" />
          <div className="pill-btns">
            {text.trim() ? (
              <button type="submit" className="btn-primary">Ask</button>
            ) : (
              <>
                <button type="button" className="btn-primary" onClick={onYes}>Yes</button>
                <button type="button" className="btn-primary" onClick={() => setNo(true)}>No</button>
              </>
            )}
          </div>
        </form>
        {no && <p className="hero-msg" role="status">This guide is for New Yorkers who are out of work. Come back anytime.</p>}
      </div>
    </div>
  );
}
