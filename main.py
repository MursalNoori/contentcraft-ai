
import ollama

MODEL = "qwen3.5:4b"


def ask_ai(question: str) -> str:
    """Send a question to our local AI model."""

    response = ollama.chat(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": "You are a helpful AI assistant. Explain things clearly."
            },
            {
                "role": "user",
                "content": question
            }
        ]
    )

    return response.message.content


def main():
    print("=" * 50)
    print("MY FIRST LOCAL AI APPLICATION")
    print("=" * 50)

    question = input("\nAsk your AI something: ")

    print("\nAI is thinking...\n")

    answer = ask_ai(question)

    print("AI RESPONSE:")
    print("-" * 50)
    print(answer)


if __name__ == "__main__":
    main()
