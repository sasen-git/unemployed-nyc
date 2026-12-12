import { useCallback, useEffect, useReducer, useRef } from "react";
import { QUESTIONS } from "./content/questions.js";
import { warmUp, nextQuestions } from "./api.js";
import Header from "./components/Header.jsx";
import Intro from "./components/Intro.jsx";
import Question from "./components/Question.jsx";
import Recap from "./components/Recap.jsx";
import HowItWorks from "./components/HowItWorks.jsx";

// Fade-out/fade-in duration between views. Short and blur-free: the view swaps only while fully hidden.
export const TRANSITION_MS = 320;
const reduceMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const T = reduceMotion ? 150 : TRANSITION_MS;

const initial = { view: "intro", step: 0, answers: {}, question: "", out: false, extra: [], loadingExtra: false };

function reducer(state, a) {
  switch (a.type) {
    case "out": return { ...state, out: true };
    case "in": return { ...state, out: false };
    case "answer": return { ...state, answers: { ...state.answers, [a.id]: a.value } };
    case "goto": return { ...state, ...a.patch };
    case "reset": return { ...initial, out: state.out };
    default: return state;
  }
}

export default function App() {
  const [s, dispatch] = useReducer(reducer, initial);
  const busy = useRef(false);
  const pending = useRef(false);
  const live = useRef(null);

  useEffect(() => { warmUp(); document.documentElement.style.setProperty("--t", `${T}ms`); }, []);

  // Fade out, swap view, fade back in. Clicks during a transition are ignored.
  const go = useCallback((patch, announce) => {
    if (busy.current) return;
    busy.current = true;
    dispatch({ type: "out" });
    setTimeout(() => {
      dispatch(patch === "reset" ? { type: "reset" } : { type: "goto", patch });
      if (live.current && announce) live.current.textContent = announce;
      // Two frames so the new view is laid out (and scrolled to top) before it fades in.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.scrollTo({ top: 0 });
        dispatch({ type: "in" });
        busy.current = false;
        document.querySelector("[data-autofocus]")?.focus({ preventScroll: true });
      }));
    }, T);
  }, []);

  const restart = () => go("reset", "Back to start");
  const extraReq = useRef(null);
  const all = [...QUESTIONS, ...s.extra];
  const startQuiz = () => { extraReq.current = null; go({ view: "quiz", step: 0, answers: {}, question: "", extra: [] }, `Question 1 of ${QUESTIONS.length}`); };
  const askTyped = (text) => go({ view: "recap", answers: {}, question: text }, "Searching");

  function pick(value) {
    if (busy.current || pending.current) return;
    pending.current = true;
    const q = all[s.step];
    const answers = { ...s.answers, [q.id]: value };
    dispatch({ type: "answer", id: q.id, value });
    // Ask Claude for tailored follow-ups as soon as most base answers are in, so they're ready by the end.
    if (s.step >= QUESTIONS.length - 2 && !extraReq.current) extraReq.current = nextQuestions(answers);
    setTimeout(async () => {
      pending.current = false;
      const next = s.step + 1;
      if (next < all.length) return go({ step: next }, `Question ${next + 1} of ${all.length}`);
      if (next === QUESTIONS.length && s.extra.length === 0 && extraReq.current) {
        busy.current = true;
        dispatch({ type: "goto", patch: { loadingExtra: true } });
        const extra = await extraReq.current;
        dispatch({ type: "goto", patch: { loadingExtra: false } });
        busy.current = false;
        if (extra.length) return go({ extra, step: next }, `Question ${next + 1} of ${QUESTIONS.length + extra.length}`);
      }
      go({ view: "recap" }, "Thanks. Here's what we heard.");
    }, 350);
  }

  function back() {
    if (s.step === 0) go({ view: "intro" }, "Back to start");
    else go({ step: s.step - 1 }, `Question ${s.step} of ${all.length}`);
  }

  return (
    <div className="shell">
      <div className="banner">An independent guide for New Yorkers who've lost work</div>
      <div className="panel">
        <Header onRestart={restart} how={s.view === "how"} onHow={() => s.view !== "how" && go({ view: "how" }, "How it works")} />
        <main className={`content ${s.view === "intro" || s.view === "how" ? "intro" : ""} ${s.out ? "out" : ""}`}>
          {s.view === "how" && <HowItWorks onStart={startQuiz} />}
          {s.view === "intro" && <Intro onYes={startQuiz} onAsk={askTyped} />}
          {s.view === "quiz" && (
            <Question key={all[s.step].id} q={all[s.step]} n={s.step + 1} total={Math.max(all.length, s.step + 1)}
              value={s.answers[all[s.step].id]} onPick={pick} onBack={back}
              note={s.loadingExtra ? "Claude is picking a few questions for your situation…" : ""} />
          )}
          {s.view === "recap" && <Recap questions={all} answers={s.answers} question={s.question} onRestart={restart} />}
        </main>
      </div>
      <div className="sr-only" aria-live="polite" ref={live} />
    </div>
  );
}
