import asyncio
import json
from typing import Any
from mcp import ClientSession
try:
    from mcp.client.streamable_http import streamablehttp_client
except ImportError:
    from mcp.client.streamable_http import streamable_http_client as streamablehttp_client

NSE_BHAVCOPY_URL = "https://mcp.nseindia.in/bhavcopy/cm/mcp"


async def get_stock_history(symbol: str, months: int = 3, end_date: str = "today") -> Any:
    async with streamablehttp_client(NSE_BHAVCOPY_URL, terminate_on_close=False) as (read_stream, write_stream, *_):
        async with ClientSession(read_stream, write_stream) as session:
            await session.initialize()
            result = await session.call_tool(
                "get_stock_history",
                arguments={
                    "symbol": symbol.upper(),
                    "months": months,
                    "endDate": end_date,
                },
            )
            if result.content:
                for item in result.content:
                    if hasattr(item, "text"):
                        try:
                            return json.loads(item.text)
                        except Exception:
                            return item.text
            return result

def get_price_summary(candles: list[dict]) -> str:
    if not candles:
        return "No price data available."

    latest = candles[-1]
    latest_close = float(latest.get("close") or latest.get("ltp") or 0.0)

    if len(candles) >= 2:
        prev = candles[-2]
        prev_close = float(prev.get("close") or latest.get("prevClose") or latest_close)
    else:
        prev_close = float(latest.get("prevClose") or latest_close)

    pct_change = ((latest_close - prev_close) / prev_close) * 100 if prev_close != 0 else 0.0
    return f"Closed at ₹{latest_close:,.2f} ({pct_change:+.2f}% vs previous close of ₹{prev_close:,.2f})"


if __name__ == "__main__":
    import sys
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    data = asyncio.run(get_stock_history("RELIANCE"))
    candles = data.get("data", []) if isinstance(data, dict) else data
    print("Price Summary:", get_price_summary(candles))
