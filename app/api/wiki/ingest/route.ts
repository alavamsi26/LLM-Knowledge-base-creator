import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { parseIndex, serializeIndex } from '@/lib/wiki';

const wikiRoot = path.join(process.cwd(), 'wiki');

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Local fallback extraction algorithm
function localExtract(title: string, content: string) {
  const sentences = content
    .split(/[.!?]\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);

  // Extract key points - find sentences containing important trading concepts
  const tradingKeywords = ['rsi', 'macd', 'price', 'volume', 'signal', 'indicator', 'strategy', 'backtest', 'model', 'llm', 'risk', 'trade', 'trend', 'reversal'];
  const matchedSentences = sentences.filter((s) =>
    tradingKeywords.some((kw) => s.toLowerCase().includes(kw))
  );

  const keyPoints = (matchedSentences.length > 0 ? matchedSentences : sentences)
    .slice(0, 4);

  // Parse sections/concepts out of headings
  const concepts: any[] = [];
  const entities: any[] = [];

  const headingMatches = [...content.matchAll(/^(?:##|###)\s+(.*)$/gm)];
  if (headingMatches.length > 0) {
    headingMatches.forEach((match) => {
      const hTitle = match[1].trim();
      const slug = slugify(hTitle);
      if (slug && slug !== 'key-points' && slug !== 'relevant-concepts' && slug !== 'source-metadata') {
        concepts.push({
          title: hTitle,
          definition: `A trading strategy or model component focusing on ${hTitle}, extracted from raw research logs.`,
          howItWorks: `The system analyzes ${hTitle} patterns in real-time to identify trend inflections and entry signals.`,
          whenToUse: `Deploy this logic under high-volatility conditions or clean trends.`,
          tags: ['extracted', 'strategy']
        });
      }
    });
  }

  // Scan text for standard entity keywords if none found in headers
  const entityKeywords = [
    { name: 'Binance', tags: ['exchange', 'tooling'] },
    { name: 'Coinbase', tags: ['exchange', 'tooling'] },
    { name: 'Obsidian', tags: ['tooling', 'obsidian'] },
    { name: 'Satoshi', tags: ['foundational', 'people'] },
    { name: 'Vitalik', tags: ['foundational', 'people'] },
  ];

  entityKeywords.forEach((ent) => {
    if (content.toLowerCase().includes(ent.name.toLowerCase())) {
      entities.push({
        title: ent.name,
        overview: `${ent.name} is a key platform or figure in decentralized finance and crypto research infrastructure.`,
        characteristics: `Provides data feeds, smart contract validation, or research organizing nodes.`,
        tags: ent.tags
      });
    }
  });

  // Default concepts/entities if none extracted
  if (concepts.length === 0) {
    concepts.push({
      title: title,
      definition: `A conceptual trading strategy centered on ${title}.`,
      howItWorks: `Operates by parsing market states and applying decision frameworks based on ${title} parameters.`,
      whenToUse: `Applicable when research suggests historical anomaly persistence.`,
      tags: ['strategy', 'emerging']
    });
  }

  return {
    keyPoints: keyPoints.length > 0 ? keyPoints : ['Extracted trade signal log.', 'Underwent automated semantic categorization.'],
    topics: concepts.map((c) => c.title.toLowerCase()).slice(0, 3).join(', ') || 'trading strategy',
    concepts,
    entities
  };
}

// LLM Ingestion via Gemini API
async function geminiExtract(content: string, apiKey: string) {
  const prompt = `You are a research bot that extracts structured trading metadata from a source document. 
Return a JSON object conforming to the schema below.

Document Content:
"""
${content}
"""

Ensure you output ONLY JSON in this format:
{
  "summary": {
    "keyPoints": ["bullet point 1", "bullet point 2"],
    "topics": "comma-separated topic list"
  },
  "concepts": [
    {
      "title": "Concept Name",
      "definition": "One paragraph definition",
      "howItWorks": "How it works in detail",
      "whenToUse": "Best environments/situations to use it",
      "tags": ["tag1", "tag2"]
    }
  ],
  "entities": [
    {
      "title": "Entity Name",
      "overview": "Overview of what this entity is",
      "characteristics": "Important attributes or properties",
      "tags": ["tag1", "tag2"]
    }
  ]
}`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API failed: ${errText}`);
  }

  const result = await res.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini API returned an empty candidate content');
  
  return JSON.parse(text.trim());
}

// LLM Ingestion via OpenAI API
async function openaiExtract(content: string, apiKey: string) {
  const prompt = `You are a research bot that extracts structured trading metadata from a source document. 
Return a JSON object conforming to the schema.

Document Content:
"""
${content}
"""`;

  const responseSchema = {
    type: 'object',
    properties: {
      summary: {
        type: 'object',
        properties: {
          keyPoints: { type: 'array', items: { type: 'string' } },
          topics: { type: 'string' }
        },
        required: ['keyPoints', 'topics']
      },
      concepts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            definition: { type: 'string' },
            howItWorks: { type: 'string' },
            whenToUse: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } }
          },
          required: ['title', 'definition', 'howItWorks', 'whenToUse', 'tags']
        }
      },
      entities: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            overview: { type: 'string' },
            characteristics: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } }
          },
          required: ['title', 'overview', 'characteristics', 'tags']
        }
      }
    },
    required: ['summary', 'concepts', 'entities']
  };

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You extract structured data from trading logs/documents in JSON format.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API failed: ${errText}`);
  }

  const result = await res.json();
  const text = result?.choices?.[0]?.message?.content;
  if (!text) throw new Error('OpenAI API returned an empty completion content');
  
  return JSON.parse(text.trim());
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, apiKey, apiProvider } = body;

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const slug = slugify(title);
    if (!slug) {
      return NextResponse.json({ error: 'Could not create a slug from title' }, { status: 400 });
    }

    // 1. Save the raw source file
    const rawDir = path.join(process.cwd(), 'raw');
    await fs.mkdir(rawDir, { recursive: true });
    const rawPath = path.join(rawDir, `${slug}.txt`);
    await fs.writeFile(rawPath, content, 'utf8');

    // 2. Perform extraction
    let extracted: any;
    let method = 'Local Rule-Based';

    if (apiKey && apiKey.trim()) {
      try {
        if (apiProvider === 'openai') {
          extracted = await openaiExtract(content, apiKey);
          method = 'GPT-4o-mini';
        } else {
          extracted = await geminiExtract(content, apiKey);
          method = 'Gemini 2.5 Flash';
        }
      } catch (err: any) {
        console.error(`LLM Ingestion failed, falling back to local: ${err.message}`);
        extracted = localExtract(title, content);
        method = `Local Fallback (LLM failed: ${err.message})`;
      }
    } else {
      extracted = localExtract(title, content);
    }

    const currentDate = new Date().toISOString().split('T')[0];

    // 3. Write summary file
    const summaryDir = path.join(wikiRoot, 'summaries');
    await fs.mkdir(summaryDir, { recursive: true });
    
    const summaryRelPath = `raw/${slug}.txt`;
    const summaryText = `---
title: "${title}"
type: summary
tags: [strategy, research]
created: ${currentDate}
updated: ${currentDate}
sources: ["${summaryRelPath}"]
confidence: high
---

## Key Points
${extracted.summary.keyPoints.map((p: string) => `- ${p}`).join('\n')}

## Relevant Concepts
${extracted.concepts.map((c: any) => `- [[concepts/${slugify(c.title)}]]`).join('\n')}

## Source Metadata
- **Type**: Research Document
- **Source File**: ${summaryRelPath}
- **Date**: ${currentDate}
`;

    await fs.writeFile(path.join(summaryDir, `${slug}.md`), summaryText, 'utf8');

    // 4. Write Concepts
    const conceptDir = path.join(wikiRoot, 'concepts');
    await fs.mkdir(conceptDir, { recursive: true });
    
    for (const c of extracted.concepts) {
      const cSlug = slugify(c.title);
      const cPath = path.join(conceptDir, `${cSlug}.md`);
      
      const cText = `---
title: "${c.title}"
type: concept
tags: [${(c.tags || ['strategy']).join(', ')}]
created: ${currentDate}
updated: ${currentDate}
sources: ["${summaryRelPath}"]
confidence: medium
---

## Definition
${c.definition}

## How It Works
${c.howItWorks}

## When To Use
${c.whenToUse}

## Related Concepts
- [[concepts/trading-llms]]

## Sources
- [[summaries/${slug}]]
`;
      await fs.writeFile(cPath, cText, 'utf8');
    }

    // 5. Write Entities
    const entityDir = path.join(wikiRoot, 'entities');
    await fs.mkdir(entityDir, { recursive: true });
    
    for (const e of extracted.entities) {
      const eSlug = slugify(e.title);
      const ePath = path.join(entityDir, `${eSlug}.md`);
      
      const eText = `---
title: "${e.title}"
type: entity
tags: [${(e.tags || ['organization']).join(', ')}]
created: ${currentDate}
updated: ${currentDate}
sources: ["${summaryRelPath}"]
---

## Overview
${e.overview}

## Characteristics
${e.characteristics}

## Related Entities
- [[entities/llm-agent]]
`;
      await fs.writeFile(ePath, eText, 'utf8');
    }

    // 6. Update master index
    const indexPath = path.join(wikiRoot, 'index.md');
    const rawIndex = await fs.readFile(indexPath, 'utf8');
    const indexData = parseIndex(rawIndex);

    // Append new entries to index if not already present
    // Summary
    if (!indexData.summaries.some((s) => s.page === slug)) {
      indexData.summaries.push({
        type: 'summary',
        page: slug,
        source: summaryRelPath,
        topics: extracted.summary.topics,
        created: currentDate
      });
    }

    // Concepts
    for (const c of extracted.concepts) {
      const cSlug = slugify(c.title);
      if (!indexData.concepts.some((item) => item.page === cSlug)) {
        indexData.concepts.push({
          type: 'concept',
          page: cSlug,
          tags: (c.tags || ['strategy']).join(', '),
          confidence: 'medium',
          updated: currentDate
        });
      }
    }

    // Entities
    for (const e of extracted.entities) {
      const eSlug = slugify(e.title);
      if (!indexData.entities.some((item) => item.page === eSlug)) {
        indexData.entities.push({
          type: 'entity',
          page: eSlug,
          tags: (e.tags || ['organization']).join(', '),
          updated: currentDate
        });
      }
    }

    // Write back index
    const newIndexText = serializeIndex(indexData);
    await fs.writeFile(indexPath, newIndexText, 'utf8');

    // 7. Append activity log
    const logPath = path.join(wikiRoot, 'log.md');
    const logTimestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
    
    let logAddition = `\n### [${logTimestamp}] Ingested "${title}" via ${method}\n`;
    logAddition += `- Source saved: \`raw/${slug}.txt\`\n`;
    logAddition += `- Summary created: \`[[summaries/${slug}]]\`\n`;
    if (extracted.concepts.length > 0) {
      logAddition += `- Concepts created/linked: ${extracted.concepts.map((c: any) => `\`[[concepts/${slugify(c.title)}]]\``).join(', ')}\n`;
    }
    if (extracted.entities.length > 0) {
      logAddition += `- Entities created/linked: ${extracted.entities.map((e: any) => `\`[[entities/${slugify(e.title)}]]\``).join(', ')}\n`;
    }

    await fs.appendFile(logPath, logAddition, 'utf8');

    return NextResponse.json({
      success: true,
      slug,
      method,
      summaryPage: `summaries/${slug}`,
      conceptsCount: extracted.concepts.length,
      entitiesCount: extracted.entities.length
    });

  } catch (error: any) {
    console.error('Ingestion endpoint error:', error);
    return NextResponse.json({ error: error.message || 'Ingestion failed' }, { status: 500 });
  }
}
