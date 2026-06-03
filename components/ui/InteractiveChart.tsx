"use client";

import { useEffect, useState, useRef } from 'react';

type ChartType = 'candlestick' | 'volume' | 'line';

interface InteractiveChartProps {
  type: ChartType;
  label: string;
  status: 'Bullish' | 'Bearish' | 'Neutral';
  statusColor: 'emerald' | 'rose' | 'sky';
  subtitle: string;
  data?: number[];
  animate?: boolean;
}

const COLOR_MAP = {
  emerald: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
    stroke: '#34d399',
    fill: 'rgba(52,211,153,0.15)',
    bar: 'bg-emerald-400',
    barGlow: 'rgba(52,211,153,0.4)',
    gradId: 'chartGradEmerald',
  },
  rose: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
    stroke: '#fb7185',
    fill: 'rgba(251,113,133,0.15)',
    bar: 'bg-rose-400',
    barGlow: 'rgba(251,113,133,0.4)',
    gradId: 'chartGradRose',
  },
  sky: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
    stroke: '#38bdf8',
    fill: 'rgba(56,189,248,0.15)',
    bar: 'bg-sky-400',
    barGlow: 'rgba(56,189,248,0.4)',
    gradId: 'chartGradSky',
  },
};

function LineChartSVG({ data, colors, animate }: { data: number[]; colors: typeof COLOR_MAP['emerald']; animate: boolean }) {
  const [progress, setProgress] = useState(animate ? 0 : 1);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!animate) return;
    let start: number | null = null;
    const duration = 900;
    const step = (ts: number) => {
      if (!start) start = ts;
      setProgress(Math.min((ts - start) / duration, 1));
      if ((ts - start) < duration) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [animate]);

  const W = 200, H = 80;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * W,
    y: H - ((v - min) / range) * (H - 10) - 4,
  }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${W},${H} L0,${H}Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={colors.gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colors.stroke} stopOpacity="0.35" />
          <stop offset="100%" stopColor={colors.stroke} stopOpacity="0" />
        </linearGradient>
        <filter id={`glow-${colors.gradId}`}>
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <path d={areaPath} fill={`url(#${colors.gradId})`} />
      <path
        ref={pathRef}
        d={linePath}
        fill="none"
        stroke={colors.stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#glow-${colors.gradId})`}
        style={{
          strokeDasharray: pathRef.current?.getTotalLength() || 400,
          strokeDashoffset: pathRef.current ? (1 - progress) * pathRef.current.getTotalLength() : 0,
          transition: 'stroke-dashoffset 0.05s linear',
        }}
      />
      {/* Dots on key points */}
      {pts.filter((_, i) => i % 3 === 0).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.5" fill={colors.stroke} opacity="0.7" />
      ))}
    </svg>
  );
}

function BarChart({ data, colors }: { data: number[]; colors: typeof COLOR_MAP['emerald'] }) {
  const [animated, setAnimated] = useState(data.map(() => 0));

  useEffect(() => {
    data.forEach((v, i) => {
      setTimeout(() => {
        setAnimated((prev) => {
          const next = [...prev];
          next[i] = v;
          return next;
        });
      }, i * 60);
    });
  }, [data]);

  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="flex items-end gap-1 h-full w-full">
      {animated.map((h, i) => (
        <div
          key={i}
          className="relative flex-1 rounded-t-sm cursor-pointer transition-all duration-300"
          style={{
            height: `${h}%`,
            background: hovered === i
              ? colors.stroke
              : `linear-gradient(to top, ${colors.stroke}99, ${colors.stroke}cc)`,
            boxShadow: hovered === i ? `0 0 10px ${colors.barGlow}` : 'none',
            transition: 'height 400ms cubic-bezier(0.34,1.56,0.64,1)',
          }}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
        >
          {hovered === i && (
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-800 border border-white/10 px-2 py-0.5 text-xs text-white z-10 tooltip-fade">
              {h}%
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function InteractiveChart({
  type,
  label,
  status,
  statusColor,
  subtitle,
  data = [48, 64, 38, 72, 54, 90, 60, 82, 56, 68],
  animate = true,
}: InteractiveChartProps) {
  const colors = COLOR_MAP[statusColor];

  return (
    <div className="glass-card rounded-2xl p-5 transition-all duration-300 hover:border-white/15">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors.badge}`}>{status}</span>
      </div>
      <p className="text-xs text-slate-600 mb-4">{subtitle}</p>

      <div className="h-28 w-full">
        {type === 'volume' ? (
          <BarChart data={data} colors={colors} />
        ) : (
          <LineChartSVG data={data} colors={colors} animate={animate} />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span>7-day view</span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: colors.stroke }} />
          Interactive
        </span>
      </div>
    </div>
  );
}
