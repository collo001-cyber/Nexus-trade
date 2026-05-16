import { useState, useEffect, useRef } from "react";

// ── Static asset data ─────────────────────────────────────────────────────────
const ASSETS = [
  { sym: "BTC",  name: "Bitcoin",  price: 68420, color: "#f7931a", bg: "rgba(247,147,26,.15)" },
  { sym: "ETH",  name: "Ethereum", price: 3540,  color: "#627eea", bg: "rgba(98,126,234,.15)" },
  { sym: "SOL",  name: "Solana",   price: 178,   color: "#9945ff", bg: "rgba(153,69,255,.15)" },
  { sym: "AAPL", name: "Apple",    price: 214,   color: "#a8d8a8", bg: "rgba(168,216,168,.15)" },
  { sym: "NVDA", name: "NVIDIA",   price: 875,   color: "#76b900", bg: "rgba(118,185,0,.15)" },
  { sym: "TSLA", name: "Tesla",    price: 248,   color: "#cc0000", bg: "rgba(204,0,0,.15)" },
];

function genCandles(base, n = 60) {
  let p = base;
  return Array.from({ length: n }, (_, i) => {
    const chg = (Math.random() - 0.49) * p * 0.025;
    p = Math.max(p * 0.5, p + chg);
    return { t: i, c: +p.toFixed(2) };
  });
}

// ── Sub-components ────────────────────────────────────────────────────────────
function MiniSparkline({ data, up, width = 80, height = 30 }) {
  if (!data || data.length < 2) return null;
  const vals = data.map(d => d.c);
  const min = Math.min(...vals), max = Math.max(...vals);
  const range = max - min || 1;
  const pts = vals.map((v, i) =>
    `${(i / (vals.length - 1)) * width},${height - ((v - min) / range) * height}`
  ).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline fill="none" stroke={up ? "#00e676" : "#ff3d5a"} strokeWidth="1.5" points={pts} />
    </svg>
  );
}

function PriceChart({ asset, candles, tf, onTf }) {
  const TFS = ["1H", "4H", "1D", "1W"];
  const vals = candles.map(d => d.c);
  const min = Math.min(...vals), max = Math.max(...vals);
  const range = max - min || 1;
  const W = 600, H = 180;
  const pts = vals.map((v, i) =>
    `${(i / (vals.length - 1)) * W},${H - ((v - min) / range) * H}`
  ).join(" ");
  const last = vals[vals.length - 1], first = vals[0];
  const up = last >= first;
  const color = up ? "#00e676" : "#ff3d5a";
  const pct = Math.abs(((last - first) / first) * 100).toFixed(2);

  return (
    <div className="card chart-wrap fade-up">
      <div className="chart-header">
        <div>
          <div className="chart-title">{asset.name} / USD</div>
          <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>
            <span className="live-dot" style={{ marginRight: 6 }} />LIVE
          </div>
        </div>
        <div className="timeframes">
          {TFS.map(t => (
            <button key={t} className={`tf-btn${tf === t ? " active" : ""}`} onClick={() => onTf(t)}>{t}</button>
          ))}
        </div>
      </div>
      <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="cgrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity=".25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon fill="url(#cgrad)" points={`0,${H} ${pts} ${W},${H}`} />
        <polyline fill="none" stroke={color} strokeWidth="2" points={pts}
          style={{ strokeDasharray: 2000, animation: "chartDraw 1.2s ease both" }} />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 10, color: "var(--muted)" }}>
        <span>${min.toLocaleString()}</span>
        <span style={{ color, fontWeight: 600 }}>{up ? "▲" : "▼"} {pct}%</span>
        <span>${max.toLocaleString()}</span>
      </div>
    </div>
  );
}

