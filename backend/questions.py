"""Questionnaire schema served at GET /api/questions. The frontend renders one question at a time.

Question types: single | multi | date | number | text | textarea
Answers are sent back to /api/plan keyed by question id, using option `value`s.
"""

from __future__ import annotations

from typing import Any


def _opts(*pairs: tuple[str, str]) -> list[dict[str, str]]:
    return [{"value": v, "label": l} for v, l in pairs]


QUESTIONS: list[dict[str, Any]] = [
    {"id": "status", "title": "Which best describes you right now?", "type": "single", "options": _opts(
        ("lost_job", "I lost my job"),
        ("losing_job", "I'm about to lose my job (notice / layoff coming)"),
        ("reduced_hours", "My hours or pay were cut"),
        ("gig_lost_work", "I'm self-employed / gig worker and lost work"))},
    {"id": "job_end_date", "title": "When did (or will) your job end?", "type": "date",
     "help": "Approximate is fine. Some deadlines (COBRA, health enrollment) count from this date."},
    {"id": "reason", "title": "Why did the job end?", "type": "single", "help": "This affects unemployment eligibility.",
     "options": _opts(
        ("laid_off", "Laid off / position eliminated / business closed"),
        ("contract_ended", "Contract or temp job ended"),
        ("fired", "Fired / let go for performance or misconduct"),
        ("quit", "I quit"),
        ("other", "Other / not sure"))},
    {"id": "borough", "title": "Which borough do you live in?", "type": "single", "options": _opts(
        ("Manhattan", "Manhattan"), ("Brooklyn", "Brooklyn"), ("Queens", "Queens"),
        ("The Bronx", "The Bronx"), ("Staten Island", "Staten Island"),
        ("Outside NYC", "Outside NYC (but worked in NYC)"))},
    {"id": "citizenship", "title": "What is your citizenship or immigration status?", "type": "single",
     "help": "Many programs depend on this. Some help is available regardless of status.", "options": _opts(
        ("us_citizen", "U.S. citizen"),
        ("green_card", "Lawful permanent resident (green card)"),
        ("work_authorized", "Work-authorized (visa, EAD, refugee/asylee, TPS)"),
        ("other_status", "Other status"),
        ("undocumented", "Undocumented"),
        ("prefer_not", "Prefer not to say"))},
    {"id": "job_length", "title": "How long did you work at your last job?", "type": "single", "options": _opts(
        ("lt_3m", "Less than 3 months"), ("3_12m", "3 to 12 months"),
        ("1_5y", "1 to 5 years"), ("5y_plus", "More than 5 years"))},
    {"id": "pay", "title": "About how much did you earn before the job ended?", "type": "single",
     "help": "Used to estimate unemployment benefits.", "options": _opts(
        ("lt_30k", "Under $30,000/year"), ("30_60k", "$30,000–$60,000/year"),
        ("60_100k", "$60,000–$100,000/year"), ("100k_plus", "Over $100,000/year"))},
    {"id": "severance", "title": "Are you getting severance pay?", "type": "single", "options": _opts(
        ("no", "No"), ("yes_lump", "Yes, as a lump sum"),
        ("yes_continued", "Yes, paid out over time (salary continuation)"), ("not_sure", "Not sure yet"))},
    {"id": "other_income", "title": "Do you have any other income coming in?", "type": "multi",
     "help": "Select all that apply.", "exclusive": "none", "options": _opts(
        ("partner_income", "Spouse/partner's income"), ("part_time", "Part-time or side work"),
        ("savings", "Savings I can draw on"), ("retirement_ssi", "Social Security / disability / pension"),
        ("child_support", "Child support / alimony"), ("none", "None"))},
    {"id": "insurance", "title": "What's your health insurance situation?", "type": "single", "options": _opts(
        ("losing_employer", "I had it through my job and it's ending"),
        ("cobra_offered", "My employer offered COBRA"),
        ("partner_plan", "I'm covered on a partner's/parent's plan"),
        ("medicaid", "I already have Medicaid / Essential Plan"),
        ("marketplace", "I buy my own plan"),
        ("none", "I don't have health insurance"))},
    {"id": "household_size", "title": "How many people live in your household, including you?", "type": "number",
     "min": 1, "max": 15, "default": 1},
    {"id": "children", "title": "Do you have children under 18 at home?", "type": "single",
     "options": _opts(("yes", "Yes"), ("no", "No"))},
    {"id": "housing", "title": "What's your housing situation?", "type": "single", "options": _opts(
        ("rent_ok", "I rent and I'm current on rent"),
        ("worried_rent", "I rent and I'm worried about next month"),
        ("behind_rent", "I'm already behind on rent"),
        ("own", "I own my home"),
        ("unstable", "Staying with others / shelter / unstable"))},
    {"id": "field", "title": "What kind of work do you do (or want to do next)?", "type": "text", "optional": True,
     "help": "e.g. restaurant server, software engineer, home health aide"},
    {"id": "concern", "title": "Anything else we should know, or what worries you most?", "type": "textarea",
     "optional": True, "help": "e.g. 'I have a medical condition', 'I need child care to job hunt'"},
]

_BY_ID = {q["id"]: q for q in QUESTIONS}


def to_readable(answers: dict[str, Any]) -> dict[str, str]:
    """Turn option codes into labels so Claude reads plain English."""
    out: dict[str, str] = {}
    for qid, val in answers.items():
        if val in (None, "", []):
            continue
        q = _BY_ID.get(qid)
        labels = {o["value"]: o["label"] for o in q.get("options", [])} if q else {}
        if isinstance(val, list):
            out[qid] = "; ".join(labels.get(str(v), str(v)) for v in val)
        else:
            out[qid] = labels.get(str(val), str(val))
    return out
