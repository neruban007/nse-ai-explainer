import React, { useEffect, useState } from "react";
import { fetchStock, type StockResponse } from "./api";
import { StockChart } from "./components/StockChart";

const QUICK_PICKS = ["RELIANCE", "TCS", "INFY", "HDFCBANK"];

export default function App() {
  const [query, setQuery] = useState("RELIANCE");
  const [data, setData] = useState<StockResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStock = async (symbol: string) => {
    const trimmed = symbol.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchStock(trimmed);
      setData(result);
      setQuery(result.symbol);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to fetch stock data");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStock("RELIANCE");
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      loadStock(query);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 antialiased">
      {/* Top Bar Header */}
      <header className="border-b border-neutral-800 bg-neutral-900/60 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">
              NSE
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                NSE AI Stock &amp; News Explainer
              </h1>
              <p className="text-xs text-neutral-400">
                Official MCP Market Bhavcopy &bull; RSS News &bull; LLM Insights
              </p>
            </div>
          </div>

          {/* Search + Quick Picks */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter symbol (e.g. RELIANCE)"
                className="w-48 sm:w-56 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 uppercase tracking-wider"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium transition-colors"
              >
                {loading ? "Loading..." : "Search"}
              </button>
            </form>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {QUICK_PICKS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => loadStock(sym)}
                  className={`px-2.5 py-1 text-xs rounded-md font-mono transition-colors ${
                    data?.symbol === sym
                      ? "bg-neutral-800 text-emerald-400 border border-emerald-500/40"
                      : "bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800"
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl border border-red-900/60 bg-red-950/40 text-red-200 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => loadStock(query || "RELIANCE")}
              className="text-xs text-red-400 underline hover:text-red-300 ml-4"
            >
              Retry
            </button>
          </div>
        )}

        {/* Price Summary Banner */}
        {data && (
          <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-black tracking-wide text-white font-mono">
                {data.symbol}
              </span>
              <span className="text-xs text-neutral-400 uppercase tracking-wider">
                NSE EQ &bull; 3-Month View
              </span>
            </div>
            <div className="text-sm font-semibold text-neutral-200">
              {data.price_summary}
            </div>
          </div>
        )}

        {/* Loading Indicator */}
        {loading && !data && (
          <div className="flex h-96 items-center justify-center text-neutral-400">
            Fetching market data, RSS feed, and AI explanation...
          </div>
        )}

        {/* Main Dashboard Grid */}
        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Stock Chart (8 cols) */}
            <div className="lg:col-span-8 space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
                <span>OHLCV Candlestick Chart</span>
                <span>{data.candles.length} Trading Sessions</span>
              </div>
              <StockChart candles={data.candles} />
            </div>

            {/* Right: AI Summary + News (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* AI Plain-English Summary Card */}
              <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5 shadow-lg space-y-4">
                <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
                  <div className="h-6 w-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">
                    AI
                  </div>
                  <h2 className="text-base font-bold text-white tracking-tight">
                    AI Plain-English Summary
                  </h2>
                </div>

                <ul className="space-y-2.5 text-sm text-neutral-300">
                  {data.ai_summary && data.ai_summary.length > 0 ? (
                    data.ai_summary.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-emerald-400 font-bold text-xs mt-1 shrink-0">
                          &bull;
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-neutral-500">No summary available.</li>
                  )}
                </ul>

                {/* News Headlines List */}
                <div className="pt-4 border-t border-neutral-800/80 space-y-3">
                  <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    Recent Headlines
                  </h3>
                  <div className="space-y-2">
                    {data.news && data.news.length > 0 ? (
                      data.news.map((item, idx) => (
                        <a
                          key={idx}
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-2 rounded-lg hover:bg-neutral-800/50 transition-colors border border-transparent hover:border-neutral-800 group"
                        >
                          <p className="text-xs text-neutral-200 group-hover:text-emerald-400 line-clamp-2 leading-snug">
                            {item.title}
                          </p>
                          {item.published && (
                            <span className="text-[10px] text-neutral-500 mt-1 block">
                              {item.published}
                            </span>
                          )}
                        </a>
                      ))
                    ) : (
                      <p className="text-xs text-neutral-500">No news articles found.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
