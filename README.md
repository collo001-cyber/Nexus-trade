# NEXUS.TRADE

A next-generation stock & crypto trading platform UI built with React + Vite.

## Features
- User authentication (sign in / register)
- Live simulated price charts with timeframe switcher
- Scrolling ticker tape
- Buy / sell order placement with order book
- Portfolio dashboard with P&L tracking
- Full trade history

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open http://localhost:5173
```

---

## Deploy to Vercel (recommended)

### Option A — GitHub (auto-deploy)
1. Push this folder to a GitHub repo
2. Go to https://vercel.com → New Project → Import repo
3. Vercel auto-detects Vite — just click **Deploy**
4. Your site is live in ~60 seconds

### Option B — Vercel CLI
```bash
npm install -g vercel
vercel
```

---

## Deploy to Netlify

### Option A — Drag & Drop
```bash
npm run build
```
Then drag the `dist/` folder to https://app.netlify.com/drop

### Option B — GitHub
1. Push to GitHub
2. Go to https://netlify.com → Add new site → Import from Git
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Click **Deploy**

---

## Project Structure

```
nexus-trade/
├── index.html          # HTML entry point
├── vite.config.js      # Vite config
├── package.json
├── vercel.json         # Vercel deployment config
├── netlify.toml        # Netlify deployment config
└── src/
    ├── main.jsx        # React entry point
    ├── App.jsx         # Main application
    └── index.css       # Global styles
```

---

## Next Steps (production upgrades)
- Connect real price API: [CoinGecko](https://coingecko.com/api) or [Alpaca](https://alpaca.markets)
- Add backend + database for real user accounts (Node.js + PostgreSQL)
- Real auth with JWT or OAuth (Auth0, Supabase)
- Replace SVG chart with [TradingView Lightweight Charts](https://tradingview.github.io/lightweight-charts/)
- Add WebSocket for true real-time prices
