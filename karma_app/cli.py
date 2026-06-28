from generate_dashboard import generate as generate_dashboard

import warnings
warnings.filterwarnings("ignore", category=ResourceWarning)

import logging
logging.getLogger("cognee").setLevel(logging.ERROR)

import asyncio
import sys
from memory import log_decision, ask_question, supersede_decision, sync_from_git, list_decisions


async def main():
    if len(sys.argv) < 2:
        print("Usage:")
        print('  python cli.py log "your decision text"')
        print('  python cli.py ask "your question"')
        print('  python cli.py supersede <decision_id> "reason"')
        return

    command = sys.argv[1]

    if command == "log":
        summary = sys.argv[2]
        await log_decision(summary)

    elif command == "ask":
        question = sys.argv[2]
        await ask_question(question)

    elif command == "supersede":
        decision_id = sys.argv[2]
        reason = sys.argv[3]
        await supersede_decision(decision_id, reason)

    elif command == "sync":
        repo_path = sys.argv[2] if len(sys.argv) > 2 else "."
        await sync_from_git(repo_path)

    elif command == "list":
        list_decisions()

    elif command == "dashboard":
        generate_dashboard()

    else:
        print(f"Unknown command: {command}")


if __name__ == "__main__":
    asyncio.run(main())