export type WikiConcept = {
  type: 'concept';
  page: string;
  tags: string;
  confidence: string;
  updated: string;
};

export type WikiEntity = {
  type: 'entity';
  page: string;
  tags: string;
  updated: string;
};

export type WikiSummary = {
  type: 'summary';
  page: string;
  source: string;
  topics: string;
  created: string;
};

export type WikiSynthesis = {
  type: 'synthesis';
  page: string;
  compared: string;
  created: string;
};

export type WikiIndex = {
  concepts: WikiConcept[];
  entities: WikiEntity[];
  summaries: WikiSummary[];
  syntheses: WikiSynthesis[];
};

export type WikiPageItem = (
  | WikiConcept
  | WikiEntity
  | WikiSummary
  | WikiSynthesis
) & {
  category: 'Concepts' | 'Entities' | 'Summaries' | 'Syntheses';
};

function parseMdTable(rows: string[]) {
  const cleaned = rows
    .map((row) => row.trim())
    .filter(
      (row) =>
        row &&
        !row.startsWith('| --') &&
        !row.includes('<!-- entries added by LLM during ingest -->')
    );

  const dataRows = cleaned.slice(2);

  return dataRows
    .map((row) => {
      const columns = row.split('|').slice(1, -1).map((cell) => cell.trim());
      return columns;
    })
    .filter((columns) => columns.length > 0 && columns.some((cell) => cell.length > 0));
}

export function parseIndex(content: string): WikiIndex {
  const lines = content.split(/\r?\n/);
  const sections: Record<string, string[]> = {};
  let current: string | null = null;
  let tableLines: string[] = [];

  for (const line of lines) {
    const header = line.match(/^##\s+(.*)$/);
    if (header) {
      if (current) {
        sections[current] = tableLines;
      }
      current = header[1].trim();
      tableLines = [];
      continue;
    }

    if (current && line.startsWith('|')) {
      tableLines.push(line);
    }
  }

  if (current) {
    sections[current] = tableLines;
  }

  return {
    concepts: parseMdTable(sections['Concepts'] || []).map((cols) => ({
      type: 'concept' as const,
      page: cols[0],
      tags: cols[1] || '',
      confidence: cols[2] || '',
      updated: cols[3] || '',
    })),
    entities: parseMdTable(sections['Entities'] || []).map((cols) => ({
      type: 'entity' as const,
      page: cols[0],
      tags: cols[1] || '',
      updated: cols[2] || '',
    })),
    summaries: parseMdTable(sections['Summaries'] || []).map((cols) => ({
      type: 'summary' as const,
      page: cols[0],
      source: cols[1] || '',
      topics: cols[2] || '',
      created: cols[3] || '',
    })),
    syntheses: parseMdTable(sections['Syntheses'] || []).map((cols) => ({
      type: 'synthesis' as const,
      page: cols[0],
      compared: cols[1] || '',
      created: cols[2] || '',
    })),
  };
}

export function buildPageIndex(index: WikiIndex): WikiPageItem[] {
  return [
    ...index.concepts.map((item) => ({ ...item, category: 'Concepts' as const })),
    ...index.entities.map((item) => ({ ...item, category: 'Entities' as const })),
    ...index.summaries.map((item) => ({ ...item, category: 'Summaries' as const })),
    ...index.syntheses.map((item) => ({ ...item, category: 'Syntheses' as const })),
  ];
}

export function buildWikiCounts(index: WikiIndex) {
  const pageIndex = buildPageIndex(index);
  return {
    total: pageIndex.length,
    pages: pageIndex.length,
    notes: index.summaries.length + index.entities.length,
    concepts: index.concepts.length,
    entities: index.entities.length,
    summaries: index.summaries.length,
    syntheses: index.syntheses.length,
  };
}

export function serializeIndex(index: WikiIndex): string {
  const lines: string[] = [
    '---',
    'title: "Knowledge Base Index"',
    'type: index',
    `updated: ${new Date().toISOString().split('T')[0]}`,
    '---',
    '',
    '# Knowledge Base Index',
    '',
    'Master catalog of all wiki pages. Every page in the wiki must have an entry here.',
    '',
    '## Concepts',
    '',
    '| Page | Tags | Confidence | Updated |',
    '|------|------|------------|---------|'
  ];

  for (const c of index.concepts) {
    lines.push(`| ${c.page} | ${c.tags} | ${c.confidence} | ${c.updated} |`);
  }
  if (index.concepts.length === 0) {
    lines.push('| <!-- entries added by LLM during ingest --> | | | |');
  }

  lines.push(
    '',
    '## Entities',
    '',
    '| Page | Tags | Updated |',
    '|------|------|---------|'
  );

  for (const e of index.entities) {
    lines.push(`| ${e.page} | ${e.tags} | ${e.updated} |`);
  }
  if (index.entities.length === 0) {
    lines.push('| <!-- entries added by LLM during ingest --> | | |');
  }

  lines.push(
    '',
    '## Summaries',
    '',
    '| Page | Source | Key Topics | Created |',
    '|------|--------|------------|---------|'
  );

  for (const s of index.summaries) {
    lines.push(`| ${s.page} | ${s.source} | ${s.topics} | ${s.created} |`);
  }
  if (index.summaries.length === 0) {
    lines.push('| <!-- entries added by LLM during ingest --> | | | |');
  }

  lines.push(
    '',
    '## Syntheses',
    '',
    '| Page | Pages Compared | Created |',
    '|------|----------------|---------|'
  );

  for (const s of index.syntheses) {
    lines.push(`| ${s.page} | ${s.compared} | ${s.created} |`);
  }
  if (index.syntheses.length === 0) {
    lines.push('| <!-- entries added by LLM during ingest --> | | |');
  }

  // Calculate statistics
  const totalPages = index.concepts.length + index.entities.length + index.summaries.length + index.syntheses.length;
  const sourcesSet = new Set<string>();
  for (const s of index.summaries) {
    if (s.source) sourcesSet.add(s.source);
  }
  const sourcesCount = sourcesSet.size;

  let highConf = 0, medConf = 0, lowConf = 0;
  for (const c of index.concepts) {
    if (c.confidence === 'high') highConf++;
    else if (c.confidence === 'medium') medConf++;
    else if (c.confidence === 'low') lowConf++;
  }

  lines.push(
    '',
    '## Statistics',
    '',
    `- **Total pages**: ${totalPages}`,
    `- **Concepts**: ${index.concepts.length}`,
    `- **Entities**: ${index.entities.length}`,
    `- **Summaries**: ${index.summaries.length}`,
    `- **Syntheses**: ${index.syntheses.length}`,
    `- **Sources ingested**: ${sourcesCount}`,
    `- **High confidence**: ${highConf}`,
    `- **Medium confidence**: ${medConf}`,
    `- **Low confidence**: ${lowConf}`
  );

  return lines.join('\n') + '\n';
}

