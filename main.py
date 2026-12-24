
import os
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


class EditContentRequest(BaseModel):
    content: str = Field(min_length=1, max_length=30000)

    action: Literal[
        "rewrite",
        "expand",
        "shorten",
        "grammar"
    ]


@app.get("/")
def home():
    return {
        "message": "Welcome to ContentCraft AI!",
        "version": "2.0.0"
    }


@app.get("/health")
def health():
    provider = os.getenv("AI_PROVIDER", "ollama").lower()

    return {
        "status": "healthy",
        "provider": provider,
        "model": (
            os.getenv("OLLAMA_MODEL", "qwen3.5:4b")
            if provider == "ollama"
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
        print(
            f"Content generation error: "
            f"{type(error).__name__}: {error}"
        )

        raise HTTPException(
            status_code=503,
            detail="AI service is currently unavailable. Please try again."
        )


@app.post("/api/edit-content")
def edit_content(request: EditContentRequest):

    if not request.content.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide content to edit."
        )

    instructions = {
        "rewrite": """
            Rewrite the provided content using different wording.
            Improve clarity, flow, and readability.
            Preserve the original meaning and important information.
        """,

        "expand": """
            Expand the provided content with useful explanations,
            relevant details, and stronger supporting points.
            Preserve the original meaning and writing style.
            Avoid unnecessary repetition and invented facts.
        """,

        "shorten": """
            Shorten the provided content.
            Remove unnecessary words and repetition.
            Preserve the main ideas, important details, and original meaning.
        """,

        "grammar": """
            Correct grammar, spelling, punctuation, and sentence structure.
            Improve readability while preserving the original meaning,
            tone, and overall content.
            Do not add unrelated information.
        """
    }

    system_instruction = """
    You are ContentCraft AI, a professional writing and editing assistant.

    Follow the requested editing instructions carefully.
    Return only the edited content.
    Do not include an introduction, explanation, or commentary.
    Preserve useful headings and formatting where possible.
    """

    user_prompt = f"""
    Editing action: {request.action}

    Instructions:
    {instructions[request.action]}

    Original content:
    {request.content}

    Return the edited version now.
    """

    try:
        edited_content = generate_text(
            system_instruction=system_instruction,
            user_prompt=user_prompt
        )

        if not edited_content.strip():
            raise RuntimeError("The AI provider returned empty edited content.")

        return {
            "action": request.action,
            "content": edited_content
        }

    except Exception as error:
        print(
            f"Content editing error: "
            f"{type(error).__name__}: {error}"
        )

        raise HTTPException(
            status_code=503,
            detail="AI editing service is currently unavailable. Please try again."
        )
