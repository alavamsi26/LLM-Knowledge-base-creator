"use client";

import { useEffect, useMemo, useState, useCallback } from 'react';
import { marked } from 'marked';
import { motion, AnimatePresence } from 'framer-motion';
import InteractiveChart from './InteractiveChart';
import SentimentFilter from './SentimentFilter';
import ChatWidget from './ChatWidget';
import { getMarketData, filterBysentiment, chartData, mockMarketData } from '@/lib/marketData';
import type { MarketSignal } from '@/lib/marketData';

type WikiPageItem = {
  page: string;
  type: 'concept' | 'entity' | 'summary' | 'synthesis';
  category: 'Concepts' | 'Entities' | 'Summaries' | 'Syntheses';
  tags?: string;
  topics?: string;
  compared?: string;
  updated?: string;
  created?: string;
};

type WikiCounts = {
  total: number;
  pages: number;
  notes: number;
  concepts: number;
  entities: number;
  summaries: number;
  syntheses: number;
};

type WikiIndexResponse = {
  pageIndex: WikiPageItem[];
  counts: WikiCounts;
};

const CATEGORIES = ['Concepts', 'Entities', 'Summaries', 'Syntheses'] as const;

const CATEGORY_COLORS = {
  Concepts: { pill: 'bg-violet-500/15 text-violet-300 border-violet-500/25', dot: 'bg-violet-400' },
  Entities: { pill: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25', dot: 'bg-cyan-400' },
  Summaries: { pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25', dot: 'bg-emerald-400' },
  Syntheses: { pill: 'bg-amber-500/15 text-amber-300 border-amber-500/25', dot: 'bg-amber-400' },
};

function titleize(slug: string) {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// Live price ticker hook
function useLivePrices(initial: MarketSignal[]) {
  const [prices, setPrices] = useState(initial);
  const [changed, setChanged] = useState<Record<string, 'up' | 'down' | null>>({});

  useEffect(() => {
    setPrices(initial);
  }, [initial]);

  useEffect(() => {
    const id = setInterval(() => {
      setPrices((prev) =>
        prev.map((s) => {
          const delta = (Math.random() - 0.495) * 0.006;
          const newPrice = parseFloat((s.price * (1 + delta)).toFixed(s.price > 100 ? 2 : 4));
          const newChange = parseFloat((s.change + (Math.random() - 0.5) * 0.08).toFixed(2));
          setChanged((c) => ({ ...c, [s.id]: delta > 0 ? 'up' : 'down' }));
          setTimeout(() => setChanged((c) => ({ ...c, [s.id]: null })), 600);
          return { ...s, price: newPrice, change: newChange };
        })
      );
    }, 3000);
    return () => clearInterval(id);
  }, []);

  return { prices, changed };
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="glass-card rounded-xl p-4 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600/20 text-violet-300 flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xl font-bold text-white" style={{ fontFamily: 'var(--font-space)' }}>{value ?? '—'}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function SignalCard({ signal, isSelected, onChange }: {
  signal: MarketSignal;
  isSelected: boolean;
  onChange: (s: MarketSignal) => { dir: 'up' | 'down' | null };
}) {
  const { prices, changed } = useLivePrices([signal]);
  const live = prices[0];

  return (
    <button
      type="button"
      onClick={() => {}}
      className={`w-full rounded-xl border p-4 text-left transition-all duration-300 ${
        isSelected
          ? 'border-violet-500/40 bg-violet-600/10 shadow-lg shadow-violet-500/10'
          : 'border-white/6 bg-white/3 hover:border-white/12 hover:bg-white/5'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold text-white
            ${signal.sentiment === 'bullish' ? 'bg-emerald-600/30' : signal.sentiment === 'bearish' ? 'bg-rose-600/30' : 'bg-sky-600/30'}`}>
            {signal.symbol.charAt(0)}
          </div>
          <span className="text-sm font-bold text-white">{signal.symbol}</span>
        </div>
        <span className={`rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
          signal.sentiment === 'bullish' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' :
          signal.sentiment === 'bearish' ? 'bg-rose-500/15 text-rose-300 border-rose-500/25' :
          'bg-sky-500/15 text-sky-300 border-sky-500/25'
        }`}>
          {signal.sentiment}
        </span>
      </div>
      <p className={`mt-2.5 text-lg font-bold transition-colors duration-300 ${
        changed[live.id] === 'up' ? 'text-emerald-400' :
        changed[live.id] === 'down' ? 'text-rose-400' : 'text-white'
      }`} style={{ fontFamily: 'var(--font-space)' }}>
        ${live.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </p>
      <div className="mt-1 flex items-center justify-between">
        <span className={`text-xs font-medium ${live.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {live.change >= 0 ? '▲' : '▼'} {Math.abs(live.change).toFixed(2)}%
        </span>
        <span className="text-xs text-slate-500">{live.confidence}% conf</span>
      </div>
      {/* Confidence bar */}
      <div className="mt-2 h-1 w-full rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            signal.sentiment === 'bullish' ? 'bg-emerald-500' :
            signal.sentiment === 'bearish' ? 'bg-rose-500' : 'bg-sky-500'
          }`}
          style={{ width: `${live.confidence}%` }}
        />
      </div>
    </button>
  );
}

export default function KnowledgeBaseShell() {
  const [pageIndex, setPageIndex] = useState<WikiPageItem[]>([]);
  const [counts, setCounts] = useState<WikiCounts | null>(null);
  const [activePage, setActivePage] = useState<WikiPageItem | null>(null);
  const [markdown, setMarkdown] = useState<string>('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<typeof CATEGORIES[number] | 'All'>('All');
  const [kbTab, setKbTab] = useState<'list' | 'detail'>('list');

  const [marketSignals, setMarketSignals] = useState<MarketSignal[]>(() => getMarketData().signals);
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'bullish' | 'bearish' | 'neutral'>('all');
  const [selectedSignal, setSelectedSignal] = useState<MarketSignal | null>(null);

  const { prices: livePrices, changed: priceChanged } = useLivePrices(marketSignals);

  // Ingest Document modal states
  const [isIngestOpen, setIsIngestOpen] = useState(false);
  const [ingestTitle, setIngestTitle] = useState('');
  const [ingestContent, setIngestContent] = useState('');
  const [ingestProvider, setIngestProvider] = useState<'gemini' | 'openai'>('gemini');
  const [ingestApiKey, setIngestApiKey] = useState('');
  const [ingestLoading, setIngestLoading] = useState(false);
  const [ingestStep, setIngestStep] = useState(0);
  const [ingestError, setIngestError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [newlyIngestedPage, setNewlyIngestedPage] = useState<{ type: string; page: string } | null>(null);

  useEffect(() => {
    async function loadIndex() {
      setLoading(true);
      try {
        const response = await fetch('/api/wiki');
        const data: WikiIndexResponse = await response.json();
        setPageIndex(data.pageIndex);
        setCounts(data.counts);
        setActivePage(data.pageIndex[0] || null);
      } catch {
        setError('Unable to load wiki index.');
      } finally {
        setLoading(false);
      }
    }
    loadIndex();
  }, []);

  useEffect(() => {
    async function loadPage() {
      if (!activePage) return;
      setLoading(true);
      setError(null);
      setKbTab('detail');
      try {
        const response = await fetch(`/api/wiki/page?type=${activePage.type}&page=${activePage.page}`);
        if (!response.ok) throw new Error('Page content failed to load');
        const content = await response.text();
        const html = await Promise.resolve(marked.parse(content));
        setMarkdown(typeof html === 'string' ? html : String(html));
      } catch {
        setMarkdown('');
        setError('Unable to load page content.');
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, [activePage]);

  // Fetch live market data on mount
  useEffect(() => {
    async function loadMarketData() {
      try {
        const response = await fetch('/api/market');
        const data = await response.json();
        if (data && data.signals) {
          setMarketSignals(data.signals);
          setSelectedSignal(data.signals[0] || null);
        }
      } catch (err) {
        console.error('Failed to fetch real-time market data:', err);
      }
    }
    loadMarketData();
  }, []);

  useEffect(() => {
    if (marketSignals.length > 0 && !selectedSignal) {
      setSelectedSignal(marketSignals[0]);
    }
  }, [marketSignals, selectedSignal]);

  const filteredPages = useMemo(() => {
    let pages = pageIndex;
    if (activeCategory !== 'All') pages = pages.filter((p) => p.category === activeCategory);
    if (!search) return pages;
    const q = search.toLowerCase();
    return pages.filter((item) =>
      item.page.toLowerCase().includes(q) ||
      item.tags?.toLowerCase().includes(q) ||
      item.topics?.toLowerCase().includes(q)
    );
  }, [pageIndex, search, activeCategory]);

  const filteredSignals = useMemo(() => {
    if (sentimentFilter === 'all') return marketSignals;
    return marketSignals.filter((s) => s.sentiment === sentimentFilter);
  }, [marketSignals, sentimentFilter]);

  const sentimentStats = useMemo(() => {
    const bullish = marketSignals.filter((s) => s.sentiment === 'bullish').length;
    const bearish = marketSignals.filter((s) => s.sentiment === 'bearish').length;
    const neutral = marketSignals.filter((s) => s.sentiment === 'neutral').length;
    const total = bullish + bearish + neutral || 1;
    return {
      bullish, bearish, neutral,
      bullishPct: Math.round((bullish / total) * 100),
      bearishPct: Math.round((bearish / total) * 100),
      neutralPct: Math.round((neutral / total) * 100),
    };
  }, [marketSignals]);

  const liveSelected = livePrices.find((p) => p.id === selectedSignal?.id) ?? selectedSignal;

  const handleIngest = async () => {
    setIngestLoading(true);
    setIngestError(null);
    setIngestStep(1); // Saving source

    try {
      setTimeout(() => setIngestStep(2), 1000); // AI Concept Extraction
      setTimeout(() => setIngestStep(3), 2500); // Markdown Generation
      setTimeout(() => setIngestStep(4), 3800); // Catalog Index & Logs

      const response = await fetch('/api/wiki/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: ingestTitle,
          content: ingestContent,
          apiKey: ingestApiKey,
          apiProvider: ingestProvider
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Ingestion failed');
      }

      const data = await response.json();
      
      setTimeout(() => {
        setIngestStep(5); // Done
        setNewlyIngestedPage({ type: 'summary', page: data.slug });
      }, 4800);

    } catch (err: any) {
      setIngestError(err.message || 'An unexpected error occurred during ingestion.');
      setIngestStep(0);
      setIngestLoading(false);
    }
  };

  const loadSample = () => {
    setIngestTitle('Dual Moving Average Crossover Strategy');
    setIngestContent(`# Dual Moving Average Crossover Strategy\nThis strategy uses two moving averages (a fast one and a slow one) to generate buy and sell signals. When the fast moving average crosses above the slow moving average, it indicates a bullish trend and generates a buy signal. Conversely, a cross below is bearish.\n\n## Definition\nThe Dual Moving Average Crossover is a trend-following momentum strategy based on the lagging indicator of moving averages.\n\n## How It Works\n1. Calculate the 9-period Exponential Moving Average (EMA) as the fast MA.\n2. Calculate the 21-period Exponential Moving Average (EMA) as the slow MA.\n3. Generate a BUY signal when the 9 EMA crosses above the 21 EMA.\n4. Generate a SELL signal when the 9 EMA crosses below the 21 EMA.\n\n## When To Use\nBest deployed in trending markets with clear momentum. Avoid in choppy, range-bound consolidation phases to prevent whipsaws.\n\n## Key Parameters\n- Fast Period: 9 (default)\n- Slow Period: 21 (default)\n- Timeframe: 1-hour or 4-hour charts`);
  };

  const handleFileChange = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
    const formattedTitle = nameWithoutExt.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
    setIngestTitle(formattedTitle);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        setIngestContent(text);
      }
    };
    reader.readAsText(file);
  };

  const closeAndSelect = async () => {
    setIsIngestOpen(false);
    setIngestTitle('');
    setIngestContent('');
    setIngestStep(0);
    setIngestError(null);
    setIngestLoading(false);
    
    setLoading(true);
    try {
      const response = await fetch('/api/wiki');
      const data: WikiIndexResponse = await response.json();
      setPageIndex(data.pageIndex);
      setCounts(data.counts);
      
      if (newlyIngestedPage) {
        const found = data.pageIndex.find(
          (p) => p.page === newlyIngestedPage.page && p.type === newlyIngestedPage.type
        );
        if (found) {
          setActivePage(found);
        } else if (data.pageIndex.length > 0) {
          setActivePage(data.pageIndex[0]);
        }
      }
    } catch (err) {
      console.error('Failed to refresh index:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="how-it-works" className="space-y-8">
      {/* ─── Stat bar ─── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Research Pages" value={counts?.pages ?? '—'} icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        }/>
        <StatCard label="Signal Notes" value={counts?.notes ?? '—'} icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
        }/>
        <StatCard label="Concepts Indexed" value={counts?.concepts ?? '—'} icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"/></svg>
        }/>
        <StatCard label="Syntheses" value={counts?.syntheses ?? '—'} icon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        }/>
      </div>

      {/* ─── Market Dashboard Header ─── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-violet-400/70 mb-1">Market Intelligence</p>
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-space)' }}>
            Live Market Dashboard
          </h2>
        </div>
        <SentimentFilter onFilter={setSentimentFilter} activeSentiment={sentimentFilter} />
      </div>

      {/* ─── Charts Row ─── */}
      <div className="grid gap-4 sm:grid-cols-3">
        <InteractiveChart
          type="line"
          label="BTC Price Trend"
          status="Bullish"
          statusColor="emerald"
          subtitle="UP 3.2% · 7 days"
          data={chartData.candlestick}
        />
        <InteractiveChart
          type="volume"
          label="Volume Overview"
          status="Bearish"
          statusColor="rose"
          subtitle="Volume +18% · 7 days"
          data={chartData.volume}
        />
        {/* Sentiment Donut */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-slate-400">Sentiment Split</span>
            <span className="rounded-full border border-sky-500/25 bg-sky-500/15 px-2.5 py-0.5 text-xs text-sky-300">AI Signal</span>
          </div>
          {/* SVG donut */}
          <div className="flex items-center gap-5">
            <svg viewBox="0 0 80 80" className="h-20 w-20 flex-shrink-0 -rotate-90">
              {(() => {
                const r = 30, cx = 40, cy = 40, circ = 2 * Math.PI * r;
                const segs = [
                  { pct: sentimentStats.bullishPct, color: '#34d399' },
                  { pct: sentimentStats.neutralPct, color: '#38bdf8' },
                  { pct: sentimentStats.bearishPct, color: '#fb7185' },
                ];
                let offset = 0;
                return segs.map((seg, i) => {
                  const len = (seg.pct / 100) * circ;
                  const el = (
                    <circle
                      key={i}
                      cx={cx} cy={cy} r={r}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={`${len} ${circ - len}`}
                      strokeDashoffset={-offset}
                      opacity="0.85"
                    />
                  );
                  offset += len;
                  return el;
                });
              })()}
              <circle cx="40" cy="40" r="24" fill="#070b18" />
            </svg>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Bullish <strong className="text-white">{sentimentStats.bullishPct}%</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                <span>Neutral <strong className="text-white">{sentimentStats.neutralPct}%</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                <span>Bearish <strong className="text-white">{sentimentStats.bearishPct}%</strong></span>
              </div>
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-600 text-center">Based on {marketSignals.length} active signals</div>
        </div>
      </div>

      {/* ─── Signal Grid + Selected Detail ─── */}
      <div id="signals" className="grid gap-4 lg:grid-cols-[1fr_260px]">
        {/* Signals grid */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white" style={{ fontFamily: 'var(--font-space)' }}>Trading Signals</h3>
              <p className="text-xs text-slate-500 mt-0.5">Live crypto signals · updates every 3s</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {filteredSignals.length} signals
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSignals.map((signal) => {
              const live = livePrices.find((p) => p.id === signal.id) ?? signal;
              return (
                <button
                  key={signal.id}
                  type="button"
                  onClick={() => setSelectedSignal(signal)}
                  className={`w-full rounded-xl border p-4 text-left transition-all duration-300 ${
                    selectedSignal?.id === signal.id
                      ? 'border-violet-500/40 bg-violet-600/10 shadow-lg shadow-violet-500/10'
                      : 'border-white/6 bg-white/3 hover:border-white/12 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold text-white ${
                        signal.sentiment === 'bullish' ? 'bg-emerald-600/30' :
                        signal.sentiment === 'bearish' ? 'bg-rose-600/30' : 'bg-sky-600/30'
                      }`}>
                        {signal.symbol.charAt(0)}
                      </div>
                      <span className="text-sm font-bold text-white">{signal.symbol}</span>
                    </div>
                    <span className={`rounded-full border px-2 py-0.5 text-xs capitalize ${
                      signal.sentiment === 'bullish' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' :
                      signal.sentiment === 'bearish' ? 'bg-rose-500/15 text-rose-300 border-rose-500/25' :
                      'bg-sky-500/15 text-sky-300 border-sky-500/25'
                    }`}>
                      {signal.sentiment}
                    </span>
                  </div>
                  <p className={`mt-2.5 text-lg font-bold transition-colors duration-300 ${
                    priceChanged[live.id] === 'up' ? 'text-emerald-400' :
                    priceChanged[live.id] === 'down' ? 'text-rose-400' : 'text-white'
                  }`} style={{ fontFamily: 'var(--font-space)' }}>
                    ${live.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className={`text-xs font-medium ${live.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {live.change >= 0 ? '▲' : '▼'} {Math.abs(live.change).toFixed(2)}%
                    </span>
                    <span className="text-xs text-slate-500">{live.confidence}% conf</span>
                  </div>
                  <div className="mt-2 h-0.5 w-full rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        signal.sentiment === 'bullish' ? 'bg-emerald-500' :
                        signal.sentiment === 'bearish' ? 'bg-rose-500' : 'bg-sky-500'
                      }`}
                      style={{ width: `${live.confidence}%` }}
                    />
                  </div>
                </button>
              );
            })}
            {filteredSignals.length === 0 && (
              <p className="col-span-3 py-8 text-center text-sm text-slate-500">No signals match this filter.</p>
            )}
          </div>
        </div>

        {/* Selected signal detail */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs uppercase tracking-widest text-slate-500 mb-3">Selected Signal</p>
          {liveSelected ? (
            <>
              <div className="flex items-center justify-between mb-1">
                <div>
                  <p className="text-xs text-slate-500">{liveSelected.symbol} / USDT</p>
                  <p className={`text-3xl font-bold mt-1 transition-colors duration-300 ${
                    priceChanged[liveSelected.id] === 'up' ? 'text-emerald-400' :
                    priceChanged[liveSelected.id] === 'down' ? 'text-rose-400' : 'text-white'
                  }`} style={{ fontFamily: 'var(--font-space)' }}>
                    ${liveSelected.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-sm font-semibold ${
                  liveSelected.change >= 0
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/25'
                }`}>
                  {liveSelected.change >= 0 ? '+' : ''}{liveSelected.change.toFixed(2)}%
                </span>
              </div>

              {/* Mini sparkline */}
              <svg viewBox="0 0 120 40" className="w-full h-12 my-3" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="detailGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={liveSelected.change >= 0 ? '#34d399' : '#fb7185'} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={liveSelected.change >= 0 ? '#34d399' : '#fb7185'} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0,32 L13,25 L26,28 L40,18 L53,22 L66,10 L80,14 L93,8 L107,12 L120,5" fill="none" stroke={liveSelected.change >= 0 ? '#34d399' : '#fb7185'} strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M0,32 L13,25 L26,28 L40,18 L53,22 L66,10 L80,14 L93,8 L107,12 L120,5 L120,40 L0,40Z" fill="url(#detailGrad)" />
              </svg>

              <div className="space-y-2.5 rounded-xl border border-white/5 bg-black/20 p-3 text-sm">
                {[
                  { label: 'Confidence', value: `${liveSelected.confidence}%` },
                  { label: 'Volume', value: liveSelected.volume.toLocaleString() },
                  { label: 'Sentiment', value: liveSelected.sentiment, capitalize: true },
                ].map(({ label, value, capitalize }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-slate-500 text-xs">{label}</span>
                    <span className={`text-xs font-semibold text-white ${capitalize ? 'capitalize' : ''}`}>{value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500 py-8 text-center">Select a signal to view details</p>
          )}
        </div>
      </div>

      {/* ─── Knowledge Base ─── */}
      <div id="knowledge-base" className="glass-card rounded-2xl overflow-hidden">
        <div className="border-b border-white/5 p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-white" style={{ fontFamily: 'var(--font-space)' }}>Knowledge Base</h3>
            <p className="text-xs text-slate-500 mt-0.5">LLM-generated research summaries, concepts & syntheses</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search concepts..."
                className="w-full rounded-lg border border-white/8 bg-black/30 pl-9 pr-4 py-2 text-sm text-white placeholder-slate-600 outline-none focus:border-violet-500/50 transition-colors"
              />
            </div>
            <button
              onClick={() => setIsIngestOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-600/15 px-3 py-2 text-sm text-violet-300 hover:bg-violet-600/25 transition-all duration-200 font-medium whitespace-nowrap"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
              Ingest Source
            </button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-1 border-b border-white/5 px-5 py-2 overflow-x-auto">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as any)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                activeCategory === cat
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
            >
              {cat}
              {cat !== 'All' && (
                <span className="ml-1.5 text-slate-600">
                  {pageIndex.filter((p) => p.category === cat).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-[300px_1fr]">
          {/* Page list */}
          <div className="border-r border-white/5 p-3 max-h-[500px] overflow-y-auto">
            {filteredPages.length > 0 ? (
              <div className="space-y-1">
                {filteredPages.map((item) => {
                  const catColors = CATEGORY_COLORS[item.category];
                  return (
                    <button
                      key={`${item.type}-${item.page}`}
                      type="button"
                      onClick={() => { setActivePage(item); setKbTab('detail'); }}
                      className={`w-full rounded-lg px-3 py-2.5 text-left transition-all duration-200 ${
                        activePage?.page === item.page && activePage?.type === item.type
                          ? 'bg-violet-600/12 border border-violet-500/25 text-white'
                          : 'text-slate-400 hover:bg-white/4 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium truncate">{titleize(item.page)}</span>
                        <span className={`flex-shrink-0 rounded-full border px-1.5 py-0.5 text-xs ${catColors.pill}`}>
                          {item.category.slice(0, 3)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-sm text-slate-500">No pages found</p>
                {search && <p className="text-xs text-slate-600 mt-1">Try a different search term</p>}
              </div>
            )}
          </div>

          {/* Page detail */}
          <div className="p-6">
            {activePage ? (
              <>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs mb-2 ${CATEGORY_COLORS[activePage.category].pill}`}>
                      {activePage.category}
                    </span>
                    <h3 className="text-xl font-bold text-white" style={{ fontFamily: 'var(--font-space)' }}>
                      {titleize(activePage.page)}
                    </h3>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {(activePage.tags || activePage.topics || activePage.compared) && (
                    <span className="rounded-lg border border-white/8 bg-white/4 px-2.5 py-1 text-xs text-slate-400">
                      {activePage.tags ?? activePage.topics ?? activePage.compared}
                    </span>
                  )}
                  {(activePage.updated || activePage.created) && (
                    <span className="rounded-lg border border-white/8 bg-white/4 px-2.5 py-1 text-xs text-slate-500">
                      {activePage.updated ? `Updated ${activePage.updated}` : `Created ${activePage.created}`}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="min-h-[300px] rounded-xl border border-white/5 bg-black/20 p-5">
                  {loading ? (
                    <div className="flex items-center gap-3 py-12 justify-center">
                      <div className="h-4 w-4 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                      <span className="text-sm text-slate-500">Loading content…</span>
                    </div>
                  ) : error ? (
                    <p className="text-sm text-slate-500 py-8 text-center">{error}</p>
                  ) : (
                    <article
                      className="prose-sm text-slate-300 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: markdown || '<p class="text-slate-500">No content available.</p>' }}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="h-12 w-12 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center mb-4">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </div>
                <p className="text-sm font-medium text-slate-400">Select a page to view</p>
                <p className="text-xs text-slate-600 mt-1">Choose from the list on the left</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div id="about" className="border-t border-white/5 pt-6 flex flex-col items-center gap-2 text-center">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-md bg-gradient-to-br from-violet-600 to-indigo-500 flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <span className="text-xs font-semibold text-slate-400" style={{ fontFamily: 'var(--font-space)' }}>LLM Knowledge Base</span>
        </div>
        <p className="text-xs text-slate-600">AI-powered trading research platform · All data for demonstration purposes</p>
      </div>

      {/* Ingestion Modal Overlay */}
      <AnimatePresence>
        {isIngestOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="glass-card rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[90vh] bg-[#070c1e]/95"
            >
              <div className="border-b border-white/5 p-5 flex items-center justify-between bg-black/20">
                <div>
                  <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'var(--font-space)' }}>Ingest Raw Research</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Parse log files and generate cross-linked wiki pages</p>
                </div>
                <button
                  onClick={() => {
                    if (!ingestLoading) setIsIngestOpen(false);
                  }}
                  className="text-slate-400 hover:text-white rounded-lg p-1 hover:bg-white/5 transition-all duration-200"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {ingestStep === 0 ? (
                  <>
                    {ingestError && (
                      <div className="rounded-lg bg-rose-500/15 border border-rose-500/25 p-3 text-xs text-rose-400">
                        {ingestError}
                      </div>
                    )}

                    {/* File Upload zone */}
                    <div className="space-y-1.5 border-2 border-dashed border-white/10 rounded-xl p-4 bg-black/20 text-center hover:border-violet-500/30 transition-colors">
                      <svg className="mx-auto text-slate-400 mb-1.5" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
                      <span className="text-xs font-semibold text-slate-300 block">Upload Research File</span>
                      <span className="text-[10px] text-slate-500 block">Supports .txt, .md, .csv, .json documents</span>
                      <input
                        type="file"
                        accept=".txt,.md,.csv,.json"
                        onChange={handleFileChange}
                        className="hidden"
                        id="file-upload-input"
                      />
                      <label
                        htmlFor="file-upload-input"
                        className="mt-2.5 inline-block rounded-lg border border-violet-500/30 bg-violet-600/15 px-3 py-1.5 text-xs text-violet-300 hover:bg-violet-600/25 transition-all duration-200 cursor-pointer font-medium"
                      >
                        Choose File
                      </label>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-semibold text-slate-400">Document Title</label>
                        <button
                          type="button"
                          onClick={loadSample}
                          className="text-xs text-violet-400 hover:text-violet-300 font-semibold"
                        >
                          Load Sample Document
                        </button>
                      </div>
                      <input
                        value={ingestTitle}
                        onChange={(e) => setIngestTitle(e.target.value)}
                        placeholder="e.g. Dual Moving Average Crossover Strategy"
                        className="w-full rounded-lg border border-white/8 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-violet-500/50 transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-400">Document Content (Markdown / Text)</label>
                      <textarea
                        value={ingestContent}
                        onChange={(e) => setIngestContent(e.target.value)}
                        rows={8}
                        placeholder="Paste research, trade journals, or text here..."
                        className="w-full rounded-lg border border-white/8 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-violet-500/50 font-mono resize-none"
                      />
                    </div>

                    <div className="border-t border-white/5 pt-4 space-y-3">
                      <button
                        type="button"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                        className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 font-medium"
                      >
                        {showAdvanced ? '▼' : '▶'} Advanced: LLM Integration (Optional)
                      </button>
                      
                      {showAdvanced && (
                        <div className="rounded-xl border border-white/5 bg-black/20 p-4 space-y-3">
                          <p className="text-xs text-slate-400 leading-normal">
                            Provide an API key to run a live LLM model for concept extraction. If left blank, a smart local rule-based extractor will compile your pages instantly.
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Provider</label>
                              <select
                                value={ingestProvider}
                                onChange={(e: any) => setIngestProvider(e.target.value)}
                                className="w-full rounded-lg border border-white/8 bg-[#090d1f] px-3 py-1.5 text-xs text-white outline-none"
                              >
                                <option value="gemini">Gemini 2.5 Flash</option>
                                <option value="openai">OpenAI GPT-4o-mini</option>
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-500">API Key</label>
                              <input
                                type="password"
                                value={ingestApiKey}
                                onChange={(e) => setIngestApiKey(e.target.value)}
                                placeholder="Paste key here..."
                                className="w-full rounded-lg border border-white/8 bg-[#090d1f] px-3 py-1.5 text-xs text-white outline-none focus:border-violet-500/50"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="py-10 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="relative h-16 w-16 flex items-center justify-center">
                      {ingestStep < 5 ? (
                        <div className="absolute inset-0 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                      ) : (
                        <div className="h-16 w-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 text-2xl font-bold">
                          ✓
                        </div>
                      )}
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-base font-bold text-white" style={{ fontFamily: 'var(--font-space)' }}>
                        {ingestStep === 5 ? 'Ingestion Complete!' : 'Processing Research Document'}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {ingestStep === 1 && 'Saving raw document source to file system...'}
                        {ingestStep === 2 && 'Running semantic NLP/LLM extraction algorithms...'}
                        {ingestStep === 3 && 'Generating wiki markdown pages & cross-links...'}
                        {ingestStep === 4 && 'Rebuilding master index catalog and log files...'}
                        {ingestStep === 5 && `Successfully compiled new wiki pages!`}
                      </p>
                    </div>

                    <div className="w-full max-w-sm space-y-2 text-left bg-black/30 rounded-xl border border-white/5 p-4 text-xs font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">1. Save Raw Source</span>
                        <span className={ingestStep > 1 ? 'text-emerald-400' : 'text-slate-600'}>{ingestStep > 1 ? '[Done]' : '[Pending]'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">2. AI Concept Extraction</span>
                        <span className={ingestStep > 2 ? 'text-emerald-400' : ingestStep === 2 ? 'text-violet-400 animate-pulse' : 'text-slate-600'}>
                          {ingestStep > 2 ? '[Done]' : ingestStep === 2 ? '[Extracting]' : '[Pending]'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">3. Markdown Generation</span>
                        <span className={ingestStep > 3 ? 'text-emerald-400' : ingestStep === 3 ? 'text-violet-400 animate-pulse' : 'text-slate-600'}>
                          {ingestStep > 3 ? '[Done]' : ingestStep === 3 ? '[Generating]' : '[Pending]'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">4. Catalog Index & Logs</span>
                        <span className={ingestStep > 4 ? 'text-emerald-400' : ingestStep === 4 ? 'text-violet-400 animate-pulse' : 'text-slate-600'}>
                          {ingestStep > 4 ? '[Done]' : ingestStep === 4 ? '[Updating]' : '[Pending]'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-white/5 p-5 bg-black/20 flex justify-end gap-3">
                {ingestStep === 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsIngestOpen(false)}
                      className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 hover:bg-white/8 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleIngest}
                      disabled={!ingestTitle.trim() || !ingestContent.trim()}
                      className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 hover:bg-violet-500 disabled:opacity-50 disabled:pointer-events-none transition-all duration-200"
                    >
                      Run AI Ingestion
                    </button>
                  </>
                ) : (
                  ingestStep === 5 && (
                    <button
                      type="button"
                      onClick={closeAndSelect}
                      className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 hover:bg-violet-500 transition-colors"
                    >
                      View Ingested Pages
                    </button>
                  )
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── Floating Chat Widget ─── */}
      <ChatWidget />
    </div>
  );
}
