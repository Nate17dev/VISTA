"""The shapes VISTA accepts from the model. Anything that does not validate
is rejected as a bad response rather than patched up."""
import json
import re
from typing import Literal, Optional

from pydantic import BaseModel, Field, ValidationError, field_validator

from ..cvss import InvalidVector, normalize_vector

Level = Literal["low", "medium", "high"]


def _string_list(value, limit: int, length: int) -> list[str]:
    if isinstance(value, str):
        value = [value]
    if not isinstance(value, list):
        return []
    return [str(v).strip()[:length] for v in value if isinstance(v, (str, int, float)) and str(v).strip()][:limit]


class _Strict(BaseModel):
    model_config = {"extra": "ignore", "str_strip_whitespace": True}


class Analysis(_Strict):
    summary: str = Field(min_length=1, max_length=1200)
    technical_detail: str = Field(default="", max_length=4000)
    impact: str = Field(min_length=1, max_length=2000)
    likelihood: Level
    attack_scenario: str = Field(default="", max_length=2000)
    affected_component: str = Field(default="", max_length=300)
    cvss_vector: Optional[str] = None
    cvss_rationale: str = Field(default="", max_length=1500)
    confidence: Level
    false_positive_indicators: str = Field(default="", max_length=1500)
    references: list[str] = Field(default_factory=list, max_length=8)
    # Statements directly supported by the scanner data, kept apart from the
    # model's interpretation above.
    evidence_facts: list[str] = Field(default_factory=list, max_length=10)
    evidence_conclusive: bool = False
    risk_context: str = Field(default="", max_length=1500)
    recommended_mitigation: str = Field(default="", max_length=2000)
    verification_steps: list[str] = Field(default_factory=list, max_length=10)
    limitations: str = Field(default="", max_length=1500)

    @field_validator("evidence_facts", "verification_steps", mode="before")
    @classmethod
    def _strings(cls, value):
        return _string_list(value, 10, 500)

    @field_validator("cvss_vector", mode="before")
    @classmethod
    def _vector(cls, value):
        if value in (None, "", "null", "N/A"):
            return None
        try:
            return normalize_vector(value)
        except InvalidVector:
            # An unusable vector is dropped, not guessed at; the rest of the
            # analysis still stands.
            return None

    @field_validator("references", mode="before")
    @classmethod
    def _refs(cls, value):
        if not isinstance(value, list):
            return []
        return [str(v)[:300] for v in value if isinstance(v, str) and v.strip()][:8]


class Step(_Strict):
    title: str = Field(min_length=1, max_length=200)
    detail: str = Field(default="", max_length=2000)
    command: Optional[str] = Field(default=None, max_length=2000)


class RemediationPlan(_Strict):
    title: str = Field(min_length=1, max_length=200)
    explanation: str = Field(min_length=1, max_length=3000)
    steps: list[Step] = Field(min_length=1, max_length=12)
    config_snippet: Optional[str] = Field(default=None, max_length=4000)
    verification: str = Field(default="", max_length=1500)
    risk_of_change: str = Field(default="", max_length=1500)
    rollback: str = Field(default="", max_length=1500)
    estimated_effort: Literal["minutes", "hours", "days"] = "hours"
    requires_downtime: bool = False
    side_effects: str = Field(default="", max_length=1500)
    required_permissions: list[str] = Field(default_factory=list, max_length=10)
    prerequisites: list[str] = Field(default_factory=list, max_length=10)
    patch: Optional[str] = Field(default=None, max_length=20000)   # unified diff, for source-code fixes

    @field_validator("required_permissions", "prerequisites", mode="before")
    @classmethod
    def _strings(cls, value):
        return _string_list(value, 10, 300)

    @field_validator("patch", mode="before")
    @classmethod
    def _patch(cls, value):
        # Only something that looks like a unified diff is kept as a patch.
        if isinstance(value, str) and ("\n@@" in value or value.startswith(("---", "diff "))):
            return value
        return None


class BadModelOutput(ValueError):
    pass


_FENCE = re.compile(r"```(?:json)?\s*(.*?)```", re.S)


def extract_json(text: str) -> dict:
    """Models wrap JSON in prose or code fences often enough that the first
    complete object is taken - but only an object that parses."""
    fenced = _FENCE.search(text)
    candidate = fenced.group(1) if fenced else text
    start = candidate.find("{")
    end = candidate.rfind("}")
    if start == -1 or end <= start:
        raise BadModelOutput("no JSON object in the model response")
    try:
        value = json.loads(candidate[start:end + 1])
    except json.JSONDecodeError as exc:
        raise BadModelOutput("the model response was not valid JSON") from exc
    if not isinstance(value, dict):
        raise BadModelOutput("the model response was not a JSON object")
    return value


def parse(model_cls, text: str):
    try:
        return model_cls.model_validate(extract_json(text))
    except ValidationError as exc:
        fields = sorted({".".join(str(p) for p in e["loc"]) for e in exc.errors()})[:5]
        raise BadModelOutput(f"the model response was missing or had invalid fields: {', '.join(fields)}") from exc
