// Thin client for the Unemployed-NYC FastAPI backend.
let base = import.meta.env.VITE_API_URL || "";
if (base && !base.includes(".")) base = `${base}.onrender.com`; // bare Render service name
if (base && !/^https?:\/\//.test(base)) base = `https://${base}`;
base = base.replace(/\/$/, "");

async function call(path, body) {
  const r = await fetch(base + path, body
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    : undefined);
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.detail || `Request failed (${r.status})`);
  return data;
}

export const getQuestions = () => call("/api/questions").then((d) => d.questions);
export const buildPlan = (answers) => call("/api/plan", { answers });
export const sendChat = (payload) => call("/api/chat", payload);
