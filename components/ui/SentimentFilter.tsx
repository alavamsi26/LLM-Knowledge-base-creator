"use client";

type Sentiment = 'all' | 'bullish' | 'bearish' | 'neutral';

interface SentimentFilterProps {
  onFilter: (sentiment: Sentiment) => void;
  activeSentiment: Sentiment;
}

const OPTIONS: { id: Sentiment; label: string; dot: string }[] = [
  { id: 'all', label: 'All Signals', dot: 'bg-slate-400' },
  { id: 'bullish', label: '▲ Bullish', dot: 'bg-emerald-400' },
  { id: 'bearish', label: '▼ Bearish', dot: 'bg-rose-400' },
  { id: 'neutral', label: '◆ Neutral', dot: 'bg-sky-400' },
];

const ACTIVE_STYLES: Record<Sentiment, string> = {
  all: 'bg-slate-700/80 text-white border-slate-500/50',
  bullish: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40',
  bearish: 'bg-rose-500/20 text-rose-200 border-rose-500/40',
  neutral: 'bg-sky-500/20 text-sky-200 border-sky-500/40',
};

export default function SentimentFilter({ onFilter, activeSentiment }: SentimentFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onFilter(opt.id)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
            activeSentiment === opt.id
              ? ACTIVE_STYLES[opt.id]
              : 'border-white/8 bg-white/4 text-slate-500 hover:text-slate-300 hover:border-white/15 hover:bg-white/6'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
