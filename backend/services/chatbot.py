"""Grounded, streaming question answering over a candidate profile."""
from __future__ import annotations

from collections.abc import Iterator

from prompts.system_prompts import CHAT_SYSTEM_PROMPT
from schemas.resume import CandidateProfile

REFUSAL = "I don't have enough information in the uploaded resume to answer that."


def build_messages(
    profile: CandidateProfile, history: list[dict], question: str
) -> list[dict]:
    system_prompt = CHAT_SYSTEM_PROMPT.format(
        profile_json=profile.model_dump_json(indent=2)
    )
    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history)
    messages.append({"role": "user", "content": question})
    return messages


def stream_answer(
    client, model: str, profile: CandidateProfile, history: list[dict], question: str
) -> Iterator[str]:
    """Yield the answer text incrementally as it streams from the LLM."""
    messages = build_messages(profile, history, question)

    stream = client.chat.completions.create(
        model=model,
        messages=messages,
        stream=True,
        temperature=0.2,
    )
    for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta
