export default function Header({ onRestart, onHow, how = false }) {
  return (
    <header className="header">
      <button className="logo" onClick={onRestart} aria-label="NYC Unemployed, start over">
        <img className="logo-nyc" src="/brand/nyc-logo-white.png" alt="NYC" />
        <span className="logo-word">Unemployed</span>
      </button>
      <nav className="seg" aria-label="Sections">
        <button className={how ? "" : "on"} aria-current={how ? undefined : "page"} onClick={onRestart}>Get started</button>
        <button className={how ? "on" : ""} aria-current={how ? "page" : undefined} onClick={onHow}>How it works</button>
      </nav>
      <img className="powered-img" src="/brand/powered-by.png" alt="Powered by Tavily and Claude" />
    </header>
  );
}
