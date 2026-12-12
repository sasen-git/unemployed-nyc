// Unemployed-NYC front end: one-question-at-a-time questionnaire -> /api/plan -> checklist + /api/chat
const QUESTIONS = [
  { id: "status", title: "Which best describes you right now?", type: "single", options: [
    ["lost_job", "I lost my job"], ["losing_job", "I'm about to lose my job (notice / layoff coming)"],
    ["reduced_hours", "My hours or pay were cut"], ["gig_lost_work", "I'm self-employed / gig worker and lost work"] ] },
  { id: "job_end_date", title: "When did (or will) your job end?", help: "Approximate is fine. Some deadlines (COBRA, health enrollment) count from this date.", type: "date" },
  { id: "reason", title: "Why did the job end?", help: "This affects unemployment eligibility.", type: "single", options: [
    ["laid_off", "Laid off / position eliminated / business closed"], ["contract_ended", "Contract or temp job ended"],
    ["fired", "Fired / let go for performance or misconduct"], ["quit", "I quit"], ["other", "Other / not sure"] ] },
  { id: "borough", title: "Which borough do you live in?", type: "single", options: [
    ["Manhattan", "Manhattan"], ["Brooklyn", "Brooklyn"], ["Queens", "Queens"], ["The Bronx", "The Bronx"],
    ["Staten Island", "Staten Island"], ["Outside NYC", "Outside NYC (but worked in NYC)"] ] },
  { id: "citizenship", title: "What is your citizenship or immigration status?", help: "Many programs depend on this. Some help is available regardless of status.", type: "single", options: [
    ["us_citizen", "U.S. citizen"], ["green_card", "Lawful permanent resident (green card)"],
    ["work_authorized", "Work-authorized (visa, EAD, refugee/asylee, TPS)"], ["other_status", "Other status"],
    ["undocumented", "Undocumented"], ["prefer_not", "Prefer not to say"] ] },
  { id: "job_length", title: "How long did you work at your last job?", type: "single", options: [
    ["lt_3m", "Less than 3 months"], ["3_12m", "3 to 12 months"], ["1_5y", "1 to 5 years"], ["5y_plus", "More than 5 years"] ] },
  { id: "pay", title: "About how much did you earn before the job ended?", help: "Used to estimate unemployment benefits.", type: "single", options: [
    ["lt_30k", "Under $30,000/year (under ~$575/week)"], ["30_60k", "$30,000–$60,000/year"],
    ["60_100k", "$60,000–$100,000/year"], ["100k_plus", "Over $100,000/year"] ] },
  { id: "severance", title: "Are you getting severance pay?", type: "single", options: [
    ["no", "No"], ["yes_lump", "Yes, as a lump sum"], ["yes_continued", "Yes, paid out over time (salary continuation)"], ["not_sure", "Not sure yet"] ] },
  { id: "other_income", title: "Do you have any other income coming in?", help: "Select all that apply.", type: "multi", options: [
    ["partner_income", "Spouse/partner's income"], ["part_time", "Part-time or side work"], ["savings", "Savings I can draw on"],
    ["retirement_ssi", "Social Security / disability / pension"], ["child_support", "Child support / alimony"], ["none", "None"] ] },
  { id: "insurance", title: "What's your health insurance situation?", type: "single", options: [
    ["losing_employer", "I had it through my job and it's ending"], ["cobra_offered", "My employer offered COBRA"],
    ["partner_plan", "I'm covered on a partner's/parent's plan"], ["medicaid", "I already have Medicaid / Essential Plan"],
    ["marketplace", "I buy my own plan"], ["none", "I don't have health insurance"] ] },
  { id: "household_size", title: "How many people live in your household, including you?", type: "number", min: 1, max: 15 },
  { id: "children", title: "Do you have children under 18 at home?", type: "single", options: [["yes", "Yes"], ["no", "No"]] },
  { id: "housing", title: "What's your housing situation?", type: "single", options: [
    ["rent_ok", "I rent and I'm current on rent"], ["worried_rent", "I rent and I'm worried about next month"],
    ["behind_rent", "I'm already behind on rent"], ["own", "I own my home"], ["unstable", "Staying with others / shelter / unstable"] ] },
  { id: "field", title: "What kind of work do you do (or want to do next)?", help: "e.g. restaurant server, software engineer, home health aide", type: "text", optional: true },
  { id: "concern", title: "Anything else we should know, or what worries you most?", help: "Optional. e.g. 'I have a medical condition', 'I need child care to job hunt'", type: "textarea", optional: true },
];

