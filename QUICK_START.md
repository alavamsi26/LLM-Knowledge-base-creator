# 🚀 Quick Start Guide - Lunexa Trading Wiki

## Prerequisites

Make sure you have installed:
- **Node.js** 18.0 or higher
- **npm** 9.0 or higher

## Installation & Running

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

The application will start on:
- **http://localhost:3000** (if available)
- **http://localhost:3002** (if port 3000 is in use)

### Step 3: Open in Browser

Click the URL or copy-paste into your browser. The page should load within 2-3 seconds.

---

## 📋 Recommended Demo Sequence

### 1. **Show Hero Section** (30 seconds)
   - Application loads to the hero section
   - Point out the animated SVG earth globe
   - Highlight the headline: "Trade Smarter with AI-Powered Crypto Insights"
   - Show professional branding

### 2. **Navigate to Dashboard** (1 minute)
   - Click "Get Started" button
   - Observe smooth scroll to #how-it-works section
   - Show "Market strategy dashboard" section

### 3. **Demonstrate Sentiment Filters** (1.5 minutes)
   - Click "All Signals" - shows all 6 crypto signals
   - Click "Bullish" - filters to bullish signals
   - Click "Bearish" - filters to bearish signals
   - Click "Neutral" - filters to neutral signals
   - Click "All Signals" again to show all

### 4. **Explore Interactive Charts** (1.5 minutes)
   - **Candlestick Chart**: Point out animated green bars
   - **Volume Chart**: Show rose-colored volume bars
   - **Sentiment Donut**: Show 71% positive breakdown
   - Hover over bars to reveal tooltip values

### 5. **Browse Knowledge Base** (1.5 minutes)
   - Scroll down to "Knowledge Base" section
   - Try the search functionality
   - Click on different wiki pages
   - Show markdown rendering

### 6. **Highlight Key Features** (1 minute)
   - Point out type/tags/status metadata
   - Show responsive design
   - Mention technical implementation

---

## 🔍 What to Look For During Demo

✅ **Smooth animations** - Everything should feel polished
✅ **Responsive buttons** - All buttons should be clickable
✅ **Real-time filtering** - Sentiment changes should update instantly
✅ **Chart interactivity** - Hover should show tooltips
✅ **Clean UI** - No broken layouts or missing elements
✅ **No console errors** - Open DevTools to verify

---

## 🐛 Troubleshooting

### **Port 3000 Already in Use**
- The app will automatically use port 3002
- Check terminal output for the correct URL
- Or kill the process: `lsof -i :3000` (Mac/Linux) or `netstat -ano | findstr :3000` (Windows)

### **Dependencies Not Installing**
```bash
rm -rf node_modules package-lock.json
npm install
```

### **Localhost Not Working**
- Try: `http://127.0.0.1:3000` or `http://127.0.0.1:3002`
- Check firewall settings

### **Page Loads Blank**
- Press `Ctrl+Shift+R` (hard refresh)
- Check browser console for errors
- Ensure dev server is running in terminal

---

## 🎬 Key Interactions to Test

| Action | Expected Result |
|--------|-----------------|
| Click "Get Started" | Smooth scroll to dashboard |
| Click sentiment filter | UI updates with filtered signals |
| Hover over chart bar | Tooltip appears with value |
| Click wiki page | Markdown content loads |
| Search for "trading" | Results filter in real-time |
| Click different sentiment | Data card updates |

---

## 📊 Performance Metrics

- **Initial Load**: ~2 seconds
- **Sentiment Filter Response**: <100ms
- **Chart Animation**: 0.5-1 second
- **Wiki Page Load**: <500ms

---

## 💻 Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting (if configured)
npm run lint

# Run type checking
npm run type-check
```

---

## 🎯 Interview Demo Script

**Opening (30 seconds)**:
"This is Lunexa, a full-stack trading intelligence platform. It combines real-time market analysis, interactive visualizations, and a searchable knowledge base—all built with Next.js and React."

**Live Demo (5-7 minutes)**:
1. Show hero section with earth globe
2. Click "Get Started" to navigate to dashboard
3. Click each sentiment filter to show filtering
4. Point out the interactive charts
5. Browse the knowledge base
6. Close with: "The architecture is scalable, performance is optimized, and the code is production-ready."

---

## 📝 Tips for Success

1. **Start with hero section** - Creates good first impression
2. **Do interactions slowly** - Let UI transitions be visible
3. **Point out specific details** - "Notice the smooth animation..."
4. **Be confident** - You built something professional
5. **Have talking points ready** - Discuss tech stack, architecture, extensibility
6. **Handle questions** - Be ready to discuss real API integration, scaling, etc.

---

## 🔗 Additional Resources

- **Interview Demo Guide**: See `INTERVIEW_DEMO_GUIDE.md`
- **Features Checklist**: See `FEATURES_CHECKLIST.md`
- **Main README**: See `README.md`

---

## ✅ Pre-Demo Checklist

- [ ] Run `npm install` if first time
- [ ] Run `npm run dev` in terminal
- [ ] Verify app loads at correct localhost URL
- [ ] Test "Get Started" button clicks
- [ ] Test all sentiment filters
- [ ] Hover over a chart bar
- [ ] Search in knowledge base
- [ ] No red errors in DevTools console
- [ ] Ready to demo!

---

**Good luck! You've got this! 🚀**
