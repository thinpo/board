// Data model for the trading platform dashboard.
// Deterministic seed data; live values tick from hooks in components.

const SERVICES = [
  { id: 'bar', name: 'Bar Service', group: 'Market Data', desc: 'OHLCV time-bar generation',
    status: 'ok', nodes: 12, throughput: '842k/s', latency: 1.2 },
  { id: 'md-feed', name: 'Market Data Feed', group: 'Market Data', desc: 'Live tick ingestion',
    status: 'warn', nodes: 8, throughput: '3.41M/s', latency: 0.8 },
  { id: 'comp', name: 'Compositions', group: 'Analytics', desc: 'Index & basket pricing',
    status: 'ok', nodes: 6, throughput: '18.4k/s', latency: 4.6 },
  { id: 'fix', name: 'Order Routing (FIX)', group: 'Execution', desc: '42 sessions across 18 venues',
    status: 'crit', nodes: 14, throughput: '412/s', latency: 2.1 },
  { id: 'hours', name: 'Trading Hours', group: 'Reference', desc: 'Session calendar + holidays',
    status: 'ok', nodes: 2, throughput: '—', latency: 0.1 },
  { id: 'ref', name: 'Reference Data', group: 'Reference', desc: 'Symbols, corp actions, ISIN',
    status: 'ok', nodes: 4, throughput: '24/s', latency: 9.8 },
  { id: 'tick', name: 'Tick Store', group: 'Storage', desc: 'Historical L1/L2/L3 archive',
    status: 'warn', nodes: 24, throughput: '1.2GB/s', latency: 14.5 },
  { id: 'algo', name: 'Strategy Containers', group: 'Execution', desc: '87 strategies running',
    status: 'ok', nodes: 87, throughput: '—', latency: 3.4 },
];

const VENUES = [
  { code: 'NYSE',   name: 'NYSE',          region: 'US',   asset: 'Equities', status: 'ok',   latency: 1.4, session: 'OPEN' },
  { code: 'NASDAQ', name: 'NASDAQ',        region: 'US',   asset: 'Equities', status: 'ok',   latency: 1.1, session: 'OPEN' },
  { code: 'ARCA',   name: 'NYSE Arca',     region: 'US',   asset: 'ETFs',     status: 'ok',   latency: 1.3, session: 'OPEN' },
  { code: 'BATS',   name: 'CBOE BZX',      region: 'US',   asset: 'Equities', status: 'ok',   latency: 1.6, session: 'OPEN' },
  { code: 'IEX',    name: 'IEX',           region: 'US',   asset: 'Equities', status: 'warn', latency: 4.2, session: 'OPEN' },
  { code: 'OPRA',   name: 'OPRA',          region: 'US',   asset: 'Options',  status: 'warn', latency: 3.8, session: 'OPEN' },
  { code: 'CME',    name: 'CME Globex',    region: 'US',   asset: 'Futures',  status: 'ok',   latency: 0.9, session: 'OPEN' },
  { code: 'CBOT',   name: 'CBOT',          region: 'US',   asset: 'Futures',  status: 'ok',   latency: 1.0, session: 'OPEN' },
  { code: 'LSE',    name: 'LSE',           region: 'EU',   asset: 'Equities', status: 'ok',   latency: 2.1, session: 'CLOSE' },
  { code: 'XETR',   name: 'Xetra',         region: 'EU',   asset: 'Equities', status: 'ok',   latency: 2.4, session: 'CLOSE' },
  { code: 'EURX',   name: 'Eurex',         region: 'EU',   asset: 'Futures',  status: 'ok',   latency: 2.2, session: 'CLOSE' },
  { code: 'SIX',    name: 'SIX Swiss',     region: 'EU',   asset: 'Equities', status: 'ok',   latency: 2.6, session: 'CLOSE' },
  { code: 'TSE',    name: 'Tokyo SE',      region: 'APAC', asset: 'Equities', status: 'off',  latency: 0,   session: 'CLOSED' },
  { code: 'HKEX',   name: 'HKEX',          region: 'APAC', asset: 'Equities', status: 'off',  latency: 0,   session: 'CLOSED' },
  { code: 'SGX',    name: 'Singapore Ex.', region: 'APAC', asset: 'Futures',  status: 'off',  latency: 0,   session: 'CLOSED' },
  { code: 'ASX',    name: 'ASX',           region: 'APAC', asset: 'Equities', status: 'off',  latency: 0,   session: 'CLOSED' },
  { code: 'EBS',    name: 'EBS',           region: 'GLOB', asset: 'FX',       status: 'ok',   latency: 0.7, session: 'OPEN' },
  { code: 'R365',   name: 'Refinitiv FX',  region: 'GLOB', asset: 'FX',       status: 'ok',   latency: 0.8, session: 'OPEN' },
  { code: 'CME-CR', name: 'CME Crypto',    region: 'GLOB', asset: 'Crypto',   status: 'ok',   latency: 1.1, session: 'OPEN' },
  { code: 'CBSE',   name: 'Coinbase',      region: 'GLOB', asset: 'Crypto',   status: 'warn', latency: 6.4, session: 'OPEN' },
];

