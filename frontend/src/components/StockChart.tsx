import React, { useEffect, useRef } from "react";
import { createChart, CandlestickSeries, ColorType } from "lightweight-charts";
import type { Candle } from "../api";

interface StockChartProps {
  candles: Candle[];
}

export const StockChart: React.FC<StockChartProps> = ({ candles }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const container = chartContainerRef.current;

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: "#0a0a0a" },
        textColor: "#a3a3a3",
      },
      grid: {
        vertLines: { color: "#262626" },
        horzLines: { color: "#262626" },
      },
      rightPriceScale: {
        borderColor: "#262626",
      },
      timeScale: {
        borderColor: "#262626",
      },
      width: container.clientWidth,
      height: 420,
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    // Process, dedup, and sort data chronologically
    const uniqueMap = new Map<string, { time: string; open: number; high: number; low: number; close: number }>();
    for (const c of candles) {
      if (c && c.date && typeof c.open === "number") {
        uniqueMap.set(c.date, {
          time: c.date,
          open: Number(c.open),
          high: Number(c.high),
          low: Number(c.low),
          close: Number(c.close),
        });
      }
    }

    const sortedData = Array.from(uniqueMap.values()).sort((a, b) =>
      a.time > b.time ? 1 : a.time < b.time ? -1 : 0
    );

    if (sortedData.length > 0) {
      candlestickSeries.setData(sortedData);
      chart.timeScale().fitContent();
    }

    const handleResize = () => {
      if (container) {
        chart.applyOptions({ width: container.clientWidth });
      }
    };

    const resizeObserver = new ResizeObserver((entries) => {
      if (entries[0] && entries[0].contentRect) {
        chart.applyOptions({ width: entries[0].contentRect.width });
      }
    });

    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [candles]);

  if (!candles || candles.length === 0) {
    return (
      <div className="flex h-[420px] w-full items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900/40 text-neutral-400">
        No candlestick chart data available
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 p-2 shadow-lg">
      <div ref={chartContainerRef} className="w-full h-[420px]" />
    </div>
  );
};

export default StockChart;
