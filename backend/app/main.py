import json
import os
import re
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.app.services.ai_service import generate_text


# Load backend/.env
ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_FILE)


app = FastAPI(
    title="ContentCraft AI",
    description="AI-powered content writing platform",
    version="2.0.0",
)


# Allow local frontend and configured production origins
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    topic: str = Field(min_length=1, max_length=2000)

    content_type: Literal[
        "Blog Post",
        "Essay",
        "Social Media Post",
        "Product Description"
    ] = "Blog Post"

    tone: Literal[
        "Professional",
        "Friendly",
        "Persuasive",
        "Academic",
        "Creative"
    ] = "Professional"

    length: Literal[
        "Short",
        "Medium",
        "Long"
    ] = "Medium"

    audience: Literal[
        "Beginners",
        "Students",
        "Professionals",
        "General Readers"
    ] = "General Readers"


class SEOAnalyzeRequest(BaseModel):
    content: str = Field(min_length=1, max_length=30000)
    target_keyword: str = Field(default="", max_length=200)


def parse_seo_response(raw_response: str) -> dict:
    """Extract and validate a JSON object from an AI response."""
    if not isinstance(raw_response, str) or not raw_response.strip():
        raise ValueError("The AI provider returned an empty response.")

    cleaned = raw_response.strip()

    # Some local models include private reasoning tags or Markdown fences.
    cleaned = re.sub(r"<think>[\s\S]*?</think>", "", cleaned, flags=re.IGNORECASE).strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned).strip()

    decoder = json.JSONDecoder()
    result = None
    # Decode from the first opening brace. raw_decode safely stops at the end
    # of the JSON object, even if the model adds text before or after it.
    for match in re.finditer(r"\{", cleaned):
        try:
            candidate, _ = decoder.raw_decode(cleaned[match.start():])
            if isinstance(candidate, dict):
                result = candidate
                break
        except json.JSONDecodeError:
            continue

    if result is None:
        preview = cleaned[:500].replace("\n", " ")
        raise ValueError(f"No valid JSON object found. AI response preview: {preview!r}")

    required_fields = (
        "primary_keyword", "secondary_keywords", "meta_description",
        "seo_score", "suggestions", "optimized_content",
    )
    missing = [field for field in required_fields if field not in result]
    if missing:
        raise ValueError(f"The SEO response is missing fields: {', '.join(missing)}")

    # Be tolerant of numbers returned as strings or decimal values.
    try:
        score = int(float(result["seo_score"]))
    except (TypeError, ValueError):
        raise ValueError("seo_score must be a number between 0 and 100.")
    if not 0 <= score <= 100:
        raise ValueError("seo_score must be between 0 and 100.")

    primary = result["primary_keyword"]
    meta = result["meta_description"]
    optimized = result["optimized_content"]
    secondary = result["secondary_keywords"]
    suggestions = result["suggestions"]

    if not isinstance(primary, str) or not isinstance(meta, str) or not isinstance(optimized, str):
        raise ValueError("Primary keyword, meta description, and optimized content must be strings.")
    if isinstance(secondary, str):
        secondary = [item.strip() for item in secondary.split(",") if item.strip()]
    if isinstance(suggestions, str):
        suggestions = [suggestions]
    if not isinstance(secondary, list) or not all(isinstance(item, str) for item in secondary):
        raise ValueError("secondary_keywords must be a list of strings.")
    if not isinstance(suggestions, list) or not all(isinstance(item, str) for item in suggestions):
        raise ValueError("suggestions must be a list of strings.")

    return {
        "primary_keyword": primary,
        "secondary_keywords": secondary,
        "meta_description": meta,
        "seo_score": score,
        "suggestions": suggestions,
        "optimized_content": optimized,
    }


@app.get("/")
def home():
    return {
        "message": "Welcome to ContentCraft AI!",
        "version": "2.0.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "provider": os.getenv("AI_PROVIDER", "ollama"),
        "model": (
            os.getenv("OLLAMA_MODEL", "qwen3.5:4b")
            if os.getenv("AI_PROVIDER", "ollama").lower() == "ollama"
            else os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
        )
    }


