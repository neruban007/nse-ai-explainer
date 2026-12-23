import os
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

try:
    from backend.market import get_price_summary, get_stock_history
    from backend.news import fetch_news
    from backend.llm import explain_stock
except ImportError:
    from market import get_price_summary, get_stock_history
    from news import fetch_news
    from llm import explain_stock

app = FastAPI()
origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
if origin := os.getenv("FRONTEND_ORIGIN"):
    origins.append(origin.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.get("/")
def health_check():
    return {"status": "ok"}


@app.get("/api/stock/{symbol}")
async def get_stock(symbol: str):
    sym = symbol.strip().upper()
    try:
        market_data = await get_stock_history(sym)
        if isinstance(market_data, dict) and "error" in market_data:
            raise HTTPException(
                status_code=404,
                detail=market_data.get("error", f"Symbol not found: {sym}"),
            )

        candles = market_data.get("data", []) if isinstance(market_data, dict) else market_data
        price_summary = get_price_summary(candles)
        news = await asyncio.to_thread(fetch_news, sym)
        news_titles = [n.get("title", "") for n in news if isinstance(n, dict) and n.get("title")]

        try:
            ai_summary = await asyncio.to_thread(explain_stock, sym, price_summary, news_titles)
            if not ai_summary:
                ai_summary = [
                    "AI explanation currently unavailable.",
                    "Please review the price summary and recent news headlines above.",
                    "Check back shortly for updated analysis."
                ]
        except Exception:
            ai_summary = [
                "AI explanation temporarily unavailable.",
                "Market data and recent news headlines remain active above.",
                "Unable to reach the LLM service at this moment."
            ]

        return {
            "symbol": sym,
            "price_summary": price_summary,
            "candles": candles,
            "news": news,
            "ai_summary": ai_summary,
        }
    except HTTPException:
        raise
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

