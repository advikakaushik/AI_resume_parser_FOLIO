"""
Pydantic models describing the structured candidate profile.

These are intentionally generic — nothing here is tied to any one
candidate. Every field is optional or defaults to an empty list, because
a real resume will never populate all of them, and we must never invent
values for sections that are missing.
"""
from __future__ import annotations

from pydantic import BaseModel, Field


class Experience(BaseModel):
    company: str | None = None
    role: str | None = None
    duration: str | None = None
    description: str | None = None
    skills_used: list[str] = Field(default_factory=list)


class Project(BaseModel):
    name: str | None = None
    description: str | None = None
    tech_stack: list[str] = Field(default_factory=list)
    link: str | None = None


class CandidateProfile(BaseModel):
    """The full structured profile extracted from one resume."""

    name: str | None = None
    email: str | None = None
    phone: str | None = None
    professional_summary: str | None = None

    education: list[str] = Field(default_factory=list)
    technical_skills: list[str] = Field(default_factory=list)
    soft_skills: list[str] = Field(default_factory=list)

    projects: list[Project] = Field(default_factory=list)
    work_experience: list[Experience] = Field(default_factory=list)
    internships: list[Experience] = Field(default_factory=list)

    certifications: list[str] = Field(default_factory=list)
    achievements: list[str] = Field(default_factory=list)


# JSON schema handed to the LLM so it returns data shaped exactly like this.
CANDIDATE_PROFILE_SCHEMA = CandidateProfile.model_json_schema()
