// Shared primitives: Sparkline, StatusDot, Clock, etc.

const { useState, useEffect, useMemo, useRef } = React;

// --- Sparkline ---
function Sparkline({ data, color, fill = true, height = 24, width = 120, stroke = 1.5 }) {
  const w = width, h = height;
  if (!data || data.length < 2) return <svg width={w} height={h} />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => [i * step, h - ((v - min) / range) * (h - 4) - 2]);
  const d = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const area = `${d} L${w},${h} L0,${h} Z`;
  const c = color || 'var(--accent)';
  return (
    <svg width={w} height={h} style={{ display: 'block', width: '100%' }} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      {fill && <path d={area} fill={c} opacity="0.15" />}
      <path d={d} fill="none" stroke={c} strokeWidth={stroke} />
    </svg>
  );
}

// --- Bar chart mini ---
function MiniBars({ data, color, height = 24, width = 120 }) {
  const w = width, h = height;
  const max = Math.max(...data) || 1;
  const bw = w / data.length;
  const c = color || 'var(--accent)';
  return (
    <svg width={w} height={h} style={{ display: 'block', width: '100%' }} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      {data.map((v, i) => {
        const bh = (v / max) * (h - 2);
        return <rect key={i} x={i * bw + 0.5} y={h - bh} width={bw - 1} height={bh} fill={c} opacity={0.3 + 0.7 * (v / max)} />;
      })}
    </svg>
  );
}

function StatusDot({ status }) {
  return <span className={`dot-status ${status}`} />;
}

function StatusChip({ status, label }) {
  const cls = status === 'ok' ? 'ok' : status === 'warn' ? 'warn' : status === 'crit' ? 'crit' : '';
  const text = label || (status === 'ok' ? 'HEALTHY' : status === 'warn' ? 'DEGRADED' : status === 'crit' ? 'CRITICAL' : 'OFFLINE');
  return <span className={`chip ${cls}`}>{text}</span>;
}

// --- Live clock ---
function useNow(interval = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

function MarketClock() {
  const now = useNow();
  const fmt = (tz) => new Intl.DateTimeFormat('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: tz,
  }).format(now);
  return (
    <div style={{ display: 'flex', gap: 14, fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text-1)' }}>
      <span><span style={{ color: 'var(--text-3)' }}>NY </span>{fmt('America/New_York')}</span>
      <span><span style={{ color: 'var(--text-3)' }}>LON </span>{fmt('Europe/London')}</span>
      <span><span style={{ color: 'var(--text-3)' }}>TYO </span>{fmt('Asia/Tokyo')}</span>
      <span><span style={{ color: 'var(--text-3)' }}>UTC </span>{fmt('UTC')}</span>
    </div>
  );
}

// Live ticking number that drifts by small amounts
function useTick(seed, min, max, interval = 1500) {
  const [v, setV] = useState(seed);
  useEffect(() => {
    const id = setInterval(() => {
      setV(prev => {
        const drift = (Math.random() - 0.5) * (max - min) * 0.04;
        return Math.max(min, Math.min(max, prev + drift));
      });
    }, interval + Math.random() * 500);
    return () => clearInterval(id);
  }, []);
  return v;
}

// Service icon (simple glyph)
function ServiceIcon({ id }) {
  const paths = {
    bar:    <><rect x="2" y="8"  width="2" height="4" /><rect x="6" y="4" width="2" height="8" /><rect x="10" y="6" width="2" height="6" /></>,
    'md-feed': <><path d="M2 12 Q 4 4, 7 8 T 14 6" fill="none" stroke="currentColor" strokeWidth="1.2" /></>,
    comp:   <><rect x="2" y="2" width="4" height="4" fill="none" stroke="currentColor" strokeWidth="1" /><rect x="8" y="2" width="4" height="4" fill="none" stroke="currentColor" strokeWidth="1" /><rect x="2" y="8" width="4" height="4" fill="none" stroke="currentColor" strokeWidth="1" /><rect x="8" y="8" width="4" height="4" fill="none" stroke="currentColor" strokeWidth="1" /></>,
    fix:    <><path d="M3 7 L 11 7" stroke="currentColor" strokeWidth="1.2" /><path d="M3 10 L 11 10" stroke="currentColor" strokeWidth="1.2" /><circle cx="3" cy="7" r="1.4" /><circle cx="11" cy="10" r="1.4" /></>,
    hours:  <><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M7 7 L 7 4 M 7 7 L 10 7" stroke="currentColor" strokeWidth="1.2" /></>,
    ref:    <><rect x="3" y="2" width="8" height="10" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M5 5 L 9 5 M 5 7 L 9 7 M 5 9 L 9 9" stroke="currentColor" strokeWidth="1" /></>,
    tick:   <><ellipse cx="7" cy="4" rx="5" ry="1.6" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M2 4 L 2 10 Q 2 12, 7 12 Q 12 12, 12 10 L 12 4" fill="none" stroke="currentColor" strokeWidth="1.2" /></>,
    algo:   <><path d="M2 12 L 5 5 L 8 9 L 12 2" fill="none" stroke="currentColor" strokeWidth="1.2" /></>,
  };
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" style={{ color: 'var(--accent)' }} fill="currentColor">
      {paths[id] || <rect x="3" y="3" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.2" />}
    </svg>
  );
}

Object.assign(window, {
  Sparkline, MiniBars, StatusDot, StatusChip,
  MarketClock, useNow, useTick, ServiceIcon,
});
