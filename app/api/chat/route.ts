import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { parseIndex, buildPageIndex } from '@/lib/wiki';

export const dynamic = 'force-dynamic';

type Message = { role: 'user' | 'assistant'; content: string };

// ─── Local rule-based fallback ─────────────────────────────────────────────
function localRespond(message: string, marketSignals: any[], pageIndex: any[]): string {
  const q = message.toLowerCase();

  // Price / signal queries
  const symbolMatches: Record<string, string> = {
    bitcoin: 'BTC', btc: 'BTC',
    ethereum: 'ETH', eth: 'ETH',
    solana: 'SOL', sol: 'SOL',
    ripple: 'XRP', xrp: 'XRP',
    cardano: 'ADA', ada: 'ADA',
    polkadot: 'DOT', dot: 'DOT',
  };

  for (const [keyword, sym] of Object.entries(symbolMatches)) {
    if (q.includes(keyword)) {
      const signal = marketSignals.find((s: any) => s.symbol === sym);
      if (signal) {
        const dir = signal.change >= 0 ? '▲' : '▼';
        const emoji = signal.sentiment === 'bullish' ? '🟢' : signal.sentiment === 'bearish' ? '🔴' : '🔵';
        return `${emoji} **${signal.symbol}/USDT** — $${signal.price.toLocaleString(undefined, { maximumFractionDigits: 2 })} (${dir} ${Math.abs(signal.change).toFixed(2)}%)\n\n**Sentiment**: ${signal.sentiment.charAt(0).toUpperCase() + signal.sentiment.slice(1)} · **Confidence**: ${signal.confidence}% · **Volume**: $${signal.volume.toLocaleString()}`;
      }
    }
  }

  // All signals / market overview
  if (q.includes('signal') || q.includes('market') || q.includes('all') || q.includes('overview')) {
    const lines = marketSignals.map((s: any) => {
      const dir = s.change >= 0 ? '▲' : '▼';
      const emoji = s.sentiment === 'bullish' ? '🟢' : s.sentiment === 'bearish' ? '🔴' : '🔵';
      return `${emoji} **${s.symbol}** $${s.price.toLocaleString(undefined, { maximumFractionDigits: 2 })} (${dir} ${Math.abs(s.change).toFixed(2)}%) — ${s.sentiment}`;
    });
    return `📊 **Live Market Signals**\n\n${lines.join('\n')}`;
  }

  // Wiki concept queries
  if (q.includes('concept') || q.includes('wiki') || q.includes('knowledge') || q.includes('list')) {
    const concepts = pageIndex.filter((p: any) => p.category === 'Concepts').map((p: any) => `• ${p.page.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}`);
    const entities = pageIndex.filter((p: any) => p.category === 'Entities').map((p: any) => `• ${p.page.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}`);
    return `📚 **Knowledge Base Index**\n\n**Concepts (${concepts.length})**\n${concepts.slice(0, 6).join('\n')}\n\n**Entities (${entities.length})**\n${entities.join('\n')}`;
  }

  // Summaries
  if (q.includes('summar') || q.includes('research') || q.includes('source')) {
    const summaries = pageIndex.filter((p: any) => p.category === 'Summaries').map((p: any) => `• ${p.page.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}`);
    return `📄 **Research Summaries (${summaries.length})**\n\n${summaries.join('\n')}`;
  }

  // Sentiment query
  if (q.includes('sentiment') || q.includes('bullish') || q.includes('bearish')) {
    const bullish = marketSignals.filter((s: any) => s.sentiment === 'bullish').map((s: any) => s.symbol);
    const bearish = marketSignals.filter((s: any) => s.sentiment === 'bearish').map((s: any) => s.symbol);
    const neutral = marketSignals.filter((s: any) => s.sentiment === 'neutral').map((s: any) => s.symbol);
    return `📈 **Current Market Sentiment**\n\n🟢 **Bullish**: ${bullish.join(', ') || 'None'}\n🔴 **Bearish**: ${bearish.join(', ') || 'None'}\n🔵 **Neutral**: ${neutral.join(', ') || 'None'}`;
  }

  // Best/top signal
  if (q.includes('best') || q.includes('top') || q.includes('highest') || q.includes('recommend')) {
    const top = [...marketSignals].sort((a, b) => b.confidence - a.confidence)[0];
    if (top) {
      return `⭐ **Highest Confidence Signal**\n\n**${top.symbol}** — Confidence: **${top.confidence}%**\nPrice: $${top.price.toLocaleString(undefined, { maximumFractionDigits: 2 })} · Sentiment: **${top.sentiment}**\n\nThis signal has the strongest AI confidence score right now.`;
    }
  }

  // Help / greet
  if (q.includes('hello') || q.includes('hi') || q.includes('help') || q.includes('what can')) {
    return `👋 **I'm your AI Trading Agent!**\n\nI can help you with:\n• 📊 Live prices — *"What is BTC price?"*\n• 🔍 Market overview — *"Show all signals"*\n• 📈 Sentiment analysis — *"What is bullish?"*\n• 📚 Wiki concepts — *"List concepts"*\n• ⭐ Top signals — *"Best signal?"*\n\nFor deeper AI analysis, add your API key in Settings ⚙️`;
  }

  // Default
  return `I can answer questions about live market prices and the knowledge base. Try asking:\n• "What is ETH price?"\n• "Show all signals"\n• "List wiki concepts"\n• "Current market sentiment"\n\nFor advanced AI answers, add your Gemini or OpenAI key in ⚙️ Settings.`;
}

