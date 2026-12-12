import { useEffect, useState } from "react";
import { buildPlan, getQuestions } from "./api.js";
import Intro from "./components/Intro.jsx";
import Questionnaire from "./components/Questionnaire.jsx";
import Loading from "./components/Loading.jsx";
import Results from "./components/Results.jsx";
import Chat from "./components/Chat.jsx";

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState(() => load("unyc_answers", {}));
  const [result, setResult] = useState(() => load("unyc_result", null));
  const [view, setView] = useState(() => (load("unyc_result", null) ? "results" : "intro"));
  const [error, setError] = useState("");

  useEffect(() => { getQuestions().then(setQuestions).catch((e) => setError(e.message)); }, []);
  useEffect(() => { localStorage.setItem("unyc_answers", JSON.stringify(answers)); }, [answers]);
  useEffect(() => { localStorage.setItem("unyc_result", JSON.stringify(result)); }, [result]);

  async function submit() {
    setView("loading"); setError("");
    try {
      const data = await buildPlan(answers);
      setResult({ ...data, done: [] });
      setView("results");
    } catch (e) { setError(e.message); }
  }

  function restart() {
    setAnswers({}); setResult(null); setError(""); setView("intro");
  }

  return (
    <>
      <header className="top">
        <div className="brand"><span className="logo">NYC</span> Unemployed-NYC</div>
        <div className="tag">Free, private guide to benefits &amp; next steps</div>
      </header>
      <main>
        {view === "intro" && <Intro onStart={() => setView("quiz")} error={error} />}
        {view === "quiz" && (
          <Questionnaire questions={questions} answers={answers} setAnswers={setAnswers} onSubmit={submit} />
        )}
        {view === "loading" && <Loading error={error} onRetry={submit} onBack={() => setView("quiz")} />}
        {view === "results" && result && <Results result={result} setResult={setResult} onRestart={restart} />}
      </main>
      {view === "results" && result && <Chat answers={answers} plan={result.plan} />}
    </>
  );
}
