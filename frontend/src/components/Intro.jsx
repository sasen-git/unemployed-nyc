import { useState } from "react";

export default function Intro({ onYes, onAsk }) {
  const [no, setNo] = useState(false);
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
            <button type="button" className="btn-primary" onClick={onYes}>Yes</button>
            <button type="button" className="btn-primary" onClick={() => setNo(true)}>No</button>
          </div>
        </div>
        {no && <p className="hero-msg" role="status">This guide is for New Yorkers who are out of work. Come back anytime.</p>}
      </div>
    </div>
  );
}
