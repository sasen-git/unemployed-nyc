// Thin client for the Unemployed-NYC FastAPI backend.
let base = import.meta.env.VITE_API_URL || "";
if (base && !base.includes(".")) base = `${base}.onrender.com`; // bare Render service name
if (base && !/^https?:\/\//.test(base)) base = `https://${base}`;
base = base.replace(/\/$/, "");

async function call(path, body, timeoutMs = 150000) {
  let r;
  try {
    r = await fetch(base + path, {
      ...(body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    throw new Error(e.name === "TimeoutError" ? "The server took too long. Please try again." : "Can't reach the server. Please try again in a moment.");
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.detail || `Request failed (${r.status})`);
  return data;
}

export const getQuestions = () => call("/api/questions").then((d) => d.questions);
export const buildPlan = (answers, question = "") => call("/api/plan", { answers, question });
export const sendChat = (payload) => call("/api/chat", payload);
export const warmUp = () => fetch(base + "/healthz").catch(() => {}); // wake Render free instance early
// Claude picks 2-4 extra questions for this person; empty list on any failure so the quiz never blocks.
export const nextQuestions = (answers) =>
  call("/api/next-questions", { answers }, 25000).then((d) => d.questions || []).catch(() => []);