const FIX_SESSIONS = [
  { id: 'FIX-GS-01',    counterparty: 'Goldman Sachs',    venue: 'NYSE',   status: 'ok',   msgs: 148230, last: '00:00:01' },
  { id: 'FIX-MS-01',    counterparty: 'Morgan Stanley',   venue: 'NYSE',   status: 'ok',   msgs: 94120,  last: '00:00:01' },
  { id: 'FIX-JPM-01',   counterparty: 'JPMorgan',         venue: 'NYSE',   status: 'ok',   msgs: 212045, last: '00:00:00' },
  { id: 'FIX-CITI-01',  counterparty: 'Citi',             venue: 'ARCA',   status: 'ok',   msgs: 66230,  last: '00:00:02' },
  { id: 'FIX-UBS-01',   counterparty: 'UBS',              venue: 'NASDAQ', status: 'ok',   msgs: 41204,  last: '00:00:02' },
  { id: 'FIX-BARC-01',  counterparty: 'Barclays',         venue: 'BATS',   status: 'warn', msgs: 23109,  last: '00:00:14' },
  { id: 'FIX-DB-01',    counterparty: 'Deutsche Bank',    venue: 'XETR',   status: 'off',  msgs: 0,      last: '—' },
  { id: 'FIX-RBC-01',   counterparty: 'RBC',              venue: 'NYSE',   status: 'ok',   msgs: 18445,  last: '00:00:03' },
  { id: 'FIX-HSBC-01',  counterparty: 'HSBC',             venue: 'LSE',    status: 'off',  msgs: 0,      last: '—' },
  { id: 'FIX-BMO-01',   counterparty: 'BMO',              venue: 'NYSE',   status: 'ok',   msgs: 12300,  last: '00:00:04' },
  { id: 'FIX-CS-01',    counterparty: 'Credit Suisse',    venue: 'SIX',    status: 'off',  msgs: 0,      last: '—' },
  { id: 'FIX-WFC-01',   counterparty: 'Wells Fargo',      venue: 'NYSE',   status: 'ok',   msgs: 8921,   last: '00:00:05' },
  { id: 'FIX-DRW-01',   counterparty: 'DRW',              venue: 'CME',    status: 'crit', msgs: 412,    last: '00:02:14' },
  { id: 'FIX-JUMP-01',  counterparty: 'Jump Trading',     venue: 'CME',    status: 'ok',   msgs: 91202,  last: '00:00:01' },
];

const BAR_SYMBOLS = [
  { sym: 'SPY',   last: 612.48, bars: 1248, gaps: 0, lag: 0.8, status: 'ok' },
  { sym: 'QQQ',   last: 541.92, bars: 1248, gaps: 0, lag: 0.9, status: 'ok' },
  { sym: 'AAPL',  last: 228.14, bars: 1248, gaps: 0, lag: 1.1, status: 'ok' },
  { sym: 'MSFT',  last: 441.80, bars: 1248, gaps: 0, lag: 1.0, status: 'ok' },
  { sym: 'NVDA',  last: 142.35, bars: 1248, gaps: 0, lag: 1.2, status: 'ok' },
  { sym: 'TSLA',  last: 298.02, bars: 1247, gaps: 1, lag: 2.4, status: 'warn' },
  { sym: 'META',  last: 598.41, bars: 1248, gaps: 0, lag: 1.1, status: 'ok' },
  { sym: 'AMZN',  last: 218.98, bars: 1248, gaps: 0, lag: 1.0, status: 'ok' },
  { sym: 'GOOGL', last: 188.22, bars: 1248, gaps: 0, lag: 1.1, status: 'ok' },
  { sym: 'AMD',   last: 122.44, bars: 1246, gaps: 2, lag: 3.1, status: 'warn' },
  { sym: 'BAC',   last: 44.81,  bars: 1248, gaps: 0, lag: 1.3, status: 'ok' },
  { sym: 'JPM',   last: 248.12, bars: 1248, gaps: 0, lag: 1.2, status: 'ok' },
  { sym: 'XOM',   last: 114.80, bars: 1248, gaps: 0, lag: 1.4, status: 'ok' },
  { sym: 'WMT',   last: 91.24,  bars: 1248, gaps: 0, lag: 1.3, status: 'ok' },
  { sym: 'BRK.B', last: 462.18, bars: 1248, gaps: 0, lag: 1.6, status: 'ok' },
];

