# Unemployed-NYC

A one-question-at-a-time questionnaire for New Yorkers who lost (or are losing) their job. Answers drive live **Tavily** searches (NY DOL, HRA/ACCESS NYC, NY State of Health, Workforce1, free NYC events), then **Claude** turns them into a prioritized, personalized checklist with links, plus a follow-up chatbot that searches the web again.

| Part | Where | Stack |
|---|---|---|
| API | [`backend/`](backend/) | FastAPI, `anthropic`, `tavily-python` |
| Website | [`frontend/`](frontend/) | React 19 + Vite |

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/api/questions` | | `{questions: [{id, title, type, help?, options?[{value,label}], optional?, min?, max?}]}` |
| POST | `/api/plan` | `{answers?: {questionId: value \| [values] \| text}, question?: "free text"}` (either or both; partial answers OK) | `{plan: {summary, estimated_benefits, actions[{title, priority, category, why, deadline, steps[], links[{label,url}]}], watch_outs[]}, sources[{topic, results[{title,url,content}]}], meta{model, searches, seconds}}` |
| POST | `/api/chat` | `{message, answers?, plan?, history?[{role, content}]}` | `{reply (markdown), searches[]}` |
| GET | `/healthz` | | `{ok, model, anthropic_key, tavily_key}` |

Interactive docs at `/docs`. CORS is open by default (`ALLOWED_ORIGINS`).

To change the click-through questions, edit [`backend/questions.py`](backend/questions.py) (ids, titles, options); the frontend renders whatever `/api/questions` returns.

## Run locally

```bash
uv sync && cp .env.example .env                       # add ANTHROPIC_API_KEY + TAVILY_API_KEY
uv run uvicorn main:app --reload --app-dir backend    # API on :8000
cd frontend && npm install && npm run dev             # site on :5173 (proxies /api to :8000)
```

## Deploy on Render

New → Blueprint → pick this repo. [`render.yaml`](render.yaml) creates two services:
- `unemployed-nyc-api` (Python web service, `rootDir: backend`). Enter `ANTHROPIC_API_KEY` and `TAVILY_API_KEY` when prompted.
- `unemployed-nyc-web` (static site, `rootDir: frontend`). `VITE_API_URL` points at the API service URL (change it in `render.yaml` if you rename the API).

Optional env on the API: `CLAUDE_MODEL` (default `claude-sonnet-5-5`), `ALLOWED_ORIGINS` (comma-separated, default `*`).

---

# Tavily Agent Starter

A minimal starter repo for building AI agents with live web access via [Tavily](https://tavily.com). 

Every example runs the same agent two ways: without web access, then with Tavily search and extract tools wired in. The whole point is to give you a clean base you can clone, run in two minutes, and fork into whatever you're building.

## Setup (10 minutes)

You need two keys and [uv](https://docs.astral.sh/uv/).

1. **Claude API key:** create one in the [Anthropic Console](https://console.anthropic.com/) → `ANTHROPIC_API_KEY`. At a Build Day, claim your event credits first with the link your host shares, then create the key in that same Console organization.
2. **Tavily API key:** sign up free at [app.tavily.com](https://app.tavily.com/) → `TAVILY_API_KEY`. At a Build Day, redeem the event code your host gives you for extra credits.
3. **Claude Code + the Tavily plugin** (optional, recommended): inside a Claude Code session run `/plugin install tavily --marketplace tavily-ai/skills`.
4. **Clone and install:**

   ```bash
   git clone https://github.com/lakshyaag-tavily/tavily-hackathon-starter
   cd tavily-hackathon-starter
   uv sync
   cp .env.example .env    # paste both keys
   ```

5. **Smoke test:** you should see a cited answer.

   ```bash
   uv run quickstart/claude.py "What shipped in AI this week?"
   ```

No Claude credits yet? One working key per team is enough: pair with a teammate and tell your host.

`quickstart/claude.py`, the Deep Agents script and the notebook all run on Claude with just those two keys. Prefer [Nebius Token Factory](https://tokenfactory.nebius.com/)? Add `NEBIUS_API_KEY` and use `quickstart/agent.py` (Nebius only) or `--provider nebius`.

## Where to start

| Folder / File | What's inside | Best for |
|---|---|---|
| [`quickstart/`](quickstart/) | Plain Python tool-calling loops using `anthropic` (`claude.py`) or `openai` on Nebius (`agent.py`) + `tavily-python` | Dropping into FastAPI, Slack/Discord bots, or custom scripts without an agent framework |
| [`langchain-deepagents/`](langchain-deepagents/) | Interactive Jupyter notebook (`tavily_agent.ipynb`) and CLI script (`agent.py`) built on [LangChain Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview) | Multi-step planning, sub-agents, and live walkthroughs |
| [`IDEAS.md`](IDEAS.md) | The Build Day challenge, three tracks with problem areas, and 6 API examples | Picking a track and scaffolding fast with your coding agent |

More to try once `.env` is ready:

```bash
# Claude + Tavily: the same question without web, then with Tavily
uv run quickstart/claude.py --compare

# LangChain Deep Agents on Claude (multi-step planning)
uv run langchain-deepagents/agent.py
uv run jupyter lab langchain-deepagents/tavily_agent.ipynb

# Nebius Token Factory + Tavily (needs NEBIUS_API_KEY)
uv run quickstart/agent.py --compare
```

## Using Tavily in your coding agent

This repo ships with [`.agents/skills/`](.agents/skills/), [`.mcp.json`](.mcp.json), [`AGENTS.md`](AGENTS.md), and [`CLAUDE.md`](CLAUDE.md), so coding agents already have Tavily SDK docs and MCP config when you open the project.

If you want Tavily set up globally across your coding agents (Claude Code, Cursor, Codex):

```bash
npx @tavily/cli init

# On a remote/SSH VM without a local browser (use SSH port forwarding or set TAVILY_API_KEY):
npx @tavily/cli init --no-browser
```

**Using Claude Code?** You can also install the official plugin directly inside a session to get the skills, hosted MCP server, and session hook together:

```text
/plugin install tavily --marketplace tavily-ai/skills
```

Or from the Anthropic marketplace: `claude plugin install tavily@claude-plugins-official`.

**Want just the skills (or ready-made workflows)?** Browse [skills.tavily.com](https://skills.tavily.com) or install from the CLI:

```bash
npx skills add tavily-ai/skills -y
npx skills add tavily-ai/official-workflows --skill tavily-competitor-analysis -y
```

## License

[MIT](LICENSE)
