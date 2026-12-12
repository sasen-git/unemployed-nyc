"""Questionnaire schema served at GET /api/questions (mirrors frontend/src/content/questions.js).

The click-through form sends answers as {question_id: option label}, e.g. {"how": "I was laid off"}.
"""

from __future__ import annotations

from typing import Any


def _opts(*items: tuple[str, str] | str) -> list[dict[str, str]]:
    out = []
    for it in items:
        label, sub = (it, "") if isinstance(it, str) else it
        out.append({"value": label, "label": label, **({"sub": sub} if sub else {})})
    return out


QUESTIONS: list[dict[str, Any]] = [
    {"id": "how", "short": "How your job ended", "title": "How did your job end?", "type": "single",
     "help": "This affects which benefits you can claim.", "options": _opts(
        ("I was laid off", "Position cut, business closed, or lack of work"),
        ("I was fired", "Let go for performance or conduct"),
        ("I quit", "Left voluntarily"),
        ("My hours were cut", "Still employed, working less"))},
    {"id": "when", "short": "Last day of work", "title": "When was your last day of work?", "type": "single",
     "help": "New York asks you to file in your first week of unemployment.", "options": _opts(
        "Within the last week", "1–4 weeks ago", "1–6 months ago", "More than 6 months ago")},
    {"id": "where", "short": "Where you worked", "title": "Where did you work?", "type": "single",
     "help": "Benefits are usually filed in the state where you worked.", "options": _opts(
        "New York State", ("Another state", "e.g. New Jersey or Connecticut"),
        "Federal government or military", "I was self-employed or a freelancer")},
    {"id": "filed", "short": "Filed yet", "title": "Have you filed for unemployment yet?", "type": "single",
     "help": "Unemployment Insurance through the NYS Department of Labor.", "options": _opts(
        "Not yet", "I started but didn’t finish", "Yes, I’ve filed")},
    {"id": "borough", "short": "Borough", "title": "Which borough do you live in?", "type": "single",
     "help": "So we can find help near you.", "options": _opts(
        "Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island")},
]

_BY_ID = {q["id"]: q for q in QUESTIONS}


def to_readable(answers: dict[str, Any]) -> dict[str, str]:
    """Key answers by the question's short label so Claude reads plain English."""
    out: dict[str, str] = {}
    for qid, val in answers.items():
        if val in (None, "", []):
            continue
        q = _BY_ID.get(qid)
        key = q["short"] if q else qid
        out[key] = "; ".join(map(str, val)) if isinstance(val, list) else str(val)
    return out
