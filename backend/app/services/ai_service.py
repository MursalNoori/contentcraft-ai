
import os

import ollama
from google import genai
from google.genai import types


def generate_text(system_instruction: str, user_prompt: str) -> str:
    """Generate text using the configured AI provider."""

    provider = os.getenv("AI_PROVIDER", "ollama").lower()

    if provider == "ollama":
        model = os.getenv("OLLAMA_MODEL", "qwen3.5:4b")

        response = ollama.chat(
            model=model,
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": user_prompt},
            ],
        )

        return response.message.content

    if provider == "gemini":
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured.")

        model = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(
            model=model,
            contents=user_prompt,
            config=types.GenerateContentConfig(
    system_instruction=system_instruction,
    max_output_tokens=4096,
),
        )

        if not response.text:
            raise RuntimeError("The AI provider returned an empty response.")

        return response.text

    raise ValueError(
        f"Unsupported AI_PROVIDER: {provider}. "
        "Choose 'ollama' or 'gemini'."
    )
