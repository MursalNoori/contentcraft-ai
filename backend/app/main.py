
from typing import Literal

import ollama
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="ContentCraft AI",
    description="AI-powered content writing platform",
    version="1.1.0"
)

# Allow the React frontend to communicate with the backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL = "qwen3.5:4b"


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


@app.get("/")
def home():
    return {"message": "Welcome to ContentCraft AI!"}


@app.get("/health")
def health():
    return {"status": "healthy", "model": MODEL}


@app.post("/api/generate")
def generate_content(request: GenerateRequest):

    if not request.topic.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide a topic."
        )

    length_instructions = {
        "Short": "Write approximately 300-500 words.",
        "Medium": "Write approximately 600-900 words.",
        "Long": "Write approximately 1000-1500 words."
    }

    system_prompt = f"""
You are ContentCraft AI, a professional content writing assistant.

Create high-quality content using these requirements:

Content type: {request.content_type}
Writing tone: {request.tone}
Target audience: {request.audience}
Content length: {request.length}

Writing instructions:
- {length_instructions[request.length]}
- Make the content clear, engaging, and well-structured.
- Use headings and paragraphs where appropriate.
- Adapt vocabulary and explanations to the target audience.
- Follow the selected content type and writing tone.
- Avoid unnecessary repetition.
- Return the finished content directly.
"""

    user_prompt = (
        f"Create {request.content_type.lower()} content about "
        f"the following topic:\n\n{request.topic}"
    )

    try:
        response = ollama.chat(
            model=MODEL,
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ]
        )

        return {
            "topic": request.topic,
            "content_type": request.content_type,
            "tone": request.tone,
            "length": request.length,
            "audience": request.audience,
            "content": response.message.content
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"AI service unavailable: {str(error)}"
        )