const $ = (s) => document.querySelector(s);
const show = (id) => ["intro", "quiz", "loading", "results"].forEach((s) => $("#" + s).classList.toggle("hidden", s !== id));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = (s) => (window.marked ? marked.parse(s || "") : esc(s).replace(/\n/g, "<br>"));

let answers = JSON.parse(localStorage.getItem("unyc_answers") || "{}");
let step = 0;
let state = JSON.parse(localStorage.getItem("unyc_result") || "null");
let history = [];

function render() {
  const q = QUESTIONS[step];
  $("#bar").style.width = `${(step / QUESTIONS.length) * 100}%`;
  $("#stepCount").textContent = `Question ${step + 1} of ${QUESTIONS.length}`;
  $("#qTitle").textContent = q.title;
  $("#qHelp").textContent = q.help || "";
  $("#qHelp").classList.toggle("hidden", !q.help);
  $("#back").style.visibility = step === 0 ? "hidden" : "visible";
  $("#next").textContent = step === QUESTIONS.length - 1 ? "Build my plan →" : "Continue →";
  const body = $("#qBody");
  const val = answers[q.id];
  if (q.type === "single" || q.type === "multi") {
    body.innerHTML = `<div class="opts">${q.options.map(([v, l]) => {
      const sel = q.type === "multi" ? (val || []).includes(v) : val === v;
      return `<button type="button" class="opt ${q.type === "multi" ? "multi" : ""} ${sel ? "sel" : ""}" data-v="${v}"><span class="dot"></span>${esc(l)}</button>`;
    }).join("")}</div>`;
    body.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
      const v = b.dataset.v;
      if (q.type === "single") { answers[q.id] = v; save(); render(); setTimeout(next, 180); return; }
      let arr = answers[q.id] || [];
      if (v === "none") arr = arr.includes("none") ? [] : ["none"];
      else { arr = arr.filter((x) => x !== "none"); arr = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]; }
      answers[q.id] = arr; save(); render();
    });
  } else if (q.type === "textarea") {
    body.innerHTML = `<textarea rows="4" id="inp">${esc(val || "")}</textarea>`;
  } else {
    const t = q.type === "number" ? "number" : q.type === "date" ? "date" : "text";
    body.innerHTML = `<input type="${t}" id="inp" value="${esc(val ?? (q.type === "number" ? 1 : ""))}" ${q.min ? `min="${q.min}" max="${q.max}"` : ""}/>`;
  }
  const inp = $("#inp");
  if (inp) {
    inp.oninput = () => { answers[q.id] = inp.value; save(); updateNext(); };
    inp.onkeydown = (e) => { if (e.key === "Enter" && q.type !== "textarea") next(); };
    if (q.type === "number" && answers[q.id] == null) answers[q.id] = inp.value;
    setTimeout(() => inp.focus(), 50);
  }
  updateNext();
}

function answered(q) {
  const v = answers[q.id];
  return q.optional || (Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== "");
}
function updateNext() { $("#next").disabled = !answered(QUESTIONS[step]); }
function save() { localStorage.setItem("unyc_answers", JSON.stringify(answers)); }

function next() {
  if (!answered(QUESTIONS[step])) return;
  if (step < QUESTIONS.length - 1) { step++; render(); } else buildPlan();
}

// Human-readable answers so Claude sees labels, not codes
function readable() {
  const out = {};
  for (const q of QUESTIONS) {
    const v = answers[q.id];
    if (v == null || v === "") continue;
    const label = (x) => (q.options ? (q.options.find((o) => o[0] === x) || [x, x])[1] : x);
    out[q.id] = Array.isArray(v) ? v.map(label).join("; ") : q.options ? `${label(v)} [${v}]` : v;
  }
  return out;
}
function apiAnswers() {
  // raw codes for server-side query selection + labels for Claude
  return { ...readable(), _codes: { insurance: answers.insurance, housing: answers.housing, citizenship: answers.citizenship, children: answers.children, borough: answers.borough } };
}

async function buildPlan() {
  show("loading");
  const items = [...document.querySelectorAll("#loadSteps li")];
  items.forEach((li) => li.classList.remove("done"));
  let i = 0;
  const tick = setInterval(() => { if (i < items.length - 1) items[i++].classList.add("done"); }, 2500);
  try {
    const r = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: apiAnswers() }) });
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || "Something went wrong");
    state = { ...data, done: [] };
    localStorage.setItem("unyc_result", JSON.stringify(state));
    history = [];
    renderResults();
  } catch (e) {
    show("loading");
    $("#loading").innerHTML += `<div class="error"><strong>Couldn't build your plan.</strong> ${esc(e.message)}<br><br><button class="btn primary" onclick="location.reload()">Try again</button></div>`;
    $(".spinner").remove();
  } finally { clearInterval(tick); }
}

