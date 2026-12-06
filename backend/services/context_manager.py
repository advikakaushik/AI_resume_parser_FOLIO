"""In-memory session store.

Each uploaded resume gets its own session: a fresh session_id, its own
candidate profile, and its own conversation history. Nothing is shared
between sessions, so switching resumes can never mix information — a new
upload always creates a brand-new session rather than overwriting one in
place.

This is intentionally simple (a process-local dict) because the project
scope is a semester demo, not a multi-user production service. It is not
persisted across server restarts, and there is no cross-process sharing —
documented as a known limitation in the README.
"""
from __future__ import annotations

import time
import uuid
from dataclasses import dataclass, field

from schemas.resume import CandidateProfile

MAX_HISTORY_MESSAGES = 6  # last 3 user+assistant turns kept for follow-ups


@dataclass
class Session:
    session_id: str
    profile: CandidateProfile
    history: list[dict] = field(default_factory=list)
    created_at: float = field(default_factory=time.time)

    def add_turn(self, question: str, answer: str) -> None:
        self.history.append({"role": "user", "content": question})
        self.history.append({"role": "assistant", "content": answer})
        # keep only the most recent turns so the prompt stays small
        self.history = self.history[-MAX_HISTORY_MESSAGES:]


class SessionStore:
    def __init__(self) -> None:
        self._sessions: dict[str, Session] = {}

    def create_session(self, profile: CandidateProfile) -> Session:
        session_id = str(uuid.uuid4())
        session = Session(session_id=session_id, profile=profile)
        self._sessions[session_id] = session
        return session

    def get(self, session_id: str) -> Session | None:
        return self._sessions.get(session_id)

    def clear(self, session_id: str) -> None:
        """Clear conversation history for a session (keeps the profile)."""
        session = self._sessions.get(session_id)
        if session:
            session.history = []

    def delete(self, session_id: str) -> None:
        self._sessions.pop(session_id, None)


# a single process-wide store, imported by the route handlers
session_store = SessionStore()
