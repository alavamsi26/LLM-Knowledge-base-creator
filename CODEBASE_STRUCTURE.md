# 📁 Lunexa - Complete Codebase Structure

## Project Root Structure

```
LLM-Knowledge-base-creator/
├── app/
│   ├── layout.tsx                 # Root layout wrapper
│   ├── page.tsx                   # Home page component
│   ├── globals.css                # Global styles + Tailwind config
│   └── api/
│       └── wiki/
│           ├── route.ts           # GET /api/wiki - Returns wiki index
│           └── page/
│               └── route.ts       # GET /api/wiki/page - Returns page content
├── components/
│   └── ui/
│       ├── hero.tsx               # Hero section with earth globe
│       ├── KnowledgeBaseShell.tsx  # Main dashboard component
│       ├── InteractiveChart.tsx    # Reusable chart component
│       └── SentimentFilter.tsx     # Filter button group
├── lib/
│   ├── wiki.ts                    # Wiki parser & indexer
│   └── marketData.ts              # Mock market data service
├── wiki/
│   ├── index.md                   # Master wiki catalog
│   ├── concepts/                  # Trading concepts
│   ├── entities/                  # Trading entities
│   ├── summaries/                 # Summary pages
│   ├── syntheses/                 # Synthesis pages
│   └── journal/
│       └── template.md            # Journal template
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript config
├── next.config.js                 # Next.js config
├── tailwind.config.ts             # Tailwind CSS config
├── INTERVIEW_DEMO_GUIDE.md        # Detailed demo script
├── FEATURES_CHECKLIST.md          # Complete features list
└── QUICK_START.md                 # Quick start guide
```

---

## 📄 Key Files Explained

### Core Application Files

#### `app/page.tsx` (26 lines)
**Purpose**: Root home page component
**What it does**:
- Imports Hero and KnowledgeBaseShell components
- Renders them in a main container
- Applies consistent styling and spacing

**Key code**:
```tsx
export default function Home() {
  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <Globe3D />
      <KnowledgeBaseShell />
    </main>
  );
}
```

---

#### `components/ui/hero.tsx` (140+ lines)
**Purpose**: Hero section with earth globe, headline, and CTA buttons
**Features**:
- Animated SVG earth globe (no external images)
- Smooth scroll navigation function
- Gradient backgrounds and effects
- Framer Motion animations
- Responsive button layout

**Key interactions**:
- "Get Started" button scrolls to #how-it-works
- "Learn how it works" anchor link
- Smooth scroll behavior on click

**Technologies**:
- Framer Motion for animations
- Inline SVG with radial gradient
- Tailwind CSS for styling

---

#### `components/ui/KnowledgeBaseShell.tsx` (400+ lines)
**Purpose**: Main dashboard with ALL interactive features
**Components**:
1. Left Sidebar
   - LLM branding
   - Search input
   - Statistics cards
   - Category buttons

2. Center Dashboard
   - Sentiment filter buttons (All, Bullish, Bearish, Neutral)
   - Market signal card
   - Interactive charts (Candlestick, Volume, Sentiment)

3. Bottom Section
   - Knowledge base browser
   - Page details panel
   - Markdown content viewer

**State Management**:
```tsx
const [marketData, setMarketData] = useState<MarketSignal[]>([]);
const [sentimentFilter, setSentimentFilter] = useState<'all' | 'bullish' | 'bearish' | 'neutral'>('all');
const [selectedSignal, setSelectedSignal] = useState<MarketSignal | null>(null);
```

**Key Features**:
- Real-time sentiment filtering
- Responsive trading signals list
- Interactive chart rendering
- Wiki page loading and rendering
- Markdown parsing with proper styling

---

#### `components/ui/InteractiveChart.tsx` (140+ lines)
**Purpose**: Reusable interactive chart component
**Props**:
```tsx
interface InteractiveChartProps {
  type: 'candlestick' | 'volume' | 'line';
  label: string;
  status: 'Bullish' | 'Bearish' | 'Neutral';
  statusColor: 'emerald' | 'rose' | 'sky';
  subtitle: string;
  data?: number[];
  animate?: boolean;
}
```

**Features**:
- Animated bar rendering
- Hover tooltips
- Color-coded bars based on status
- Smooth transitions
- Fully reusable across the app

**Used for**:
- Market candlestick chart
- Volume overview chart

---

#### `components/ui/SentimentFilter.tsx` (40+ lines)
**Purpose**: Filter button group for sentiment selection
**Features**:
- 4 filter options: All Signals, Bullish, Bearish, Neutral
- Active state highlighting
- Color-coded buttons
- Smooth hover effects
- Accessible button elements

```tsx
interface SentimentFilterProps {
  onFilter: (sentiment: 'all' | 'bullish' | 'bearish' | 'neutral') => void;
  activeSentiment: 'all' | 'bullish' | 'bearish' | 'neutral';
}
```

---

### Library & Service Files

#### `lib/marketData.ts` (120+ lines)
**Purpose**: Mock market data service and utilities
**Exports**:
- `mockMarketData`: Array of 6 crypto signals (BTC, ETH, SOL, ADA, XRP, DOT)
- `chartData`: Preset chart values for candlestick, volume, sentiment
- `getMarketData()`: Returns formatted market data
- `filterBysentiment()`: Filters signals by sentiment
- `updateMockPrices()`: Simulates price updates

**Signal Structure**:
```tsx
interface MarketSignal {
  id: string;
  symbol: string;
  price: number;
  change: number;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  volume: number;
  timestamp: string;
}
```

---

#### `lib/wiki.ts` (180+ lines)
**Purpose**: Wiki parsing and indexing logic
**Key Functions**:
- `parseIndex()`: Parses wiki/index.md into structured data
- `parseMdTable()`: Extracts markdown table columns
- `buildPageIndex()`: Flattens wiki pages with categories
- `buildWikiCounts()`: Totals pages by category