const PRI = { urgent: "Do today", this_week: "This week", soon: "Soon", optional: "Optional" };
let filter = "all";

function renderResults() {
  show("results");
  $("#chatFab").classList.remove("hidden");
  const p = state.plan;
  $("#summary").textContent = p.summary || "";
  $("#benefits").classList.toggle("hidden", !p.estimated_benefits);
  $("#benefits").innerHTML = p.estimated_benefits ? `<strong>What you may qualify for:</strong> ${esc(p.estimated_benefits)}` : "";
  const cats = ["all", ...new Set((p.actions || []).map((a) => a.category))];
  $("#filters").innerHTML = cats.map((c) => `<button class="chip ${c === filter ? "on" : ""}" data-c="${c}">${c === "all" ? "All" : c[0].toUpperCase() + c.slice(1)}</button>`).join("");
  $("#filters").querySelectorAll(".chip").forEach((b) => b.onclick = () => { filter = b.dataset.c; renderResults(); });
  $("#actions").innerHTML = (p.actions || []).map((a, i) => (filter !== "all" && a.category !== filter) ? "" : `
    <div class="card action ${state.done.includes(i) ? "done" : ""}">
      <input type="checkbox" data-i="${i}" ${state.done.includes(i) ? "checked" : ""} aria-label="Mark done" />
      <div>
        <div class="badges"><span class="badge ${a.priority}">${PRI[a.priority] || a.priority}</span><span class="badge cat">${esc(a.category)}</span></div>
        <h3>${i + 1}. ${esc(a.title)}</h3>
        <p class="why">${esc(a.why)}</p>
        ${a.deadline ? `<div class="deadline">⏰ ${esc(a.deadline)}</div>` : ""}
        <ol>${(a.steps || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <div class="links">${(a.links || []).filter((l) => /^https?:\/\//.test(l.url)).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>
      </div>
    </div>`).join("");
  $("#actions").querySelectorAll("input[type=checkbox]").forEach((c) => c.onchange = () => {
    const i = +c.dataset.i;
    state.done = c.checked ? [...state.done, i] : state.done.filter((x) => x !== i);
    localStorage.setItem("unyc_result", JSON.stringify(state)); renderResults();
  });
  const w = p.watch_outs || [];
  $("#watch").classList.toggle("hidden", !w.length);
  $("#watch").innerHTML = `<h3>⚠️ Watch out for</h3><ul>${w.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  $("#sources").innerHTML = (state.sources || []).map((s) => `<h4>${esc(s.topic)}</h4>${s.results.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title || r.url)}</a>`).join("")}`).join("");
  const m = state.meta || {};
  $("#meta").textContent = `Built with ${m.searches || "?"} live Tavily searches + ${m.model || "Claude"} in ${m.seconds || "?"}s. Not legal advice; always confirm on the official site.`;
}

// Chat
function addMsg(role, html) {
  const d = document.createElement("div");
  d.className = `msg ${role}`; d.innerHTML = html;
  $("#chatLog").appendChild(d); $("#chatLog").scrollTop = 1e9; return d;
}
$("#chatFab").onclick = () => { $("#chat").classList.remove("hidden"); $("#chatFab").classList.add("hidden"); $("#chatInput").focus(); };
$("#chatClose").onclick = () => { $("#chat").classList.add("hidden"); $("#chatFab").classList.remove("hidden"); };
$("#chatForm").onsubmit = async (e) => {
  e.preventDefault();
  const text = $("#chatInput").value.trim();
  if (!text) return;
  $("#chatInput").value = "";
  addMsg("user", esc(text));
  const pending = addMsg("bot", "<em>Searching live sources…</em>");
  try {
    const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: apiAnswers(), plan: state?.plan, history, message: text }) });
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || "Error");
    pending.innerHTML = md(data.reply) + (data.searches?.length ? `<div class="searched">🔎 Searched: ${data.searches.map(esc).join(" · ")}</div>` : "");
    pending.querySelectorAll("a").forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });
    history.push({ role: "user", content: text }, { role: "assistant", content: data.reply });
  } catch (err) { pending.innerHTML = `<span style="color:#8a1426">Sorry: ${esc(err.message)}</span>`; }
};

// Wiring
$("#start").onclick = () => { step = 0; show("quiz"); render(); };
$("#back").onclick = () => { if (step > 0) { step--; render(); } };
$("#next").onclick = next;
$("#restart").onclick = () => { localStorage.removeItem("unyc_result"); localStorage.removeItem("unyc_answers"); answers = {}; state = null; history = []; filter = "all"; $("#chatFab").classList.add("hidden"); $("#chat").classList.add("hidden"); show("intro"); };
if (state?.plan) renderResults();
