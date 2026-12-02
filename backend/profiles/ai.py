"""AI-assisted bio drafting for nanny profiles.

Only non-sensitive public profile fields are sent to the model. Names, dates of
birth, contact details, coordinates and verification documents are never sent.
The result is a suggestion; the nanny must review and save it herself/themselves.
"""

import json
import urllib.request

from django.conf import settings

SYSTEM_PROMPT = (
    "You write short, warm, honest profile bios for childcare providers on a nanny marketplace. "
    "Write in the first person, 80 to 120 words, plain text, no headings or lists. "
    "Use only the facts provided. Do not invent qualifications, certifications, employers, "
    "ages of children, or personality claims. Do not promise or guarantee safety, quality or "
    "background checks. If the nanny supplied an existing bio, improve its clarity and tone "
    "while keeping its facts."
)


class AIUnavailable(Exception):
    """Raised when the AI feature is not configured or the provider call fails."""


def build_prompt(profile) -> str:
    skills = ", ".join(profile.skills.values_list("name", flat=True)) or "not listed"
    languages = ", ".join(profile.languages.values_list("name", flat=True)) or "not listed"
    lines = [
        f"Years of experience: {profile.experience_years}",
        f"Skills: {skills}",
        f"Languages: {languages}",
        f"Service area: {profile.service_area or 'not listed'}",
    ]
    if profile.bio.strip():
        lines.append(f"Existing bio to improve:\n{profile.bio.strip()[:1500]}")
    return "Write a bio using these facts:\n" + "\n".join(lines)


API_URL = "https://api.anthropic.com/v1/messages"


def _post_message(payload: dict) -> dict:
    request = urllib.request.Request(
        API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "content-type": "application/json",
            "x-api-key": settings.ANTHROPIC_API_KEY,
            "anthropic-version": "2023-06-01",
        },
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def draft_bio(profile) -> str:
    if not settings.ANTHROPIC_API_KEY:
        raise AIUnavailable("AI drafting is not configured.")
    payload = {
        "model": settings.AI_MODEL,
        "max_tokens": 400,
        "system": SYSTEM_PROMPT,
        "messages": [{"role": "user", "content": build_prompt(profile)}],
    }
    try:
        data = _post_message(payload)
        text = "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text").strip()
    except Exception as exc:  # provider/network errors must not leak details to users
        raise AIUnavailable("AI drafting is temporarily unavailable.") from exc
    if not text:
        raise AIUnavailable("AI drafting returned no text.")
    return text
