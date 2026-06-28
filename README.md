# Karma — A Decision Memory Layer for AI Coding Agents

## The problem

AI coding agents and developers forget **why** decisions were made the moment a session ends. Six weeks later, someone asks "why did we choose Redis over a Postgres cache?" — and the answer is buried in a closed chat thread, a Slack message no one can find, or nowhere at all. Code comments capture *what*, git commits capture *what changed*, but almost nothing captures *why*, the alternatives considered, or what happened when that decision was later reversed.

**Karma** builds a persistent, queryable memory of engineering decisions — using Cognee's graph + vector memory layer — so the reasoning behind a decision survives long after the conversation that produced it.

## What it does

Karma is available two ways, both backed by the exact same Cognee engine:

- **A web app** — Ask, log, sync, and track decisions from a live dashboard
- **A CLI** — the same four operations, scriptable from the terminal

Action
What it does

**Log**
Record a new engineering decision into memory

**Ask**
Ask a natural-language question and get a reasoned answer pulled from the graph

**Supersede**
Mark a decision as replaced, with the reason why — without deleting the original

**Sync**
Auto-ingest a git repo's commit history as decisions, no manual entry required

## How it maps to Cognee

This is the core of the project — every Karma action is a thin, deliberate wrapper around Cognee's memory lifecycle:

Karma action
Cognee operation(s)
Why it matters here

Log
`cognee.add()` + `cognee.cognify()`
Ingests raw decision text and builds it into the knowledge graph — nodes for entities like technologies, dates, and decision IDs; edges for the relationships between them

Ask
`cognee.search()`
Routes the question through both vector similarity (meaning-based match) and graph traversal (relationship-based reasoning), so answers can connect facts that aren't textually similar but are causally linked

Sync
`cognee.add()` (batched) + `cognee.cognify()` (once)
Pulls real commit messages via `git log`, tags each with its commit hash, date, and source, then builds them all into the graph in a single pass

Supersede
`cognee.add()` with explicit status framing
Rather than deleting old decisions and losing the reasoning trail, Karma adds an explicit "superseded" relationship. This lets Ask reason about *both* the original decision and its replacement, and explain the change — not just answer with stale information

The supersede pattern is the project's central bet: most naive memory systems either keep stale facts forever or delete them outright. Karma keeps the full history while making sure queries always reflect the *current* truth. Verified in testing — asking "is Redis still being used?" after marking that decision superseded correctly returns that Redis was replaced, along with the real reason, reasoned live from the graph rather than read off a flat status field.

## Architecture

```
┌──────────────────┐        ┌──────────────────┐        ┌─────────────────────┐
│   Web frontend     │──────▶│   FastAPI backend  │──────▶│   memory.py          │
│  (React + Tailwind) │ HTTP │  (main.py)          │       │  log / ask / sync /   │
│                     │       │  /api/log, /ask,    │       │  supersede            │
│                     │       │  /sync, /supersede   │       │                       │
└──────────────────┘        └──────────────────┘        └──────────┬──────────┘
                                                                       │
        ┌──────────────────────────────────────────────────────────┘
        ▼
┌─────────────────────┐
│     Cognee Engine     │
│   add → cognify        │
│   → search             │
└──────────┬────────────┘
           │
  ┌────────┼────────────────────┐
  ▼                  ▼                   ▼
┌───────────┐  ┌──────────────┐  ┌───────────────┐
│ Vector Store│  │  Graph Store  │  │ Relational Store│
│  (LanceDB)  │  │ (Ladybug/Kuzu)│  │   (SQLite)       │
│  semantic    │  │   entity       │  │  metadata/state   │
│  search      │  │  relationships │  │                    │
└───────────┘  └──────────────┘  └───────────────┘
```

A standalone CLI (`cli.py`) calls the same `memory.py` functions directly, with no server in between — useful for quick local testing or scripted use.

- **LLM reasoning:** Groq (`llama-3.3-70b-versatile`) — chosen for full reasoning depth on questions involving superseded decisions, at the cost of a few seconds per query
- **Embeddings:** local via `fastembed` (`all-MiniLM-L6-v2`) — no API key or cost
- **Storage:** Cognee's default file-based stack (LanceDB for vectors, Ladybug/Kuzu for the graph, SQLite for relational metadata) — fully self-hosted, no external services required

## Project structure

```
karma/
├── karma_app/              # Standalone CLI
│   ├── cli.py
│   ├── memory.py
│   └── generate_dashboard.py
└── karma_web/                # Web app
    ├── backend/               # FastAPI server wrapping memory.py
    │   ├── main.py
    │   └── memory.py
    └── frontend/              # React + Tailwind UI
        └── src/App.jsx
```

## Setup

### Backend

```
cd karma_web/backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

pip install cognee
pip install "cognee[fastembed]"
pip install fastapi "uvicorn[standard]"
```

Create a `.env` file in `karma_web/backend`:

```
LLM_PROVIDER=custom
LLM_MODEL=groq/llama-3.3-70b-versatile
LLM_API_KEY=your-groq-key-here
LLM_ENDPOINT=https://api.groq.com/openai/v1

EMBEDDING_PROVIDER=fastembed
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

SYSTEM_ROOT_DIRECTORY=./cognee_data/system
DATA_ROOT_DIRECTORY=./cognee_data/data

CACHING=false
```

Run it:

```
uvicorn main:app --reload --port 8000
```

### Frontend

```
cd karma_web/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Usage

**Web:** open the app, then:

- Type a question into **Ask Karma** for a reasoned answer
- Use **Log a decision** to manually record reasoning behind a choice
- Use **Sync a repo** to pull a project's git history straight into memory
- On any active decision in the timeline, click **Mark superseded** to record that it was replaced, and why

**CLI (equivalent operations):**

```
python cli.py sync "/path/to/your/repo"
python cli.py log "We chose Redis over Postgres cache because reads are 10x more frequent than writes"
python cli.py ask "why did we choose Redis?"
python cli.py supersede <decision-id> "We moved off Redis to simplify infrastructure"
python cli.py ask "is Redis still being used?"
```

## Known behavior worth knowing

- **Caching:** Cognee caches search results by session. Asking the *exact same* question twice may return a cached answer even after new data has been added. Set `CACHING=false` in `.env` for guaranteed-fresh answers on every query (recommended for demos).
- **Model choice:** Smaller/faster Groq models (e.g. `llama-3.1-8b-instant`) answer faster but give noticeably shallower reasoning on multi-step questions like "what happened to a superseded decision and why." `llama-3.3-70b-versatile` is used by default for that reason.


## What's next

- Decision detail view — click into a decision to see its full supersede chain
- Automatic PR description ingestion alongside commit messages
- VS Code extension for inline "why was this written?" queries
