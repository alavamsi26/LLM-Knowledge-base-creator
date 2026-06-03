import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { buildPageIndex, buildWikiCounts, parseIndex } from '@/lib/wiki';

const wikiRoot = path.join(process.cwd(), 'wiki');

export async function GET() {
  const indexPath = path.join(wikiRoot, 'index.md');
  const rawIndex = await fs.readFile(indexPath, 'utf8');
  const wikiIndex = parseIndex(rawIndex);
  const pageIndex = buildPageIndex(wikiIndex);
  const counts = buildWikiCounts(wikiIndex);
  return NextResponse.json({ pageIndex, counts });
}