function Ticker({ prices }) {
  const doubled = [...ASSETS, ...ASSETS];
  return (
    <div className="ticker-wrap">
      <div className="ticker-track">
        {doubled.map((a, i) => {
          const chg = ((Math.random() - 0.48) * 2).toFixed(2);
          return (
            <div key={i} className="ticker-item">
              <span className="ticker-sym">{a.sym}</span>
              <span className="ticker-price">${(prices[a.sym] || a.price).toLocaleString()}</span>
              <span className={parseFloat(chg) >= 0 ? "up" : "down"}>{chg >= 0 ? "+" : ""}{chg}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Auth Screen ───────────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [tab, setTab]     = useState("login");
  const [email, setEmail] = useState("demo@nexus.trade");
  const [pass, setPass]   = useState("password");
  const [name, setName]   = useState("");

  const handle = () => {
    if (tab === "register" && !name.trim()) return;
    onAuth({ name: name.trim() || email.split("@")[0], email });
  };

  return (
    <div className="auth-shell">
      <div className="auth-bg" />
      <div className="auth-grid" />
      <div className="auth-card fade-up">
        <div className="auth-logo">NEXUS<span>.</span>TRADE</div>
        <div className="auth-sub">Next-generation trading infrastructure</div>

        <div className="auth-tabs">
          <button className={`auth-tab${tab === "login" ? " active" : ""}`} onClick={() => setTab("login")}>Sign In</button>
          <button className={`auth-tab${tab === "register" ? " active" : ""}`} onClick={() => setTab("register")}>Register</button>
        </div>

        {tab === "register" && (
          <div className="field-wrap">
            <div className="field-label">FULL NAME</div>
            <input className="field-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
        )}
        <div className="field-wrap">
          <div className="field-label">EMAIL</div>
          <input className="field-input" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="field-wrap">
          <div className="field-label">PASSWORD</div>
          <input className="field-input" type="password" value={pass} onChange={e => setPass(e.target.value)} />
        </div>

        <button className="auth-btn" onClick={handle}>
          {tab === "login" ? "Access Platform →" : "Create Account →"}
        </button>
        <div style={{ marginTop: 16, fontSize: 10, color: "var(--muted)", textAlign: "center" }}>
          Demo credentials pre-filled · No real money involved
        </div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "DASHBOARD", icon: "◈" },
  { id: "markets",   label: "MARKETS",   icon: "◉" },
  { id: "trade",     label: "TRADE",     icon: "⇄" },
  { id: "portfolio", label: "PORTFOLIO", icon: "▦" },
  { id: "history",   label: "HISTORY",   icon: "≡" },
];

export default function App() {
  const [user,          setUser]          = useState(null);
  const [page,          setPage]          = useState("dashboard");
  const [prices,        setPrices]        = useState(() => Object.fromEntries(ASSETS.map(a => [a.sym, a.price])));
  const [candles,       setCandles]       = useState(() => Object.fromEntries(ASSETS.map(a => [a.sym, genCandles(a.price)])));
  const [selectedAsset, setSelectedAsset] = useState(ASSETS[0]);
  const [tf,            setTf]            = useState("1D");
  const [wallet,        setWallet]        = useState(25000);
  const [holdings,      setHoldings]      = useState({});
  const [trades,        setTrades]        = useState([]);
  const [orderSide,     setOrderSide]     = useState("buy");
  const [orderType,     setOrderType]     = useState("market");
  const [orderQty,      setOrderQty]      = useState("");
  const [orderAsset,    setOrderAsset]    = useState("BTC");
  const [toasts,        setToasts]        = useState([]);
  const tickRef = useRef(null);

  // Live price simulation
  useEffect(() => {
    tickRef.current = setInterval(() => {
      setPrices(prev => {
        const next = { ...prev };
        ASSETS.forEach(a => {
          const delta = (Math.random() - 0.495) * prev[a.sym] * 0.003;
          next[a.sym] = Math.max(1, +(prev[a.sym] + delta).toFixed(2));
        });
        return next;
      });
      setCandles(prev => {
        const next = { ...prev };
        ASSETS.forEach(a => {
          const arr  = [...prev[a.sym]];
          const last = arr[arr.length - 1];
          const delta = (Math.random() - 0.495) * last.c * 0.005;
          arr.push({ t: last.t + 1, c: Math.max(1, +(last.c + delta).toFixed(2)) });
          if (arr.length > 80) arr.shift();
          next[a.sym] = arr;
        });
        return next;
      });
    }, 2000);
    return () => clearInterval(tickRef.current);
  }, []);

  const addToast = (msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const placeOrder = () => {
    const qty   = parseFloat(orderQty);
    if (!qty || qty <= 0) return addToast("Enter a valid quantity", "error");
    const price = prices[orderAsset];
    const total = qty * price;

    if (orderSide === "buy") {
      if (total > wallet) return addToast("Insufficient balance", "error");
      setWallet(w => +(w - total).toFixed(2));
      setHoldings(h => {
        const prev   = h[orderAsset] || { qty: 0, avgPrice: 0 };
        const newQty = prev.qty + qty;
        const newAvg = ((prev.qty * prev.avgPrice) + (qty * price)) / newQty;
        return { ...h, [orderAsset]: { qty: newQty, avgPrice: newAvg } };
      });
      addToast(`✓ Bought ${qty} ${orderAsset} @ $${price.toLocaleString()}`);
    } else {
      const held = (holdings[orderAsset] || {}).qty || 0;
      if (qty > held) return addToast("Insufficient holdings", "error");
      setWallet(w => +(w + total).toFixed(2));
      setHoldings(h => {
        const prev   = h[orderAsset];
        const newQty = prev.qty - qty;
        if (newQty <= 0) {
          const { [orderAsset]: _, ...rest } = h;
          return rest;
        }
        return { ...h, [orderAsset]: { ...prev, qty: newQty } };
      });
      addToast(`✓ Sold ${qty} ${orderAsset} @ $${price.toLocaleString()}`);
    }

    setTrades(t => [{
      id: Date.now(), side: orderSide.toUpperCase(), asset: orderAsset,
      qty, price, total: +total.toFixed(2),
      time: new Date().toLocaleTimeString()
    }, ...t].slice(0, 50));
    setOrderQty("");
  };

  const portfolioValue = Object.entries(holdings).reduce(
    (sum, [sym, h]) => sum + h.qty * (prices[sym] || 0), 0
  );
  const totalValue = wallet + portfolioValue;

  if (!user) return <AuthScreen onAuth={setUser} />;

  const initials = user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="app-shell">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="logo">NEXUS<span>.</span></div>
        {NAV.map(n => (
          <div key={n.id}
            className={`nav-item${page === n.id ? " active" : ""}`}
            onClick={() => setPage(n.id)}>
            <span className="nav-icon">{n.icon}</span>
            {n.label}
          </div>
        ))}
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar">{initials}</div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text)", fontWeight: 600 }}>{user.name}</div>
              <div className="user-name">PRO ACCOUNT</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="main">
        <div className="topbar">
          <div className="topbar-title">{NAV.find(n => n.id === page)?.label}</div>
          <div className="topbar-right">
            <span style={{ fontSize: 10, color: "var(--muted)" }}>
              <span className="live-dot" style={{ marginRight: 6 }} />MARKETS OPEN
            </span>
            <div className="wallet-chip">
              💳 ${wallet.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div className="page">

          {/* ── DASHBOARD ─────────────────────────────────────────────────── */}
          {page === "dashboard" && (
            <div className="fade-up">
              <div className="stat-grid">
                {[
                  { label: "TOTAL EQUITY",    value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,      change: "+2.41%", up: true },
                  { label: "CASH BALANCE",    value: `$${wallet.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,           change: "",       up: true },
                  { label: "PORTFOLIO",       value: `$${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,   change: "",       up: portfolioValue > 0 },
                  { label: "OPEN POSITIONS",  value: Object.keys(holdings).length,                                                   change: `${trades.length} trades`, up: true },
                ].map((s, i) => (
                  <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.07}s` }}>
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-value">{s.value}</div>
                    {s.change && <div className={`stat-change ${s.up ? "up" : "down"}`}>{s.change}</div>}
                  </div>
                ))}
              </div>

              <Ticker prices={prices} />
              <PriceChart asset={selectedAsset} candles={candles[selectedAsset.sym]} tf={tf} onTf={setTf} />

              <div style={{ marginTop: 20 }}>
                <div className="section-title">MARKET OVERVIEW</div>
                <div className="card">
                  <table className="market-table">
                    <thead>
                      <tr><th>ASSET</th><th>PRICE</th><th>24H</th><th>TREND</th><th>ACTION</th></tr>
                    </thead>
                    <tbody>
                      {ASSETS.map(a => {
                        const price  = prices[a.sym];
                        const cands  = candles[a.sym];
                        const chg    = cands ? ((cands[cands.length - 1].c - cands[0].c) / cands[0].c * 100).toFixed(2) : "0.00";
                        const up     = parseFloat(chg) >= 0;
                        return (
                          <tr key={a.sym} onClick={() => { setSelectedAsset(a); setPage("trade"); }}>
                            <td>
                              <div className="asset-name">
                                <div className="asset-icon" style={{ background: a.bg, color: a.color }}>{a.sym[0]}</div>
                                <div>
                                  <div style={{ fontWeight: 600 }}>{a.sym}</div>
                                  <div style={{ fontSize: 10, color: "var(--muted)" }}>{a.name}</div>
                                </div>
                              </div>
                            </td>
                            <td style={{ fontWeight: 600 }}>${price?.toLocaleString()}</td>
                            <td className={up ? "up" : "down"}>{up ? "+" : ""}{chg}%</td>
                            <td><MiniSparkline data={cands} up={up} /></td>
                            <td>
                              <button
                                onClick={e => { e.stopPropagation(); setOrderAsset(a.sym); setOrderSide("buy"); setPage("trade"); }}
                                style={{ padding: "4px 12px", borderRadius: 6, border: "1px solid var(--green)",
                                  background: "transparent", color: "var(--green)", fontSize: 10,
                                  cursor: "pointer", fontFamily: "var(--font-mono)" }}>
                                BUY
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── MARKETS ───────────────────────────────────────────────────── */}
          {page === "markets" && (
            <div className="fade-up">
              <Ticker prices={prices} />
              <div className="section-title">ALL MARKETS</div>
              <div className="card">
                <table className="market-table">
                  <thead>
                    <tr><th>ASSET</th><th>PRICE</th><th>CHANGE</th><th>TREND</th><th>VOLUME</th></tr>
                  </thead>
                  <tbody>
                    {ASSETS.map(a => {
                      const price = prices[a.sym];
                      const cands = candles[a.sym];
                      const chg   = cands ? ((cands[cands.length - 1].c - cands[0].c) / cands[0].c * 100).toFixed(2) : "0.00";
                      const up    = parseFloat(chg) >= 0;
                      const vol   = (Math.random() * 1e9 + 1e8).toFixed(0);
                      return (
                        <tr key={a.sym} onClick={() => { setSelectedAsset(a); setPage("trade"); }}>
                          <td>
                            <div className="asset-name">
                              <div className="asset-icon" style={{ background: a.bg, color: a.color }}>{a.sym[0]}</div>
                              <div>
                                <div style={{ fontWeight: 600 }}>{a.sym}</div>
                                <div style={{ fontSize: 10, color: "var(--muted)" }}>{a.name}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ fontWeight: 600 }}>${price?.toLocaleString()}</td>
                          <td className={up ? "up" : "down"} style={{ fontWeight: 600 }}>{up ? "+" : ""}{chg}%</td>
                          <td><MiniSparkline data={cands} up={up} /></td>
                          <td style={{ color: "var(--muted)" }}>${(vol / 1e6).toFixed(1)}M</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── TRADE ─────────────────────────────────────────────────────── */}
          {page === "trade" && (
            <div className="fade-up">
              <PriceChart asset={selectedAsset} candles={candles[selectedAsset.sym]} tf={tf} onTf={setTf} />
              <div style={{ marginTop: 20 }}>
                <div className="order-grid">
                  {/* Order form */}
                  <div className="card order-card">
                    <div className="order-title">PLACE ORDER</div>
                    <div className="order-tabs">
                      <div className={`order-tab buy${orderSide === "buy" ? " active" : ""}`}  onClick={() => setOrderSide("buy")}>BUY</div>
                      <div className={`order-tab sell${orderSide === "sell" ? " active" : ""}`} onClick={() => setOrderSide("sell")}>SELL</div>
                    </div>
                    <div className="field-wrap">
                      <div className="field-label">ASSET</div>
                      <select className="field-input select-input" value={orderAsset}
                        onChange={e => { setOrderAsset(e.target.value); setSelectedAsset(ASSETS.find(a => a.sym === e.target.value)); }}>
                        {ASSETS.map(a => <option key={a.sym} value={a.sym}>{a.sym} — {a.name}</option>)}
                      </select>
                    </div>
                    <div className="field-wrap">
                      <div className="field-label">ORDER TYPE</div>
                      <select className="field-input select-input" value={orderType} onChange={e => setOrderType(e.target.value)}>
                        <option value="market">Market Order</option>
                        <option value="limit">Limit Order</option>
                        <option value="stop">Stop Order</option>
                      </select>
                    </div>
                    <div className="field-wrap">
                      <div className="field-label">QUANTITY</div>
                      <input className="field-input" type="number" value={orderQty}
                        onChange={e => setOrderQty(e.target.value)} placeholder="0.00" step="0.01" min="0" />
                    </div>
                    {orderQty && (
                      <div style={{ background: "var(--surface2)", borderRadius: 8, padding: "10px 12px", marginBottom: 12, fontSize: 11 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)" }}>
                          <span>Est. Total</span>
                          <span style={{ color: "var(--text)", fontWeight: 600 }}>
                            ${(parseFloat(orderQty || 0) * (prices[orderAsset] || 0)).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)", marginTop: 4 }}>
                          <span>Market Price</span>
                          <span>${(prices[orderAsset] || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                    <button className={`submit-btn ${orderSide}`} onClick={placeOrder}>
                      {orderSide.toUpperCase()} {orderAsset}
                    </button>
                  </div>

                  {/* Order book */}
                  <div className="card order-card">
                    <div className="order-title">ORDER BOOK</div>
                    <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
                      <span>PRICE</span><span>SIZE</span><span>TOTAL</span>
                    </div>
                    {Array.from({ length: 6 }, (_, i) => {
                      const p  = (prices[orderAsset] || 0) * (1 + (6 - i) * 0.001);
                      const sz = (Math.random() * 2 + 0.1).toFixed(3);
                      return (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 11,
                          padding: "3px 0", color: "var(--red)", position: "relative" }}>
                          <span>${p.toFixed(2)}</span>
                          <span style={{ color: "var(--muted)" }}>{sz}</span>
                          <span style={{ color: "var(--muted)" }}>${(p * sz).toFixed(0)}</span>
                          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0,
                            width: `${Math.random() * 60 + 10}%`, background: "rgba(255,61,90,.06)", zIndex: -1 }} />
                        </div>
                      );
                    })}
                    <div style={{ textAlign: "center", padding: "8px 0", fontWeight: 700, fontSize: 13,
                      color: "var(--accent)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", margin: "4px 0" }}>
                      ${(prices[orderAsset] || 0).toLocaleString()}
                    </div>
                    {Array.from({ length: 6 }, (_, i) => {
                      const p  = (prices[orderAsset] || 0) * (1 - (i + 1) * 0.001);
                      const sz = (Math.random() * 2 + 0.1).toFixed(3);
                      return (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 11,
                          padding: "3px 0", color: "var(--green)", position: "relative" }}>
                          <span>${p.toFixed(2)}</span>
                          <span style={{ color: "var(--muted)" }}>{sz}</span>
                          <span style={{ color: "var(--muted)" }}>${(p * sz).toFixed(0)}</span>
                          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0,
                            width: `${Math.random() * 60 + 10}%`, background: "rgba(0,230,118,.06)", zIndex: -1 }} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── PORTFOLIO ─────────────────────────────────────────────────── */}
          {page === "portfolio" && (
            <div className="fade-up">
              <div className="stat-grid">
                {[
                  { label: "TOTAL VALUE",   value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
                  { label: "CASH",          value: `$${wallet.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
                  { label: "INVESTED",      value: `$${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
                  { label: "POSITIONS",     value: Object.keys(holdings).length },
                ].map((s, i) => (
                  <div key={i} className="stat-card">
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-value">{s.value}</div>
                  </div>
                ))}
              </div>

              {Object.keys(holdings).length === 0 ? (
                <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>◈</div>
                  <div style={{ fontFamily: "var(--font-head)", marginBottom: 8 }}>No positions yet</div>
                  <div style={{ fontSize: 11 }}>Place your first trade to see your portfolio here</div>
                  <button onClick={() => setPage("trade")} style={{ marginTop: 16, padding: "8px 20px", borderRadius: 8,
                    border: "1px solid var(--accent)", background: "transparent", color: "var(--accent)",
                    fontSize: 11, cursor: "pointer", fontFamily: "var(--font-mono)" }}>
                    GO TO TRADE →
                  </button>
                </div>
              ) : (
                <>
                  <div className="section-title">YOUR HOLDINGS</div>
                  <div className="holdings-grid">
                    {Object.entries(holdings).map(([sym, h]) => {
                      const asset  = ASSETS.find(a => a.sym === sym);
                      const price  = prices[sym] || 0;
                      const value  = h.qty * price;
                      const pnl    = (price - h.avgPrice) * h.qty;
                      const pnlPct = ((price - h.avgPrice) / h.avgPrice * 100);
                      const up     = pnl >= 0;
                      return (
                        <div key={sym} className="holding-card">
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                            <div className="holding-sym" style={{ color: asset?.color }}>{sym}</div>
                            <div className={`trade-badge ${up ? "BUY" : "SELL"}`}>{up ? "+" : ""}{pnlPct.toFixed(2)}%</div>
                          </div>
                          <div className="holding-name">{asset?.name}</div>
                          <div className="holding-value">${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                          <div style={{ fontSize: 11, color: "var(--muted)" }}>{h.qty.toFixed(4)} {sym} · avg ${h.avgPrice.toFixed(2)}</div>
                          <div className={`stat-change ${up ? "up" : "down"}`} style={{ marginTop: 4 }}>
                            {up ? "+" : ""}${pnl.toFixed(2)} P&L
                          </div>
                          <div className="pnl-bar">
                            <div className="pnl-fill" style={{ width: `${Math.min(100, Math.abs(pnlPct) * 5)}%`,
                              background: up ? "var(--green)" : "var(--red)" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── HISTORY ───────────────────────────────────────────────────── */}
          {page === "history" && (
            <div className="fade-up">
              <div className="section-title">TRADE HISTORY</div>
              {trades.length === 0 ? (
                <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>≡</div>
                  <div style={{ fontFamily: "var(--font-head)", marginBottom: 8 }}>No trades yet</div>
                  <div style={{ fontSize: 11 }}>Your trade history will appear here</div>
                </div>
              ) : (
                <div className="card">
                  <table className="history-table">
                    <thead>
                      <tr><th>TIME</th><th>SIDE</th><th>ASSET</th><th>QTY</th><th>PRICE</th><th>TOTAL</th></tr>
                    </thead>
                    <tbody>
                      {trades.map(t => (
                        <tr key={t.id}>
                          <td style={{ color: "var(--muted)" }}>{t.time}</td>
                          <td><span className={`trade-badge ${t.side}`}>{t.side}</span></td>
                          <td style={{ fontWeight: 600 }}>{t.asset}</td>
                          <td>{t.qty}</td>
                          <td>${t.price.toLocaleString()}</td>
                          <td style={{ fontWeight: 600 }}>${t.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>{/* .page */}
      </div>{/* .main */}

      {/* Toast notifications */}
      <div className="toast-wrap">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span style={{ color: t.type === "success" ? "var(--green)" : "var(--red)" }}>
              {t.type === "success" ? "●" : "✕"}
            </span>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
