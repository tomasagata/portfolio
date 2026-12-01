"""Shapes for the fit check.

The first group is what the LLM must return (enforced with structured output). The second group
is what the API returns; the field names follow the frontend types in content/fit.ts.
"""

from typing import Literal

from pydantic import BaseModel, Field

FitStatus = Literal["matched", "adjacent", "gap"]

# --- LLM output --------------------------------------------------------------------------


class ExtractedRequirement(BaseModel):
    text: str = Field(description="One skill or experience, as a short phrase (max ~12 words)")
    priority: Literal["must", "nice"] = Field(
        description="'nice' if the posting calls it a plus, preferred or bonus; otherwise 'must'"
    )


class JobPosting(BaseModel):
    role: str = Field(description="Role title as written, or a short inferred title")
    company: str = Field(description="Company name, or 'Unknown'")
    requirements: list[ExtractedRequirement] = Field(description="5 to 12 requirements")


class Grade(BaseModel):
    requirement: int = Field(description="Number of the requirement being graded")
    status: FitStatus
    detail: str = Field(description="One sentence, max 30 words")
    evidence_ids: list[str] = Field(description="Ids of the evidence items that support this")


class FitAssessment(BaseModel):
    grades: list[Grade]
    resume_summary: str = Field(
        description="2-3 sentences for the top of a resume aimed at this role, "
        "using only facts from the evidence"
    )


# --- API output --------------------------------------------------------------------------


class Evidence(BaseModel):
    id: str
    kind: str
    text: str


class RequirementResult(BaseModel):
    req: str
    priority: Literal["must", "nice"]
    status: FitStatus
    detail: str
    evidence: list[Evidence]


class ResumeRole(BaseModel):
    title: str
    company: str
    start: str  # YYYY-MM
    end: str | None  # YYYY-MM, or None for a current role
    duration: str  # "1 year 9 months", as of when the report was made
    bullets: list[str]


class ResumeApp(BaseModel):
    name: str
    url: str
    shows: list[str]


class ResumeSkillGroup(BaseModel):
    label: str
    items: list[str]


class ResumeEducation(BaseModel):
    degree: str
    school: str
    start: str
    end: str


class TailoredResume(BaseModel):
    """Everything the share page and PDF show, frozen with the report."""

    headline: str
    city: str
    summary: str
    relevant: list[ResumeRole]
    earlier: list[ResumeRole]
    skills: list[str]  # tools from the relevant roles, most relevant role first
    skill_groups: list[ResumeSkillGroup]
    education: list[ResumeEducation]
    languages: list[str]
    apps: list[ResumeApp]


class FitReport(BaseModel):
    role: str
    company: str
    headline: str
    counts: dict[FitStatus, int]
    requirements: list[RequirementResult]
    resume: TailoredResume
