import { useEffect, useRef, useState } from "react";
import { marked } from "marked";
import { sendChat } from "../api.js";

export default function Chat({ answers, question, plan }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.querySelectorAll("a").forEach((a) => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
  }, [msgs]);

  async function send(e) {
    e.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setText("");
    const history = msgs.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: "user", content: message }]);
    setBusy(true);
    try {
      const ctx = question ? { ...answers, typed_question: question } : answers;
      const data = await sendChat({ answers: ctx, plan, history, message });
      setMsgs((m) => [...m, { role: "assistant", content: data.reply, searches: data.searches }]);
    } catch (err) {
      setMsgs((m) => [...m, { role: "assistant", content: `Sorry: ${err.message}`, error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <section className="chat" aria-labelledby="chat-title">
      <h3 id="chat-title">Ask a follow-up</h3>
      <p className="hint">Claude knows your answers and searches live with Tavily. Try “Any free job fairs near me this week?”</p>
      <div className="msgs" ref={ref} aria-live="polite">
        {msgs.map((m, i) => m.role === "user"
          ? <div key={i} className="msg user">{m.content}</div>
          : (
            <div key={i} className="msg bot">
              <div dangerouslySetInnerHTML={{ __html: marked.parse(m.content || "") }} />
              {m.searches?.length > 0 && <div className="searched">Searched: {m.searches.join(" · ")}</div>}
            </div>
          ))}
        {busy && <div className="msg bot">Searching live sources…</div>}
      </div>
      <form className="ask" style={{ margin: 0 }} onSubmit={send}>
        <label htmlFor="chat-in" className="sr-only">Your question</label>
        <input id="chat-in" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question…" />
        <button className="btn-primary" disabled={busy || !text.trim()}>Send</button>
      </form>
    </section>
  );
}
