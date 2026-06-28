from rich.console import Console
from rich.panel import Panel
from rich.table import Table

console = Console()

import asyncio
import cognee
from datetime import datetime

import json
import os

LOG_FILE = "decisions_log.json"

def _load_log():
    if os.path.exists(LOG_FILE):
        with open(LOG_FILE, "r") as f:
            return json.load(f)
    return []

def _save_log(entries):
    with open(LOG_FILE, "w") as f:
        json.dump(entries, f, indent=2)

async def log_decision(summary: str, decision_id: str = None):
    """Save a new decision into memory."""
    if decision_id is None:
        decision_id = datetime.now().strftime("%Y%m%d%H%M%S")

    text = f"[Decision ID: {decision_id}] [Status: ACTIVE] [Logged: {datetime.now().isoformat()}] {summary}"

    await cognee.add(text)
    await cognee.cognify()

    console.print(f"[bold green]✔ Saved[/bold green] decision [bold]{decision_id}[/bold]: {summary}")
    entries = _load_log()
    entries.append({"id": decision_id, "summary": summary, "status": "ACTIVE"})
    _save_log(entries)
    return decision_id
    


async def ask_question(question: str):
    """Ask the memory a question and get a clean answer string back."""
    result = await cognee.search(question)

    # Cognee returns a list of dicts; pull out just the readable answer text
    answer_text = "No answer found."
    if result and isinstance(result, list) and len(result) > 0:
        first = result[0]
        if isinstance(first, dict) and "search_result" in first:
            answer_text = " ".join(first["search_result"])

    console.print(Panel(answer_text, title="🧠 Karma Answer", border_style="cyan"))
    return answer_text  # FIXED: return the cleaned string, not the raw result


async def supersede_decision(old_decision_id: str, new_summary: str):
    """Mark an old decision as replaced, and log the new one."""
    note = f"[Update] Decision {old_decision_id} has been SUPERSEDED. Reason: {new_summary}"
    await cognee.add(note)
    await cognee.cognify()

    console.print(f"[bold yellow]↻ Superseded[/bold yellow] decision [bold]{old_decision_id}[/bold]")
    console.print(f"  Reason: {new_summary}")
    entries = _load_log()
    for entry in entries:
        if entry["id"] == old_decision_id:
            entry["status"] = "SUPERSEDED"
            entry["reason"] = new_summary
    _save_log(entries)


def list_decisions():
    """Show all logged decisions in a table."""
    entries = _load_log()
    if not entries:
        console.print("[dim]No decisions logged yet.[/dim]")
        return

    table = Table(title="📋 Karma Decision Log")
    table.add_column("ID", style="cyan")
    table.add_column("Summary")
    table.add_column("Status", style="bold")

    for entry in entries:
        status = entry["status"]
        status_display = "[green]ACTIVE[/green]" if status == "ACTIVE" else "[yellow]SUPERSEDED[/yellow]"
        table.add_row(entry["id"], entry["summary"], status_display)

    console.print(table)

import subprocess

async def sync_from_git(repo_path: str, max_commits: int = 20):
    """Read recent git commit messages from a repo and log them as decisions."""

    try:
        result = subprocess.run(
            ["git", "-C", repo_path, "log", f"-{max_commits}", "--pretty=format:%H|||%ad|||%s", "--date=short"],
            capture_output=True,
            text=True,
            check=True
        )
    except subprocess.CalledProcessError as e:
        print(f"Error reading git history: {e}")
        return
    except FileNotFoundError:
        print("Git is not installed or not found on this system.")
        return

    lines = result.stdout.strip().split("\n")
    if not lines or lines == [""]:
        print("No commits found in this repository.")
        return

    print(f"Found {len(lines)} commits. Logging them into memory...\n")

    for line in lines:
        parts = line.split("|||")
        if len(parts) != 3:
            continue
        commit_hash, date, message = parts
        short_hash = commit_hash[:7]

        text = f"[Commit: {short_hash}] [Date: {date}] [Source: git] {message}"
        await cognee.add(text)

        # also save to the local log so it shows on the dashboard
        entries = _load_log()
        entries.append({"id": short_hash, "summary": message, "status": "ACTIVE"})
        _save_log(entries)

    await cognee.cognify()
    print(f"Synced {len(lines)} commits into memory.")