// ─── Gemini LLM ────────────────────────────────────────────────────────────
async function geminiChat(messages: Message[], systemPrompt: string, apiKey: string): Promise<string> {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
    }),
  });

  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response from Gemini.';
}

// ─── OpenAI LLM ────────────────────────────────────────────────────────────
async function openaiChat(messages: Message[], systemPrompt: string, apiKey: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      max_tokens: 600,
    }),
  });

  if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || 'No response from OpenAI.';
}

// ─── Main handler ──────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const { message, history, apiKey, apiProvider } = await request.json();
    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Load live market data
    let marketSignals: any[] = [];
    try {
      const marketRes = await fetch(`${request.nextUrl.origin}/api/market`);
      const marketData = await marketRes.json();
      marketSignals = marketData?.signals || [];
    } catch {
      // Continue with empty signals on failure
    }

    // Load wiki index
    let pageIndex: any[] = [];
    try {
      const indexPath = path.join(process.cwd(), 'wiki', 'index.md');
      const rawIndex = await fs.readFile(indexPath, 'utf8');
      const wikiIndex = parseIndex(rawIndex);
      pageIndex = buildPageIndex(wikiIndex);
    } catch {
      // Continue without wiki on failure
    }

    const allMessages: Message[] = [...(history || []), { role: 'user', content: message }];

    // If API key provided, use LLM
    if (apiKey?.trim()) {
      const signalSummary = marketSignals
        .map((s: any) => `${s.symbol}: $${s.price.toLocaleString(undefined, { maximumFractionDigits: 2 })} (${s.change >= 0 ? '+' : ''}${s.change.toFixed(2)}%, ${s.sentiment}, confidence ${s.confidence}%)`)
        .join('\n');

      const conceptList = pageIndex
        .filter((p: any) => p.category === 'Concepts')
        .map((p: any) => `- ${p.page}`)
        .join('\n');

      const systemPrompt = `You are an expert AI trading assistant for the LLM Knowledge Base platform. You have access to real-time market data and a curated trading research wiki.

LIVE MARKET DATA (as of now):
${signalSummary || 'No live data available.'}

WIKI KNOWLEDGE BASE CONCEPTS:
${conceptList || 'No concepts indexed yet.'}

Guidelines:
- Answer concisely and professionally with relevant data from the context above.
- Format prices with $ and include % change when relevant.
- Use emojis sparingly for clarity (🟢 bullish, 🔴 bearish, 🔵 neutral).
- If asked about a specific crypto, use the live data above.
- If asked about trading concepts, reference the wiki knowledge base.
- Keep responses to 3-5 sentences unless a detailed breakdown is needed.`;

      let reply: string;
      if (apiProvider === 'openai') {
        reply = await openaiChat(allMessages, systemPrompt, apiKey);
      } else {
        reply = await geminiChat(allMessages, systemPrompt, apiKey);
      }

      return NextResponse.json({ reply });
    }

    // Offline local fallback
    const reply = localRespond(message, marketSignals, pageIndex);
    return NextResponse.json({ reply });

  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: error.message || 'Chat failed' }, { status: 500 });
  }
}
