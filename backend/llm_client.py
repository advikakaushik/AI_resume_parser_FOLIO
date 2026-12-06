"""Single place that builds the Groq client, so the API key only ever
lives in one spot and is read from the environment, never hardcoded."""
from __future__ import annotations

import os

from groq import Groq

_client: Groq | None = None
_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")


def get_client_and_model() -> tuple[Groq, str]:
    global _client
    if _client is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise RuntimeError(
                "GROQ_API_KEY is not set. Copy .env.example to .env and add your key."
            )
        _client = Groq(api_key=api_key)
    return _client, _model
