import urllib.parse
from typing import Any
import feedparser


def fetch_news(symbol: str) -> list[dict[str, str]]:
    encoded_symbol = urllib.parse.quote_plus(symbol.strip())
    url = f"https://news.google.com/rss/search?q={encoded_symbol}+NSE+stock&hl=en-IN&gl=IN&ceid=IN:en"
    feed = feedparser.parse(url)

    news_items: list[dict[str, str]] = []
    for entry in feed.entries[:5]:
        news_items.append({
            "title": getattr(entry, "title", ""),
            "link": getattr(entry, "link", ""),
            "published": getattr(entry, "published", ""),
        })

    return news_items


if __name__ == "__main__":
    items = fetch_news("RELIANCE")
    print(items)
