import json
import os
import time
from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

client = OpenAI(
    base_url=os.getenv("LLM_BASE_URL"),
    api_key=os.getenv("LLM_API_KEY"),
    timeout=10.0,
) if os.getenv("LLM_API_KEY") else None


def explain_stock(symbol: str, price_summary: str, headlines: list[str]) -> list[str]:
    if client is None:
        return []
    news = " | ".join(headlines[:5]) if headlines else "No recent news."

    response = client.chat.completions.create(
        model=os.getenv("LLM_MODEL", "auto:fast"),
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": 'Return JSON {"bullets": ["...", "...", "..."]} with 3 short plain-English bullets explaining the NSE stock move.',
            },
            {
                "role": "user",
                "content": f"{symbol}: {price_summary}. Headlines: {news}",
            },
        ],
        temperature=0.3,
        max_tokens=150,
        extra_body={"reasoning_effort": "none"},
    )

    data = json.loads(response.choices[0].message.content or "{}")
    bullets = data.get("bullets", [])
    return [str(b) for b in bullets[:3]] if isinstance(bullets, list) else []


if __name__ == "__main__":
    start = time.time()
    dummy_summary = "RELIANCE gained 2.19% over 3 months, last close 1344.8."
    dummy_news = [
        "Bell-ringing ceremony marks stock market debut of Jio Platforms Limited",
        "Reliance Industries to host investor meetings at Morgan Stanley Summit",
    ]
    print(explain_stock("RELIANCE", dummy_summary, dummy_news))