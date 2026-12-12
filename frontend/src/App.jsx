import { useCallback, useEffect, useReducer, useRef } from "react";
import { QUESTIONS } from "./content/questions.js";
import { warmUp } from "./api.js";
import Header from "./components/Header.jsx";
import Intro from "./components/Intro.jsx";
import Question from "./components/Question.jsx";
import Recap from "./components/Recap.jsx";

// Fade-out/fade-in duration between views (handoff §7). Any value 200–2000ms.
export const TRANSITION_MS = 900;
const reduceMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const T = reduceMotion ? 150 : TRANSITION_MS;

const initial = { view: "intro", step: 0, answers: {}, question: "", out: false };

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
      setTimeout(() => {
        dispatch({ type: "in" });
        busy.current = false;
        document.querySelector("[data-autofocus]")?.focus();
      }, 80);
    }, T);
  }, []);

  const restart = () => go("reset", "Back to start");
  const startQuiz = () => go({ view: "quiz", step: 0, answers: {}, question: "" }, `Question 1 of ${QUESTIONS.length}`);
  const askTyped = (text) => go({ view: "recap", answers: {}, question: text }, "Searching");

  function pick(value) {
    if (busy.current || pending.current) return;
    pending.current = true;
    const q = QUESTIONS[s.step];
    dispatch({ type: "answer", id: q.id, value });
    setTimeout(() => {
      pending.current = false;
      if (s.step < QUESTIONS.length - 1) go({ step: s.step + 1 }, `Question ${s.step + 2} of ${QUESTIONS.length}`);
      else go({ view: "recap" }, "Thanks. Here's what we heard.");
    }, 350);
  }

  function back() {
    if (s.step === 0) go({ view: "intro" }, "Back to start");
    else go({ step: s.step - 1 }, `Question ${s.step} of ${QUESTIONS.length}`);
  }

  return (
    <div className="shell">
      <div className="banner">An independent guide for New Yorkers who've lost work</div>
      <div className="panel">
        <Header onRestart={restart} />
        <main className={`content ${s.view === "intro" ? "intro" : ""} ${s.out ? "out" : ""}`}>
          {s.view === "intro" && <Intro onYes={startQuiz} onAsk={askTyped} />}
          {s.view === "quiz" && (
            <Question q={QUESTIONS[s.step]} n={s.step + 1} total={QUESTIONS.length}
              value={s.answers[QUESTIONS[s.step].id]} onPick={pick} onBack={back} />
          )}
          {s.view === "recap" && <Recap answers={s.answers} question={s.question} onRestart={restart} />}
        </main>
      </div>
      <div className="sr-only" aria-live="polite" ref={live} />
    </div>
  );
}
