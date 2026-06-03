const searchInput = document.getElementById('search');
const sectionList = document.getElementById('sectionList');
const pageList = document.getElementById('pageList');
const pageTitle = document.getElementById('pageTitle');
const pageType = document.getElementById('pageType');
const pageTags = document.getElementById('pageTags');
const pageStats = document.getElementById('pageStats');
const pageContent = document.getElementById('pageContent');
const detailCard = document.getElementById('detailCard');
const pageCount = document.getElementById('pageCount');

let pageIndex = [];
let activePage = null;

function parseMdTable(rows) {
  const cleaned = rows
    .map(row => row.trim())
    .filter(row => row && !row.startsWith('| --') && !row.includes('<!-- entries added by LLM during ingest -->'));

  const dataRows = cleaned.slice(2);
  return dataRows
    .map(row => {
      const columns = row.split('|').slice(1, -1).map(cell => cell.trim());
      return columns;
    })
    .filter(columns => columns.length > 0 && columns.some(cell => cell.length > 0));
}

function parseIndex(content) {
  const lines = content.split(/\r?\n/);
  const sections = {};
  let current = null;
  let tableLines = [];

  for (const line of lines) {
    const header = line.match(/^##\s+(.*)$/);
    if (header) {
      if (current) {
        sections[current] = parseMdTable(tableLines);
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
    sections[current] = parseMdTable(tableLines);
  }

  return {
    concepts: (sections['Concepts'] || []).map(cols => ({ type: 'concept', page: cols[0], tags: cols[1], confidence: cols[2], updated: cols[3] })),
    entities: (sections['Entities'] || []).map(cols => ({ type: 'entity', page: cols[0], tags: cols[1], updated: cols[2] })),
    summaries: (sections['Summaries'] || []).map(cols => ({ type: 'summary', page: cols[0], source: cols[1], topics: cols[2], created: cols[3] })),
    syntheses: (sections['Syntheses'] || []).map(cols => ({ type: 'synthesis', page: cols[0], compared: cols[1], created: cols[2] })),
  };
}

function buildIndex(index) {
  pageIndex = [
    ...index.concepts.map(item => ({ ...item, category: 'Concepts' })),
    ...index.entities.map(item => ({ ...item, category: 'Entities' })),
    ...index.summaries.map(item => ({ ...item, category: 'Summaries' })),
    ...index.syntheses.map(item => ({ ...item, category: 'Syntheses' })),
  ];

  renderSections();
  renderPageList(pageIndex);
  pageCount.textContent = `${pageIndex.length} pages`;
  const pageTotal = document.getElementById('pageTotal');
  const metricPages = document.getElementById('metricPages');
  const metricNotes = document.getElementById('metricNotes');
  const metricConcepts = document.getElementById('metricConcepts');
  if (pageTotal) {
    pageTotal.textContent = pageIndex.length;
  }
  if (metricPages) {
    metricPages.textContent = pageIndex.length;
  }
  if (metricNotes) {
    metricNotes.textContent = index.summaries.length + index.entities.length;
  }
  if (metricConcepts) {
    metricConcepts.textContent = index.concepts.length;
  }
}

function renderSections() {
  const categories = ['Concepts', 'Entities', 'Summaries', 'Syntheses'];
  sectionList.innerHTML = categories.map(category => {
    const count = pageIndex.filter(item => item.category === category).length;
    return `
      <div class="section-card" data-category="${category}">
        <h3>${category}</h3>
        <p>${count} pages</p>
      </div>
    `;
  }).join('');

  sectionList.querySelectorAll('.section-card').forEach(card => {
    card.addEventListener('click', () => {
      const category = card.dataset.category;
      const filtered = pageIndex.filter(item => item.category === category);
      renderPageList(filtered);
    });
  });
}

function renderPageList(pages) {
  pageList.innerHTML = pages.map((item, index) => `
    <button class="page-button" data-page="${item.page}" data-type="${item.type}" style="animation-delay: ${index * 40}ms">
      <h4>${item.page.replace(/-/g, ' ')}</h4>
      <p>${item.category} • ${item.tags || item.topics || item.compared || ''}</p>
    </button>
  `).join('');

  pageList.querySelectorAll('.page-button').forEach(button => {
    button.addEventListener('click', () => {
      const page = button.dataset.page;
      const type = button.dataset.type;
      selectPage(page, type);
      pageList.querySelectorAll('.page-button').forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
    });
  });
}

async function selectPage(page, type) {
  activePage = pageIndex.find(item => item.page === page && item.type === type);
  if (!activePage) {
    return;
  }

  const location = `/wiki/${type}s/${page}.md`;
  detailCard.classList.add('loading');
  pageContent.style.opacity = '0.25';

  try {
    const response = await fetch(location);
    const content = await response.text();
    pageTitle.textContent = activePage.page.replace(/-/g, ' ');
    pageType.textContent = activePage.category;
    pageTags.textContent = activePage.tags || activePage.topics || activePage.compared || '';
    pageStats.textContent = activePage.updated ? `Updated: ${activePage.updated}` : `Created: ${activePage.created || ''}`;
    pageContent.innerHTML = marked.parse(content);
  } catch (error) {
    pageContent.innerHTML = `<p>Unable to load page: ${error.message}</p>`;
  } finally {
    requestAnimationFrame(() => {
      detailCard.classList.remove('loading');
      pageContent.style.opacity = '1';
    });
  }
}

function filterPages(query) {
  const normalized = query.toLowerCase();
  const filtered = pageIndex.filter(item => {
    return item.page.toLowerCase().includes(normalized)
      || (item.tags && item.tags.toLowerCase().includes(normalized))
      || (item.topics && item.topics.toLowerCase().includes(normalized))
      || (item.compared && item.compared.toLowerCase().includes(normalized));
  });
  renderPageList(filtered);
  pageCount.textContent = `${filtered.length} pages`;
}

searchInput.addEventListener('input', event => {
  filterPages(event.target.value);
});

async function initialize() {
  try {
    const response = await fetch('/wiki/index.md');
    const content = await response.text();
    const index = parseIndex(content);
    buildIndex(index);
    document.body.classList.add('ready');
    if (pageIndex.length) {
      selectPage(pageIndex[0].page, pageIndex[0].type);
      pageList.querySelector('.page-button')?.classList.add('active');
    }
  } catch (error) {
    pageTitle.textContent = 'Unable to load wiki index';
    pageContent.innerHTML = `<p>${error.message}</p>`;
  }
}

initialize();
