export interface Candle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ltp?: number;
  prevClose?: number;
  symbol?: string;
  series?: string;
  totalTradedValue?: number;
}

export interface NewsItem {
  title: string;
  link: string;
  published: string;
}

export interface StockResponse {
  symbol: string;
  price_summary: string;
  candles: Candle[];
  news: NewsItem[];
  ai_summary: string[];
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://127.0.0.1:8000" : "")).replace(/\/+$/, "");

export async function fetchStock(symbol: string): Promise<StockResponse> {
  const cleanSymbol = symbol.trim().toUpperCase();
  const response = await fetch(`${API_BASE_URL}/api/stock/${encodeURIComponent(cleanSymbol)}`);

  if (!response.ok) {
    let errorDetail = `Failed to fetch stock data (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson.detail) {
        errorDetail = errJson.detail;
      }
    } catch {
      // Ignore JSON parse errors for non-JSON error bodies
    }
    throw new Error(errorDetail);
  }

  return response.json();
}
