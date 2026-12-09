
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ollama

app = FastAPI(
    title="ContentCraft AI",
    description="AI-powered content writing platform",
    version="1.0.0"
)

# Allow our React frontend to communicate with the backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL = "qwen3.5:4b"


class GenerateRequest(BaseModel):
    topic: str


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

    try:
        response = ollama.chat(
            model=MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are ContentCraft AI, a professional "
                        "content writing assistant. Write clear, "
                        "engaging, well-structured articles."
                    )
                },
                {
                    "role": "user",
                    "content": f"Write an article about: {request.topic}"
                }
            ]
        )

        return {
            "topic": request.topic,
            "content": response.message.content
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"AI service unavailable: {str(error)}"
        )
