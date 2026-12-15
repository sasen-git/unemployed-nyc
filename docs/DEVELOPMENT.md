# Development: API, local run, deploy

A one-question-at-a-time questionnaire for New Yorkers who lost (or are losing) their job. Answers drive live **Tavily** searches (NY DOL, HRA/ACCESS NYC, NY State of Health, Workforce1, free NYC events), then **Claude** turns them into a prioritized, personalized checklist with links, plus a follow-up chatbot that searches the web again.

| Part | Where | Stack |
|---|---|---|
| API | [`backend/`](../backend/) | FastAPI, `anthropic`, `tavily-python` |
| Website | [`frontend/`](../frontend/) | React 19 + Vite |

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/questions` | | `{questions: [{id, title, type, help?, options?[{value,label}], optional?, min?, max?}]}` |
| POST | `/api/plan` | `{answers?: {questionId: value \| [values] \| text}, question?: "free text"}` (either or both; partial answers OK) | `{plan: {summary, estimated_benefits, actions[{title, priority, category, why, deadline, steps[], links[{label,url}]}], watch_outs[]}, sources[{topic, results[{title,url,content}]}], meta{model, searches, seconds}}` |
| POST | `/api/chat` | `{message, answers?, plan?, history?[{role, content}]}` | `{reply (markdown), searches[]}` |
| GET | `/healthz` | | `{ok, model, anthropic_key, tavily_key}` |

Interactive docs at `/docs`. CORS is open by default (`ALLOWED_ORIGINS`).

To change the click-through questions, edit [`backend/questions.py`](../backend/questions.py) (ids, titles, options); the frontend renders whatever `/api/questions` returns.

## Run locally

```bash
uv sync && cp .env.example .env                       # add ANTHROPIC_API_KEY + TAVILY_API_KEY
uv run uvicorn main:app --reload --app-dir backend    # API on :8000
cd frontend && npm install && npm run dev             # site on :5173 (proxies /api to :8000)
```

## Deploy on Render

New → Blueprint → pick this repo. [`render.yaml`](../render.yaml) creates two services:
- `unemployed-nyc-api` (Python web service, `rootDir: backend`). Enter `ANTHROPIC_API_KEY` and `TAVILY_API_KEY` when prompted.
- `unemployed-nyc-web` (static site, `rootDir: frontend`). `VITE_API_URL` points at the API service URL (change it in `render.yaml` if you rename the API).

Optional env on the API: `CLAUDE_MODEL` (default `claude-haiku-5-5`), `ALLOWED_ORIGINS` (comma-separated, default `*`).