@app.post("/api/generate")
def generate_content(request: GenerateRequest):

    if not request.topic.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide a topic."
        )

    word_counts = {
        "Short": "300-500 words",
        "Medium": "600-900 words",
        "Long": "1000-1500 words",
    }

    system_instruction = """
    You are ContentCraft AI, a professional content writing assistant.

    Create high-quality, original, engaging, well-structured content.
    Follow the user's requested content type, tone, length, and audience.
    Use appropriate headings and paragraphs.
    Avoid unnecessary repetition.
    Do not invent statistics, sources, or quotations.
    """

    user_prompt = f"""
    Create content using the following requirements:

    Topic: {request.topic}
    Content type: {request.content_type}
    Writing tone: {request.tone}
    Target length: {word_counts[request.length]}
    Target audience: {request.audience}

    Write the complete content now.
    """

    try:
        content = generate_text(
            system_instruction=system_instruction,
            user_prompt=user_prompt
        )

        return {
            "topic": request.topic,
            "content_type": request.content_type,
            "tone": request.tone,
            "length": request.length,
            "audience": request.audience,
            "content": content
        }

    except Exception as error:
        print(f"Content generation error: {type(error).__name__}: {error}")

        raise HTTPException(
            status_code=503,
            detail="AI service is currently unavailable. Please try again."
        )


@app.post("/api/seo-analyze")
def analyze_seo(request: SEOAnalyzeRequest):
    """Analyze content and return SEO recommendations and an optimized draft."""
    if not request.content.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide content to analyze."
        )

    system_instruction = """
    You are ContentCraft AI's professional SEO analyst and content optimizer.
    Analyze the supplied content using sound, reader-focused SEO practices.
    Do not invent search-volume data, ranking guarantees, statistics, or sources.
    Preserve the original meaning and factual claims when optimizing the content.
    Return only one valid JSON object. Do not include Markdown fences or commentary.
    The JSON must contain exactly these fields:
    {
      "primary_keyword": "string",
      "secondary_keywords": ["string"],
      "meta_description": "string, ideally 150-160 characters",
      "seo_score": 0,
      "suggestions": ["string"],
      "optimized_content": "string"
    }
    seo_score must be an integer from 0 to 100. Provide practical suggestions.
    """

    keyword_instruction = (
        request.target_keyword.strip()
        if request.target_keyword.strip()
        else "Identify the most appropriate primary keyword from the content."
    )

    user_prompt = f"""
    Analyze and optimize the following content for search engines and readers.

    Target keyword: {keyword_instruction}

    Content to analyze:
    ---
    {request.content.strip()}
    ---

    Return the JSON object using the exact required fields and types.
    """

    try:
        raw_response = generate_text(
            system_instruction=system_instruction,
            user_prompt=user_prompt
        )

        try:
            return parse_seo_response(raw_response)
        except ValueError as first_error:
            # Retry once with a focused JSON-only instruction. This helps smaller
            # local models that sometimes answer with prose instead of JSON.
            print(f"SEO first response was not valid JSON; retrying: {first_error}")
            retry_system_instruction = (
                "Return ONLY a valid JSON object. No explanation, no Markdown, "
                "no code fences, and no text outside the JSON. Use exactly these "
                "keys: primary_keyword (string), secondary_keywords (array of strings), "
                "meta_description (string), seo_score (integer 0-100), "
                "suggestions (array of strings), optimized_content (string)."
            )
            retry_prompt = (
                "Analyze this content for SEO. Target keyword: "
                f"{keyword_instruction}\n\nContent:\n{request.content.strip()}\n\n"
                "Return only the required JSON object."
            )
            retry_response = generate_text(
                system_instruction=retry_system_instruction,
                user_prompt=retry_prompt
            )
            try:
                return parse_seo_response(retry_response)
            except ValueError as retry_error:
                print(f"SEO retry validation error: {retry_error}")
                raise HTTPException(
                    status_code=502,
                    detail="The AI could not return a valid SEO analysis. Please try again."
                )

    except HTTPException:
        raise
    except Exception as error:
        print(f"SEO analysis error: {type(error).__name__}: {error}")
        raise HTTPException(
            status_code=503,
            detail="AI service is currently unavailable. Please try again."
        )
