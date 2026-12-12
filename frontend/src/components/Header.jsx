export default function Header({ onRestart, onHow, how = false }) {
  return (
    <header className="header">
      {/* TODO: confirm logo usage. The mock uses the City of New York "NYC" mark; this site calls itself independent,
          so a text placeholder is used until permission or a replacement asset is confirmed. */}
      <button className="logo" onClick={onRestart} aria-label="NYC Unemployed, start over">
        <span className="logo-mark" aria-hidden="true">NYC</span>
        <span className="logo-word" aria-hidden="true">Unemployed</span>
      </button>
      <nav className="seg" aria-label="Sections">
        <button className={how ? "" : "on"} aria-current={how ? undefined : "page"} onClick={onRestart}>Get started</button>
        <button className={how ? "on" : ""} aria-current={how ? "page" : undefined} onClick={onHow}>How it works</button>
      </nav>
      {/* Official brand assets: tavily-ai GitHub (wordmark recoloured for dark bg) and Anthropic's Claude logo (Ivory). */}
      <div className="credits">
        <span className="powered">powered by</span>
        <div className="logo-stack">
          <img className="brand tavily-logo" src="/brand/tavily.svg" alt="Tavily" />
          <img className="brand claude-logo" src="/brand/claude.svg" alt="Claude" />
        </div>
      </div>
    </header>
  );
}
