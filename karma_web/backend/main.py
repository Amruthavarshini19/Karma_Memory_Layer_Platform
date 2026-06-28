"""
Karma Web API
Wraps the existing memory.py functions (log/ask/supersede/sync) as HTTP endpoints.
Does NOT change any Cognee logic — same engine you already tested in the CLI.
"""

import logging
import warnings

warnings.filterwarnings("ignore", category=ResourceWarning)
logging.getLogger("cognee").setLevel(logging.ERROR)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

# Import your existing, already-tested functions directly.
# These files should sit in the same backend/ folder (copy memory.py here).
from memory import (
    log_decision,
    ask_question,
    supersede_decision,
    sync_from_git,
    _load_log,
)

app = FastAPI(title="Karma API")

# Allow the frontend (running on a different port/domain) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your real frontend URL before final submission
    allow_methods=["*"],
    allow_headers=["*"],
)


class LogRequest(BaseModel):
    summary: str


class AskRequest(BaseModel):
    question: str


class SupersedeRequest(BaseModel):
    decision_id: str
    reason: str


class SyncRequest(BaseModel):
    repo_path: str
    max_commits: Optional[int] = 20


@app.get("/api/decisions")
async def get_decisions():
    """Return every decision currently stored, for rendering the timeline/dashboard."""
    return {"decisions": _load_log()}


@app.post("/api/log")
async def api_log_decision(req: LogRequest):
    try:
        decision_id = await log_decision(req.summary)
        return {"id": decision_id, "summary": req.summary, "status": "ACTIVE"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ask")
async def api_ask_question(req: AskRequest):
    try:
        answer_text = await ask_question(req.question)
        return {"answer": answer_text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/supersede")
async def api_supersede(req: SupersedeRequest):
    try:
        await supersede_decision(req.decision_id, req.reason)
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/sync")
async def api_sync(req: SyncRequest):
    try:
        await sync_from_git(req.repo_path, req.max_commits)
        return {"decisions": _load_log()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health")
async def health():
    return {"status": "ok"}