**Output**:
```tsx
type WikiIndex = {
  pageIndex: WikiPageItem[];
  counts: WikiCounts;
}
```

---

#### `app/globals.css` (100+ lines)
**Purpose**: Global styles and Tailwind configuration
**Includes**:
- Dark theme setup
- Neumorphic button styles
- Markdown prose styling
  - Headings, paragraphs, lists
  - Code blocks, links, blockquotes
- Custom gradient backgrounds

---

### API Routes

#### `app/api/wiki/route.ts` (20 lines)
**Purpose**: GET endpoint returning wiki index
**Response**:
```json
{
  "pageIndex": [
    { "page": "trading-llms", "type": "concept", "category": "Concepts", ... }
  ],
  "counts": {
    "total": 12,
    "concepts": 8,
    "entities": 2,
    "summaries": 2,
    "syntheses": 0
  }
}
```

---

#### `app/api/wiki/page/route.ts` (26 lines)
**Purpose**: GET endpoint returning individual page content
**Query Params**:
- `type`: 'concept' | 'entity' | 'summary' | 'synthesis'
- `page`: Page slug (e.g., 'trading-llms')

**Response**: Plain text markdown content

---

### Configuration Files

#### `package.json`
**Key Dependencies**:
- `next@15.5.19` - React framework
- `react@18.3.1` - React library
- `typescript@5.5.4` - Type safety
- `tailwindcss@3.4.4` - Styling
- `framer-motion@12.40.0` - Animations
- `marked@18.0.4` - Markdown parsing

---

#### `tsconfig.json`
- Strict TypeScript settings
- Path aliases: `@/*` → `/` (for imports)
- Target: ES2020
- Module: ESNext

---

#### `tailwind.config.ts`
- Dark mode enabled by default
- Custom color palette (indigo, slate, purple)
- Extended theme with custom values
- CSS variable generation for dynamic theming

---

## 🎯 Data Flow Diagram

```
User Interaction
    ↓
Button Click / Input Change
    ↓
React State Update
    ↓
Component Re-render (with useMemo optimization)
    ↓
Market Data Filtering / Chart Update
    ↓
UI Updates (smooth transitions)
    ↓
User Sees Result
```

---

## 🔄 Component Hierarchy

```
Home (app/page.tsx)
├── Globe3D (hero.tsx)
│   ├── SVG Earth Globe
│   ├── Headline
│   ├── CTA Buttons
│   └── Dashboard Preview
└── KnowledgeBaseShell (KnowledgeBaseShell.tsx)
    ├── Sidebar
    │   ├── LLM Branding
    │   ├── Search Input
    │   ├── Stats Cards
    │   └── Category Buttons
    ├── Dashboard
    │   ├── SentimentFilter (SentimentFilter.tsx)
    │   ├── Market Signal Card
    │   ├── InteractiveChart (Candlestick)
    │   ├── InteractiveChart (Volume)
    │   └── Sentiment Split Chart
    └── Knowledge Base
        ├── Wiki Page List
        └── Page Details
            └── Markdown Content
```

---

## 💾 State Management

**Global Component State** (in KnowledgeBaseShell):
- Wiki index and pages
- Current active page
- Search query
- Market signals
- Sentiment filter
- Selected signal

**Local Component State** (in InteractiveChart):
- Animated data values
- Hovered bar index

---

## 🎨 Styling Architecture

1. **Global Styles** (`globals.css`)
   - Dark theme foundation
   - Custom components
   - Prose styling

2. **Tailwind Utilities**
   - Responsive design
   - Color system
   - Spacing and sizing

3. **Inline Styles** (Tailwind classes)
   - Component-specific styling
   - Responsive adjustments

4. **CSS-in-JS** (Framer Motion)
   - Animations
   - Transitions

---

## 📊 Performance Optimizations

1. **React.useMemo**
   - Filtered pages calculation
   - Sentiment statistics
   - Filtered signals

2. **Component Splitting**
   - InteractiveChart (reusable)
   - SentimentFilter (isolated)
   - Hero (separate from dashboard)

3. **Lazy Loading**
   - Wiki pages loaded on demand
   - Markdown rendered as needed

4. **No External Images**
   - SVG earth globe (inline)
   - No CDN dependencies

---

## 🚀 Extensibility Points

### Easy to Add:
1. **Real Market APIs**
   - Replace marketData.ts with API calls
   - Use SWR or React Query

2. **User Authentication**
   - Add NextAuth.js
   - Store user preferences

3. **Database Integration**
   - Prisma ORM
   - PostgreSQL or MongoDB

4. **Advanced Features**
   - Real-time WebSockets
   - Alert system
   - Portfolio tracking

---

## 📚 File Size Summary

| File | Lines | Purpose |
|------|-------|---------|
| KnowledgeBaseShell.tsx | 400+ | Main dashboard |
| hero.tsx | 140+ | Hero section |
| marketData.ts | 120+ | Data service |
| wiki.ts | 180+ | Wiki parser |
| InteractiveChart.tsx | 140+ | Chart component |
| SentimentFilter.tsx | 40+ | Filter buttons |
| globals.css | 100+ | Global styles |

**Total Production Code**: ~1100 lines (clean, typed, documented)

---

## ✅ Code Quality

- ✅ Full TypeScript typing
- ✅ No `any` types
- ✅ Error handling
- ✅ Loading states
- ✅ Responsive design
- ✅ Accessibility features
- ✅ Clean component structure
- ✅ Reusable components
- ✅ Performance optimized

---

Generated: 2026-06-02
Status: Production Ready ✅
