// Mock trading data service for demo purposes
export type Sentiment = 'bullish' | 'bearish' | 'neutral';

export interface MarketSignal {
  id: string;
  symbol: string;
  price: number;
  change: number;
  sentiment: Sentiment;
  confidence: number;
  volume: number;
  timestamp: string;
}

export interface MarketData {
  signals: MarketSignal[];
  averageSentiment: Sentiment;
  volatility: 'calm' | 'volatile' | 'extreme';
  topSignals: MarketSignal[];
}

export const mockMarketData: MarketSignal[] = [
  {
    id: '1',
    symbol: 'BTC',
    price: 42580,
    change: 3.5,
    sentiment: 'bullish',
    confidence: 87,
    volume: 125400,
    timestamp: new Date().toISOString(),
  },
  {
    id: '2',
    symbol: 'ETH',
    price: 2245,
    change: 2.1,
    sentiment: 'bullish',
    confidence: 82,
    volume: 98600,
    timestamp: new Date().toISOString(),
  },
  {
    id: '3',
    symbol: 'SOL',
    price: 142.5,
    change: -1.2,
    sentiment: 'bearish',
    confidence: 71,
    volume: 45300,
    timestamp: new Date().toISOString(),
  },
  {
    id: '4',
    symbol: 'ADA',
    price: 0.95,
    change: 0.5,
    sentiment: 'neutral',
    confidence: 64,
    volume: 32100,
    timestamp: new Date().toISOString(),
  },
  {
    id: '5',
    symbol: 'XRP',
    price: 2.48,
    change: 1.8,
    sentiment: 'bullish',
    confidence: 79,
    volume: 156200,
    timestamp: new Date().toISOString(),
  },
  {
    id: '6',
    symbol: 'DOT',
    price: 7.8,
    change: -0.3,
    sentiment: 'neutral',
    confidence: 68,
    volume: 28900,
    timestamp: new Date().toISOString(),
  },
];

export const chartData = {
  candlestick: [48, 64, 38, 72, 54, 90, 60, 82, 56, 68],
  volume: [38, 52, 42, 68, 48, 78, 52, 72, 58, 64],
  sentiment: [71, 15, 14], // Long, Neutral, Short percentages
};

export function getMarketData(): MarketData {
  const bullish = mockMarketData.filter((s) => s.sentiment === 'bullish');
  const bearish = mockMarketData.filter((s) => s.sentiment === 'bearish');
  const neutral = mockMarketData.filter((s) => s.sentiment === 'neutral');

  const avgSentiment: Sentiment =
    bullish.length > bearish.length ? 'bullish' : bearish.length > neutral.length ? 'bearish' : 'neutral';

  return {
    signals: mockMarketData,
    averageSentiment: avgSentiment,
    volatility: 'volatile',
    topSignals: mockMarketData
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 3),
  };
}

export function filterBysentiment(sentiment: Sentiment | 'all'): MarketSignal[] {
  if (sentiment === 'all') return mockMarketData;
  return mockMarketData.filter((s) => s.sentiment === sentiment);
}

export function updateMockPrices(): void {
  mockMarketData.forEach((signal) => {
    const change = (Math.random() - 0.5) * 2;
    signal.price = signal.price * (1 + change / 100);
    signal.change = signal.change + change;
    signal.confidence = Math.min(99, Math.max(50, signal.confidence + (Math.random() - 0.5) * 10));
  });
}
