import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const wikiRoot = path.join(process.cwd(), 'wiki');
const allowedTypes = new Set(['concept', 'entity', 'summary', 'synthesis']);

function sanitizeSlug(value: string) {
  return /^[a-z0-9-]+$/.test(value) ? value : '';
}

export async function GET(request: NextRequest) {
  const type = sanitizeSlug(request.nextUrl.searchParams.get('type') || '');
  const page = sanitizeSlug(request.nextUrl.searchParams.get('page') || '');

  if (!type || !page || !allowedTypes.has(type)) {
    return NextResponse.json({ error: 'Invalid type or page' }, { status: 400 });
  }

  const fileName = type === 'summary' ? 'summaries' : type === 'synthesis' ? 'syntheses' : `${type}s`;
  const filePath = path.join(wikiRoot, fileName, `${page}.md`);

  try {
    const content = await fs.readFile(filePath, 'utf8');
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  }
}
