"""Unemployed-NYC API: questionnaire -> Tavily live research -> Claude action plan -> follow-up chat.

Run locally (from repo root):
    uv run uvicorn main:app --reload --app-dir backend
Render (rootDir: backend):
    uvicorn main:app --host 0.0.0.0 --port $PORT
Env vars: ANTHROPIC_API_KEY, TAVILY_API_KEY
Optional: CLAUDE_MODEL (default claude-sonnet-5-5), ALLOWED_ORIGINS (comma-separated, default *)
"""

from __future__ import annotations

import asyncio
import json
import os
import time
from typing import Any

import anthropic
from anthropic import AsyncAnthropic
from dotenv import find_dotenv, load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from tavily import AsyncTavilyClient

from questions import QUESTIONS, to_readable

load_dotenv(find_dotenv())

MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-5-5")  # or claude-opus-5-5
PLAN_EFFORT = os.getenv("PLAN_EFFORT", "medium")  # low | medium | high: lower is faster
CHAT_EFFORT = os.getenv("CHAT_EFFORT", "low")
ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "*").split(",") if o.strip()]

app = FastAPI(title="Unemployed-NYC API", version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_claude: AsyncAnthropic | None = None
_tavily: AsyncTavilyClient | None = None


def claude() -> AsyncAnthropic:
    global _claude
    if _claude is None:
        if not os.getenv("ANTHROPIC_API_KEY"):
            raise HTTPException(500, "ANTHROPIC_API_KEY is not set on the server.")
        _claude = AsyncAnthropic()
    return _claude


def tavily() -> AsyncTavilyClient:
    global _tavily
    if _tavily is None:
        if not os.getenv("TAVILY_API_KEY"):
            raise HTTPException(500, "TAVILY_API_KEY is not set on the server.")
        _tavily = AsyncTavilyClient()
    return _tavily


# ---------------------------------------------------------------- Tavily research


def build_queries(a: dict[str, Any]) -> list[dict[str, Any]]:
    """Pick the live searches that matter for this person's answers."""
    borough = a.get("borough") or "New York City"
    q: list[dict[str, Any]] = [
        {
            "topic": "Unemployment insurance (NY DOL)",
            "query": "New York State unemployment insurance how to apply eligibility weekly benefit amount",
            "include_domains": ["dol.ny.gov", "ny.gov"],
        },
        {
            "topic": "SNAP / Cash Assistance (HRA ACCESS NYC)",
            "query": "NYC SNAP food stamps apply ACCESS HRA income limits household size",
            "include_domains": ["nyc.gov", "otda.ny.gov", "access.nyc.gov"],
        },
        {
            "topic": "Jobs & training (Workforce1)",
            "query": f"Workforce1 Career Center {borough} free job training services",
            "include_domains": ["nyc.gov"],
        },
        {
            "topic": "Free career events in NYC",
            "query": "free job fairs career workshops hiring events New York City this month",
            "time_range": "month",
        },
    ]
    ins = a.get("insurance", "")
    if ins in ("none", "losing_employer", "cobra_offered", ""):
        q.append(
            {
                "topic": "Health coverage (Medicaid / Essential Plan / NY State of Health)",
                "query": "NY State of Health special enrollment loss of job coverage Medicaid Essential Plan eligibility",
                "include_domains": ["nystateofhealth.ny.gov", "health.ny.gov", "ny.gov"],
            }
        )
    if ins == "cobra_offered":
        q.append(
            {
                "topic": "COBRA",
                "query": "COBRA continuation coverage election deadline 60 days New York continuation",
                "include_domains": ["dol.gov", "dfs.ny.gov"],
            }
        )
    if a.get("housing") in ("behind_rent", "worried_rent"):
        q.append(
            {
                "topic": "Rent help (One Shot Deal / Homebase)",
                "query": "NYC HRA One Shot Deal emergency rent arrears Homebase eviction prevention",
                "include_domains": ["nyc.gov"],
            }
        )
    if a.get("citizenship") in ("undocumented", "other_status"):
        q.append(
            {
                "topic": "Help for immigrant New Yorkers",
                "query": "NYC resources immigrants lost job not eligible unemployment ActionNYC food help",
                "include_domains": ["nyc.gov"],
            }
        )
    if a.get("children") == "yes":
        q.append(
            {
                "topic": "Families with children",
                "query": "NYC child care assistance WIC free school meals families job loss",
                "include_domains": ["nyc.gov", "health.ny.gov", "ny.gov"],
            }
        )
    return q


async def research(a: dict[str, Any], question: str = "") -> list[dict[str, Any]]:
    queries = build_queries(a)
    if question.strip():
        queries.insert(
            0,
            {"topic": "Your question", "query": f"New York City {question.strip()}"[:390]},
        )

    async def one(spec: dict[str, Any]) -> dict[str, Any]:
        kwargs = {k: v for k, v in spec.items() if k != "topic"}
        try:
            res = await tavily().search(search_depth="advanced", max_results=4, **kwargs)
            results = [
                {"title": r.get("title"), "url": r.get("url"), "content": (r.get("content") or "")[:700]}
                for r in res.get("results", [])
            ]
        except HTTPException:
            raise
        except Exception as exc:  # keep going if one search fails
            results = [{"error": str(exc)[:200]}]
        return {"topic": spec["topic"], "query": spec["query"], "results": results}

    return await asyncio.gather(*(one(s) for s in queries))


# ---------------------------------------------------------------- Claude plan

_LINK = {
    "type": "object",
    "properties": {"label": {"type": "string"}, "url": {"type": "string"}},
    "required": ["label", "url"],
    "additionalProperties": False,
}
_ACTION = {
    "type": "object",
    "properties": {
        "title": {"type": "string", "description": "Imperative, e.g. 'Apply for unemployment insurance'"},
        "priority": {"type": "string", "enum": ["urgent", "this_week", "soon", "optional"]},
        "category": {
            "type": "string",
            "enum": ["income", "food", "health", "housing", "jobs", "community", "legal", "money"],
        },
        "why": {"type": "string", "description": "Why this applies to THEM, referencing their answers."},
        "deadline": {"type": "string", "description": "Deadline or timing if any, else empty string."},
        "steps": {"type": "array", "items": {"type": "string"}},
        "links": {"type": "array", "items": _LINK},
    },
    "required": ["title", "priority", "category", "why", "deadline", "steps", "links"],
    "additionalProperties": False,
}
# Structured outputs (output_config.format). Note: forced tool_choice is rejected by Sonnet 5.5 / Opus 5.5.
PLAN_SCHEMA = {
    "type": "object",
    "properties": {
        "summary": {"type": "string", "description": "2-3 sentence plain-English read of their situation."},
        "estimated_benefits": {
            "type": "string",
            "description": "Rough, clearly-hedged note on what they may qualify for (e.g. UI weekly range).",
        },
        "actions": {"type": "array", "items": _ACTION},
        "watch_outs": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["summary", "estimated_benefits", "actions", "watch_outs"],
    "additionalProperties": False,
}

SYSTEM = (
    "You are Unemployed-NYC, a caseworker-style guide for New York City residents who lost or are losing "
    "their job. Be specific, warm, and practical. Use ONLY links that appear in the provided live research "
    "or well-known official .gov sites (dol.ny.gov, access.nyc.gov, nystateofhealth.ny.gov, nyc.gov, "
    "otda.ny.gov). Never invent URLs. Tailor eligibility to their immigration status honestly (e.g. UI "
    "requires work authorization; SNAP has status rules, but mixed-status households can apply for eligible "
    "members; emergency Medicaid and NYC Care exist regardless of status). Mention severance/other income "
    "effects where relevant. You are not a lawyer; say 'may' where eligibility is uncertain."
)


def profile_text(a: dict[str, Any]) -> str:
    return "\n".join(f"- {k}: {v}" for k, v in to_readable(a).items())


class PlanRequest(BaseModel):
    answers: dict[str, Any] = Field(
        default_factory=dict,
        description="Question id -> option value(s) or free text, per GET /api/questions. Partial or empty is fine.",
    )
    question: str = Field("", description="Optional free-text question/situation typed by the user.")


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    answers: dict[str, Any] = {}
    plan: dict[str, Any] | None = None
    history: list[ChatMessage] = []
    message: str


def explain(exc: Exception) -> str:
    if isinstance(exc, anthropic.AuthenticationError):
        return "Claude rejected ANTHROPIC_API_KEY."
    if isinstance(exc, anthropic.NotFoundError):
        return f"Claude does not know model '{MODEL}'. Set CLAUDE_MODEL=claude-sonnet-5-5."
    return f"{type(exc).__name__}: {str(exc)[:300]}"


@app.get("/")
async def root() -> dict[str, Any]:
    return {"name": "Unemployed-NYC API", "docs": "/docs", "endpoints": ["/api/questions", "/api/plan", "/api/chat", "/healthz"]}


@app.get("/api/questions")
async def questions() -> dict[str, Any]:
    return {"questions": QUESTIONS}


@app.get("/healthz")
async def healthz() -> dict[str, Any]:
    return {
        "ok": True,
        "model": MODEL,
        "anthropic_key": bool(os.getenv("ANTHROPIC_API_KEY")),
        "tavily_key": bool(os.getenv("TAVILY_API_KEY")),
    }


@app.post("/api/plan")
async def plan(req: PlanRequest) -> dict[str, Any]:
    started = time.time()
    try:
        if not req.answers and not req.question.strip():
            raise HTTPException(422, "Send some answers or a typed question.")
        sources = await research(req.answers, req.question)
        user = (
            f"Today is {time.strftime('%Y-%m-%d')}.\n\nTHEIR ANSWERS:\n{profile_text(req.answers) or '(none given)'}\n\n"
            + (f"WHAT THEY TYPED (answer this directly in the summary and actions):\n{req.question.strip()}\n\n" if req.question.strip() else "")
            + f"LIVE RESEARCH (Tavily, just fetched):\n{json.dumps(sources, ensure_ascii=False)}\n\n"
            "Build 6-10 prioritized actions, most time-sensitive first (e.g. file UI right away, "
            "COBRA/Marketplace windows, SNAP, health coverage, Workforce1, free events in their borough, "
            "budgeting/creditors). Each action needs concrete steps and 1-3 links. If answers are missing, "
            "make reasonable assumptions for an NYC resident and say what to check."
        )
        resp = await claude().messages.create(
            model=MODEL,
            max_tokens=16000,
            system=SYSTEM,
            output_config={"effort": PLAN_EFFORT, "format": {"type": "json_schema", "schema": PLAN_SCHEMA}},
            messages=[{"role": "user", "content": user}],
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(502, explain(exc)) from exc

    if resp.stop_reason == "refusal":
        raise HTTPException(502, "Claude declined to build this plan. Try rephrasing your answers.")
    text = next((b.text for b in resp.content if b.type == "text"), None)
    if not text:
        raise HTTPException(502, f"Claude did not return a plan (stop_reason={resp.stop_reason}).")
    try:
        plan_data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise HTTPException(502, f"Claude returned malformed JSON (stop_reason={resp.stop_reason}).") from exc
    return {
        "plan": plan_data,
        "sources": [
            {"topic": s["topic"], "results": [r for r in s["results"] if r.get("url")]} for s in sources
        ],
        "meta": {"model": MODEL, "searches": len(sources), "seconds": round(time.time() - started, 1)},
    }


# ---------------------------------------------------------------- Follow-up chat (Claude + Tavily tool)

SEARCH_TOOL = {
    "name": "tavily_search",
    "description": "Search the live web for current NYC/NY benefits, events, deadlines, and official pages.",
    "input_schema": {
        "type": "object",
        "properties": {
            "query": {"type": "string"},
            "time_range": {"type": "string", "enum": ["day", "week", "month", "year"]},
            "include_domains": {"type": "array", "items": {"type": "string"}},
        },
        "required": ["query"],
    },
}


@app.post("/api/chat")
async def chat(req: ChatRequest) -> dict[str, Any]:
    system = (
        SYSTEM
        + f"\n\nToday is {time.strftime('%Y-%m-%d')}. The user's questionnaire answers:\n{profile_text(req.answers)}"
        + (f"\n\nTheir current action plan:\n{json.dumps(req.plan)[:8000]}" if req.plan else "")
        + "\n\nAnswer follow-ups concisely in Markdown. Use tavily_search for anything current "
        "(events, dates, office hours, amounts) and cite the URLs you used."
    )
    messages: list[dict[str, Any]] = [
        {"role": m.role, "content": m.content}
        for m in req.history[-12:]
        if m.role in ("user", "assistant") and m.content
    ]
    messages.append({"role": "user", "content": req.message})

    searches: list[str] = []
    try:
        for turn in range(5):
            use_tools = turn < 4
            resp = await claude().messages.create(
                model=MODEL,
                max_tokens=8000,
                system=system,
                output_config={"effort": CHAT_EFFORT},
                messages=messages,
                **({"tools": [SEARCH_TOOL]} if use_tools else {}),
            )
            messages.append({"role": "assistant", "content": resp.content})
            if resp.stop_reason == "refusal":
                return {"reply": "Sorry, I can't help with that one. Try asking another way.", "searches": searches}
            uses = [b for b in resp.content if b.type == "tool_use"]
            if not uses:
                text = "\n".join(b.text for b in resp.content if b.type == "text").strip()
                return {"reply": text, "searches": searches}
            results = []
            for b in uses:
                searches.append(b.input.get("query", ""))
                kwargs = {k: v for k, v in b.input.items() if v}
                try:
                    r = await tavily().search(search_depth="advanced", max_results=5, **kwargs)
                    content = json.dumps(
                        [{"title": x.get("title"), "url": x.get("url"), "content": x.get("content")} for x in r["results"]]
                    )
                except Exception as exc:
                    content = json.dumps({"error": str(exc)[:200]})
                results.append({"type": "tool_result", "tool_use_id": b.id, "content": content})
            messages.append({"role": "user", "content": results})
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(502, explain(exc)) from exc
    return {"reply": "Sorry, I couldn't finish that answer. Try asking again.", "searches": searches}
