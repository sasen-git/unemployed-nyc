export default function Header({ onRestart }) {
  return (
    <header className="header">
      {/* TODO: confirm logo usage. The mock uses the City of New York "NYC" mark; this site calls itself independent,
          so a text placeholder is used until permission or a replacement asset is confirmed. */}
      <button className="logo" onClick={onRestart} aria-label="NYC Unemployed, start over">
        <span className="logo-mark" aria-hidden="true">NYC</span>
        <span className="logo-word" aria-hidden="true">Unemployed</span>
      </button>
      {/* TODO: swap text wordmarks for official Tavily and Claude brand assets. */}
      <div className="credits">
        <span>powered by</span><span className="tavily">tavily</span>
        <span>and</span><span className="claude"><span className="claude-dot" aria-hidden="true" />Claude</span>
      </div>
    </header>
  );
}
