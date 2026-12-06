"""Turn raw resume text into a validated CandidateProfile using the LLM."""
from __future__ import annotations

import json

from pydantic import ValidationError

from prompts.system_prompts import PROFILE_EXTRACTION_PROMPT
from schemas.resume import CANDIDATE_PROFILE_SCHEMA, CandidateProfile


class ProfileExtractionError(Exception):
    """Raised when the LLM's output can't be parsed into a CandidateProfile."""


def extract_profile(resume_text: str, client, model: str) -> CandidateProfile:
    system_prompt = PROFILE_EXTRACTION_PROMPT.format(
        schema=json.dumps(CANDIDATE_PROFILE_SCHEMA)
    )
    user_prompt = f"Parse the following resume:\n\n{resume_text}"

    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
           temperature=0,
           max_tokens=4096,
    )

    raw_output = response.choices[0].message.content
    try:
        data = json.loads(raw_output)
    except json.JSONDecodeError as exc:
        raise ProfileExtractionError(
            "The model did not return valid JSON for this resume."
        ) from exc

    try:
        return CandidateProfile(**data)
    except ValidationError as exc:
        raise ProfileExtractionError(
            f"Extracted data did not match the expected profile shape: {exc}"
        ) from exc
