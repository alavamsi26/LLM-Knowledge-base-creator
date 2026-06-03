"use client";

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { mockMarketData } from '@/lib/marketData';

const TICKER_SYMBOLS = ['BTC', 'ETH', 'SOL', 'XRP', 'ADA', 'DOT'];

function TickerBar() {
  const [prices, setPrices] = useState(mockMarketData);

  useEffect(() => {
    async function loadPrices() {
      try {
        const res = await fetch('/api/market');
        const data = await res.json();
        if (data && data.signals) {
          setPrices(data.signals);
        }
      } catch (err) {
        console.error('Failed to load market prices for ticker:', err);
      }
    }
    loadPrices();
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setPrices((prev) =>
        prev.map((s) => ({
          ...s,
          price: parseFloat((s.price * (1 + (Math.random() - 0.495) * 0.004)).toFixed(s.price > 100 ? 2 : 4)),
          change: parseFloat((s.change + (Math.random() - 0.5) * 0.1).toFixed(2)),
        }))
      );
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full overflow-hidden border-b border-white/5 bg-black/20 py-2.5">
      <div className="flex gap-8 animate-marquee whitespace-nowrap px-4">
        {[...prices, ...prices].map((s, i) => (
          <span key={i} className="inline-flex items-center gap-2 text-xs">
            <span className="font-semibold text-white">{s.symbol}</span>
            <span className="text-slate-300">${s.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            <span className={s.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {s.change >= 0 ? '▲' : '▼'} {Math.abs(s.change).toFixed(2)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function FloatingCard({ delay, children, className }: { delay: number; children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: [0, -6, 0] }}
      transition={{
        opacity: { duration: 0.5, delay },
        y: { duration: 4 + delay, repeat: Infinity, ease: 'easeInOut', delay },
      }}
      className={`glass-card rounded-2xl p-4 shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  );
}

const STATS = [
  { label: 'Research Pages', value: '124', delta: '+12 this week', color: 'text-violet-400' },
  { label: 'Signal Accuracy', value: '87%', delta: 'AI confidence', color: 'text-emerald-400' },
  { label: 'Concepts Indexed', value: '340+', delta: 'Trading terms', color: 'text-cyan-400' },
];

export default function Hero() {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="relative w-full overflow-hidden">
      {/* Ticker */}
      <div className="pt-16">
        <TickerBar />
      </div>

      {/* Background orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 -right-32 h-[600px] w-[600px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, #7c6fe0 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-20 -left-40 h-[500px] w-[500px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[300px] w-[800px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(ellipse, #34d399 0%, transparent 70%)' }}
        />
        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1.5"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400" />
              </span>
              <span className="text-xs font-medium text-violet-300">AI-Powered Knowledge Base</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl font-bold leading-tight tracking-tight text-white lg:text-6xl xl:text-7xl"
              style={{ fontFamily: 'var(--font-space)' }}
            >
              Trade Smarter{' '}
              <span className="gradient-text text-glow-violet">
                with AI
              </span>
              <br />
              <span className="text-slate-300 font-light">Intelligence</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-5 text-base text-slate-400 leading-relaxed max-w-xl"
            >
              An LLM-powered knowledge base that extracts, structures, and surfaces trading concepts, market signals, and research summaries — all in one intelligent dashboard.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="group relative overflow-hidden rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition-all duration-300 hover:shadow-violet-600/50 hover:scale-105"
              >
                <span className="relative z-10">Explore Dashboard</span>
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button
                onClick={() => scrollToSection('knowledge-base')}
                className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-slate-300 backdrop-blur transition-all duration-300 hover:border-white/20 hover:bg-white/8 hover:text-white"
              >
                Browse Knowledge Base →
              </button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-10 flex flex-wrap gap-6"
            >
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <p className={`text-2xl font-bold ${stat.color}`} style={{ fontFamily: 'var(--font-space)' }}>
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Floating cards */}
          <div className="relative h-[420px] hidden lg:block">
            {/* Main big card */}
            <FloatingCard delay={0.2} className="absolute top-0 right-0 w-72">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-slate-500">BTC / USDT</p>
                  <p className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-space)' }}>$42,580</p>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/20">+3.5%</span>
              </div>
              {/* Mini chart SVG */}
              <svg viewBox="0 0 200 60" className="w-full h-14" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="heroChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0,45 L20,38 L40,42 L60,28 L80,32 L100,15 L120,22 L140,10 L160,18 L180,8 L200,5" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round"/>
                <path d="M0,45 L20,38 L40,42 L60,28 L80,32 L100,15 L120,22 L140,10 L160,18 L180,8 L200,5 L200,60 L0,60Z" fill="url(#heroChartGrad)"/>
              </svg>
              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>AI Confidence: 87%</span>
                <span className="text-emerald-400">● Bullish</span>
              </div>
            </FloatingCard>

            {/* Signal card */}
            <FloatingCard delay={0.4} className="absolute top-36 left-0 w-56">
              <p className="text-xs text-slate-500 mb-2">Market Signals</p>
              <div className="space-y-2">
                {[
                  { sym: 'ETH', sent: 'Bullish', color: 'text-emerald-400' },
                  { sym: 'SOL', sent: 'Bearish', color: 'text-rose-400' },
                  { sym: 'XRP', sent: 'Bullish', color: 'text-emerald-400' },
                ].map((s) => (
                  <div key={s.sym} className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{s.sym}</span>
                    <span className={`text-xs ${s.color}`}>{s.sent}</span>
                  </div>
                ))}
              </div>
            </FloatingCard>

            {/* Knowledge card */}
            <FloatingCard delay={0.6} className="absolute bottom-8 right-4 w-64">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-6 w-6 rounded-lg bg-violet-600/30 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                </div>
                <p className="text-xs font-semibold text-white">LLM Synthesis</p>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                "RSI divergence detected on BTC. Historical patterns suggest 72% probability of reversal within 48h."
              </p>
              <div className="mt-3 flex items-center gap-1.5">
                <div className="h-1.5 flex-1 rounded-full bg-slate-800">
                  <div className="h-full w-[72%] rounded-full bg-violet-500" />
                </div>
                <span className="text-xs text-slate-500">72%</span>
              </div>
            </FloatingCard>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </section>
  );
}