const COMPOSITIONS = [
  { id: 'SPX-BASKET',  name: 'S&P 500 Basket', constituents: 503, updated: '00:00:01', status: 'ok',   value: 6142.22 },
  { id: 'NDX-BASKET',  name: 'NDX-100',        constituents: 100, updated: '00:00:01', status: 'ok',   value: 21482.91 },
  { id: 'RUT-BASKET',  name: 'Russell 2000',   constituents: 1998, updated: '00:00:02', status: 'ok',  value: 2298.14 },
  { id: 'SECTOR-XLF',  name: 'XLF Synthetic',  constituents: 73,  updated: '00:00:02', status: 'ok',   value: 48.21 },
  { id: 'PAIRS-V1',    name: 'Stat-Arb Pairs', constituents: 240, updated: '00:00:01', status: 'ok',   value: 1.0042 },
  { id: 'CRYPTO-IDX',  name: 'BTC/ETH Blend',  constituents: 2,   updated: '00:00:00', status: 'ok',   value: 72418.5 },
  { id: 'SX5E-BASKET', name: 'EuroStoxx 50',   constituents: 50,  updated: '00:01:14', status: 'warn', value: 5128.90 },
];

const ALGOS = [
  { id: 'VWAP-US-EQ',   name: 'VWAP US Equities',    orders: 142, fills: 8412, pnl: '+$42.1k', status: 'ok' },
  { id: 'TWAP-LG',      name: 'TWAP Large-cap',       orders: 38,  fills: 2104, pnl: '+$18.3k', status: 'ok' },
  { id: 'POV-14',       name: 'POV 14%',              orders: 22,  fills: 980,  pnl: '+$8.4k',  status: 'ok' },
  { id: 'STATARB-V2',   name: 'Stat-Arb v2',          orders: 612, fills: 24102, pnl: '+$128k', status: 'ok' },
  { id: 'MM-OPT-1',     name: 'Options MM α',         orders: 2412, fills: 91240, pnl: '+$212k', status: 'warn' },
  { id: 'HEDGE-DELTA',  name: 'Delta Hedger',         orders: 84,  fills: 920,  pnl: '−$2.1k',  status: 'ok' },
];

const INCIDENTS = [
  { time: '14:22:04', sev: 'crit', svc: 'fix',     title: 'FIX-DRW-01 heartbeat lost', state: 'open' },
  { time: '14:18:51', sev: 'warn', svc: 'md-feed', title: 'OPRA gap detected (218 msgs)', state: 'investigating' },
  { time: '14:14:02', sev: 'warn', svc: 'tick',    title: 'Write queue depth > 80%', state: 'monitoring' },
  { time: '13:58:19', sev: 'info', svc: 'bar',     title: 'Bar compaction job completed', state: 'closed' },
  { time: '13:41:08', sev: 'warn', svc: 'md-feed', title: 'IEX latency above SLA (4.2ms)', state: 'monitoring' },
  { time: '12:04:30', sev: 'info', svc: 'hours',   title: 'Half-day session loaded for 2026-07-03', state: 'closed' },
];

// Generate a pseudo-sparkline series
function makeSeries(seed, len = 32, volatility = 0.15, trend = 0) {
  let s = seed;
  const out = [];
  let v = 50;
  for (let i = 0; i < len; i++) {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280 - 0.5;
    v += r * volatility * 10 + trend;
    v = Math.max(10, Math.min(90, v));
    out.push(v);
  }
  return out;
}

window.DATA = {
  SERVICES, VENUES, FIX_SESSIONS, BAR_SYMBOLS, COMPOSITIONS, ALGOS, INCIDENTS,
  makeSeries,
};
