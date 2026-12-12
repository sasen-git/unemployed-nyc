import { useEffect, useRef, useState } from "react";
import { marked } from "marked";
import { sendChat } from "../api.js";

const GREETING = 'Hi! I know your answers and your plan. Ask me anything, like "How much will unemployment pay me?" or "Any free career events in Brooklyn this week?"';

export default function Chat({ answers, plan }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]); // {role, content, searches?, error?}
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    logRef.current?.scrollTo(0, 1e9);
    logRef.current?.querySelectorAll("a").forEach((a) => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
  }, [msgs, busy]);

  async function send(e) {
    e.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setText("");
    const history = msgs.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: "user", content: message }]);
    setBusy(true);
    try {
      const data = await sendChat({ answers, plan, history, message });
      setMsgs((m) => [...m, { role: "assistant", content: data.reply, searches: data.searches }]);
    } catch (err) {
      setMsgs((m) => [...m, { role: "assistant", content: `Sorry: ${err.message}`, error: true }]);
    } finally { setBusy(false); }
  }

  if (!open) return <button id="chatFab" onClick={() => setOpen(true)}>💬 Ask a follow-up</button>;

  return (
    <aside id="chat">
      <div className="chat-head"><strong>Ask Unemployed-NYC</strong><button onClick={() => setOpen(false)} aria-label="Close">×</button></div>
      <div id="chatLog" ref={logRef}>
        <div className="msg bot">{GREETING}</div>
        {msgs.map((m, i) => m.role === "user"
          ? <div key={i} className="msg user">{m.content}</div>
          : (
            <div key={i} className="msg bot">
              <div dangerouslySetInnerHTML={{ __html: marked.parse(m.content || "") }} />
              {m.searches?.length > 0 && <div className="searched">🔎 Searched: {m.searches.join(" · ")}</div>}
            </div>
          ))}
        {busy && <div className="msg bot"><em>Searching live sources…</em></div>}
      </div>
      <form id="chatForm" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question…" autoFocus />
        <button className="btn primary" disabled={busy}>Send</button>
      </form>
    </aside>
  );
}
