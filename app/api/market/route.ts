import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SYMBOL_MAP: Record<string, { id: string; symbol: string; sentimentFallback: 'bullish' | 'bearish' | 'neutral'; baseConfidence: number }> = {
  BTCUSDT: { id: '1', symbol: 'BTC', sentimentFallback: 'bullish', baseConfidence: 87 },
  ETHUSDT: { id: '2', symbol: 'ETH', sentimentFallback: 'bullish', baseConfidence: 82 },
  SOLUSDT: { id: '3', symbol: 'SOL', sentimentFallback: 'bearish', baseConfidence: 71 },
  ADAUSDT: { id: '4', symbol: 'ADA', sentimentFallback: 'neutral', baseConfidence: 64 },
  XRPUSDT: { id: '5', symbol: 'XRP', sentimentFallback: 'bullish', baseConfidence: 79 },
  DOTUSDT: { id: '6', symbol: 'DOT', sentimentFallback: 'neutral', baseConfidence: 68 },
};

const SYMBOLS = Object.keys(SYMBOL_MAP);

export async function GET() {
  try {
    const res = await fetch(`https://api.binance.us/api/v3/ticker/24hr?symbols=${JSON.stringify(SYMBOLS)}`, {
      next: { revalidate: 0 } // Bypass cache
    });
    
    if (!res.ok) {
      throw new Error(`Binance API returned status ${res.status}`);
    }
    
    const data = await res.json();
    if (!data || data.code || !Array.isArray(data)) {
      throw new Error(data?.msg || 'Invalid data structure received from Binance');
    }

    const signals = data.map((ticker: any) => {
      const config = SYMBOL_MAP[ticker.symbol];
      if (!config) return null;

      const price = parseFloat(ticker.lastPrice);
      const change = parseFloat(ticker.priceChangePercent);
      const volume = parseFloat(ticker.quoteVolume);
      
      // Determine sentiment based on change percentage
      let sentiment: 'bullish' | 'bearish' | 'neutral' = 'neutral';
      if (change >= 0.5) sentiment = 'bullish';
      else if (change <= -0.5) sentiment = 'bearish';

      // Compute a realistic confidence score
      const confidence = Math.min(99, Math.max(50, Math.round(config.baseConfidence + (change * 0.5))));

      return {
        id: config.id,
        symbol: config.symbol,
        price,
        change,
        sentiment,
        confidence,
        volume: Math.round(volume),
        timestamp: new Date().toISOString(),
      };
    }).filter(Boolean);

    return NextResponse.json({ signals });
  } catch (error: any) {
    console.error('Failed to fetch real-time market data:', error.message);
    
    // Fallback mock data structure
    const fallbackData = [
      { id: '1', symbol: 'BTC', price: 66571, change: -6.28, sentiment: 'bearish', confidence: 85, volume: 6793912, timestamp: new Date().toISOString() },
      { id: '2', symbol: 'ETH', price: 1851.4, change: -7.48, sentiment: 'bearish', confidence: 80, volume: 1716473, timestamp: new Date().toISOString() },
      { id: '3', symbol: 'SOL', price: 74.44, change: -7.99, sentiment: 'bearish', confidence: 73, volume: 326416, timestamp: new Date().toISOString() },
      { id: '4', symbol: 'ADA', price: 0.21, change: -6.99, sentiment: 'bearish', confidence: 66, volume: 155079, timestamp: new Date().toISOString() },
      { id: '5', symbol: 'XRP', price: 1.22, change: -5.18, sentiment: 'bearish', confidence: 77, volume: 1233561, timestamp: new Date().toISOString() },
      { id: '6', symbol: 'DOT', price: 1.08, change: -5.31, sentiment: 'bearish', confidence: 65, volume: 14528, timestamp: new Date().toISOString() },
    ];
    
    return NextResponse.json({ signals: fallbackData, isMock: true });
  }
}
