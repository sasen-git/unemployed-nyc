# NYC Unemployed

**You're unemployed. What's next?** A few quick answers in, a real plan out: every benefit you qualify for in New York City, where to use it near you, and tools that do the paperwork with you.

**Final delivery (live):** https://unemployed-nyc-web.onrender.com/

[![NYC Unemployed home screen](docs/img/home.png)](https://unemployed-nyc-web.onrender.com/)

Built at the Tavily + Claude Build Day, December 12, 2026.

## The assignment

> Combine Claude's latest model and reasoning with Tavily's real-time web search, extraction and research to turn a local problem into a working solution.

| Track | Challenge area |
|---|---|
| **City Hall Decoded** ← this project | Helping residents deal with local government: permits, public meetings, who to call, local rules, services people don't know they qualify for |
| Main Street | Helping locals build a business: opening, knowing the market, finding customers, staying compliant |
| Ready for Anything | City-wide information on storms and heat, wildfire and smoke, outages, road closures, where to get help |

Each project is scored 1–5 on four criteria:

| Criterion | How NYC Unemployed answers it |
|---|---|
| Local impact | Built only for New York City: NYS Department of Labor, HRA, NY State of Health, Workforce1, by borough |
| It works | Deployed and live at the link above |
| Real Claude and Tavily | Tavily searches official sources live; Claude picks the questions, writes the plan and answers follow-ups |
| Demo clarity | One question on screen at a time, ending in a plan sorted into today, this week, this month |

## Why it matters

Losing a job in New York opens a dozen clocks at once: file for unemployment in your first week, replace health coverage within 60 days, keep rent paid. The help exists, but it is spread across city, state and federal agencies, each with its own site, phone line and form. People miss money they are owed because nobody tells them what they qualify for, or because they assume it isn't meant for them.

NYC Unemployed gets from "I just lost my job" to a complete, personal list as fast and simply as it can.

## How it works

```mermaid
flowchart TD
    A["<b>You</b><br/>5 one-tap questions<br/><i>how it ended · when · where · filed yet · borough</i>"]
    B["<b>Claude</b><br/>picks 2–4 follow-ups<br/>that would change your plan"]
    C["<b>Tavily</b><br/>live searches of official NY sources"]
    D["<b>Claude</b><br/>cross-checks, ranks,<br/>rewrites in plain language"]
    E["<b>Your plan</b><br/>Today · This week · This month<br/>with links and deadlines"]
    F["<b>Ask anything</b><br/>chat searches again:<br/>doctors, grocers, pantries near you"]
    G["<b>Toolkit</b><br/>dialer · form builder · estimator<br/>reminders · appeal draft"]
    A --> B --> C --> D --> E
    E --> F
    E --> G
    C -.- C1["Money & benefits"]
    C -.- C2["Health & housing"]
    C -.- C3["Work & rights"]
```

**Adaptive questions.** Everyone gets the same five taps. Claude then reads those answers and asks only the follow-ups that would change the outcome for that person, such as work authorization, severance, current health insurance, household income or dependents. Nobody fills in a long form to learn that most of it didn't apply to them.

**Live sources.** Rules and figures change often, so the plan is built from what Tavily finds on the day, restricted to official sites such as `dol.ny.gov`, `access.nyc.gov`, `nystateofhealth.ny.gov` and `nyc.gov`. Every step links to its source.

<details>
<summary>The full search map, as shown on the site's "How it works" page</summary>

![How it works: questions, Claude profile, Tavily searches across three columns, Claude ranking, next steps](docs/img/how-it-works.png)

</details>

## "But I have savings. Isn't this for people who need it more?"

Many people who normally earn a good salary hesitate to claim anything. For almost every program here, claiming is using the system the way it was designed, and it takes nothing from anyone else.

| Program | What it really is | Does my claim reduce someone else's? | Do my savings count? |
|---|---|---|---|
| **Unemployment Insurance** | Insurance your employers paid for on your wages. It is not means-tested. | No | No |
| **SNAP** (food) | A federal entitlement: everyone who qualifies is paid, with no cap and no waitlist. Up to $306 a month for one person. | No | Not for most NY households |
| **Medicaid / Essential Plan** (health) | Coverage open all year. Medicaid is an entitlement. | No | Not for working-age adults |
| **HEAP** (heat and utilities) | A fixed yearly grant that closes when the money runs out. | **It can.** This is the exception. | Only for the emergency benefit |

Three things follow from that table:

1. **It isn't a fixed pot.** Outside HEAP, your approval doesn't shrink anyone's benefit or move them down a list.
2. **Keeping your savings is the point.** New York dropped the savings test for most SNAP households so that a layoff doesn't force you to drain your emergency fund to buy groceries. A short job gap shouldn't become a housing crisis.
3. **The real cost is time and paperwork.** If you report your income and savings truthfully, the only question is whether the benefit is worth an application, an interview and some uploads. You can close the case the day your next paycheck starts.

Two honest limits. These programs still check **income**, and unemployment payments count as income, so not everyone qualifies for everything. And **immigration status** changes both eligibility and risk, which is why the app asks about it before recommending anything.

Sources, checked December 2026: [NYS DOL on who funds unemployment insurance](https://dol.ny.gov/bizserve/ui) · [OTDA SNAP](https://otda.ny.gov/programs/snap) · [USDA FY2027 SNAP allotments](https://www.fns.usda.gov/snap/allotment/cola) · [OTDA HEAP](https://otda.ny.gov/programs/heap/) · [NY State of Health](https://nystateofhealth.ny.gov). General information, not legal advice.

## Everything in one place

Knowing you qualify is half the job. The other half is using it and keeping it.

**Find where to use it.** The follow-up chat runs new Tavily searches on request: clinics and doctors that take your plan, grocers that accept SNAP, food pantries, Workforce1 centers and free career events in your borough.

**Let the toolkit do the labour.**

| Tool | What it takes off your plate |
|---|---|
| Dialer | One tap to the Department of Labor claims line or the certify-by-phone line |
| Form builder | Turns your answers into ready-to-paste fields for the state claim and flags what's missing |
| Estimator | Your likely weekly benefit from your best quarter's wages |
| Part-time check | What picking up a shift does to that week's benefit |
| Reminders | A weekly calendar event so you never miss certifying |
| Work search log | Tracks the three activities New York requires each week |
| Appeals | Drafts a hearing request from your answers if you are denied |
| Checklist | Everything to have on hand so you can file in one sitting |

<details>
<summary>See the toolkit</summary>

![The toolkit: eight small tools in a two-column grid](docs/img/toolkit.png)

</details>

## Who did what

**Sasen Efrem**
- Developed and pitched the concept and strategy
- Designed the structural workflow and the product design
- Built the front end

Built with teammates at the Build Day, including Tyler Welsh, in the shared team repo [`tylerwelsh/tavily-hackathon-starter`](https://github.com/tylerwelsh/tavily-hackathon-starter). That repo is a fork of Tavily's [hackathon starter](https://github.com/lakshyaag-tavily/tavily-hackathon-starter), and this one carries its full commit history. Code was written with Claude Code.

## In this repo

| Path | What it is |
|---|---|
| [`design/`](design/) | The original design artifact: HTML mockups, assets and reference images |
| [`frontend/`](frontend/) | React 19 + Vite site |
| [`backend/`](backend/) | FastAPI service calling Claude and Tavily |
| [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) | API reference, local run and Render deploy |
| [`docs/STARTER.md`](docs/STARTER.md) | The original Tavily starter kit README |

To open a design mockup, download the `design/` folder and open `NYC Unemployed.dc.html` in a browser.

---

Not affiliated with New York City or New York State. General information, not legal advice. [MIT licence](LICENSE).
