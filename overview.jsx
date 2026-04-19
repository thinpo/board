// Overview page — everything at a glance.

const { useMemo: _useMemo } = React;

function OverviewKpis() {
  const uptime = useTick(99.94, 99.8, 99.99);
  const msgs = useTick(4.28, 4.1, 4.5);
  const orders = useTick(212, 180, 240);
  const incidents = 3;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1, background: 'var(--line)', border: '1px solid var(--line)' }}>
      {[
        { label: 'Platform Uptime', value: uptime.toFixed(2) + '%', sub: '24h rolling', tone: 'ok', spark: DATA.makeSeries(11, 40, 0.1, 0) },
        { label: 'Msgs / sec', value: msgs.toFixed(2) + 'M', sub: 'all feeds', tone: 'accent', spark: DATA.makeSeries(7, 40, 0.3, 0.1) },
        { label: 'Orders / min', value: Math.round(orders), sub: 'live', tone: 'accent', spark: DATA.makeSeries(3, 40, 0.2, 0) },
        { label: 'Open Sessions', value: '38/42', sub: 'FIX', tone: 'warn', spark: DATA.makeSeries(19, 40, 0.05, 0) },
        { label: 'Active Incidents', value: incidents, sub: '1 critical · 2 warn', tone: 'crit', spark: DATA.makeSeries(5, 40, 0.5, 0) },
        { label: 'Market Phase', value: 'REGULAR', sub: 'US · 04:37 until close', tone: 'ok', spark: null },
      ].map((k, i) => (
        <div key={i} style={{ background: 'var(--bg-1)', padding: '10px 14px', minWidth: 0 }}>
          <div className="u t-xs fg-3" style={{ marginBottom: 6 }}>{k.label}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <div className={`num t-2xl ${k.tone === 'crit' ? 'fg-crit' : k.tone === 'warn' ? 'fg-warn' : k.tone === 'ok' ? 'fg-ok' : 'fg-accent'}`}
                 style={{ fontWeight: 600 }}>{k.value}</div>
          </div>
          <div className="t-xs fg-2" style={{ marginTop: 2 }}>{k.sub}</div>
          {k.spark && <div style={{ marginTop: 6 }}><Sparkline data={k.spark} height={18} /></div>}
        </div>
      ))}
    </div>
  );
}

function ServiceTile({ svc, onClick }) {
  const tp = useTick(parseFloat(svc.throughput) || 0, (parseFloat(svc.throughput) || 0) * 0.9, (parseFloat(svc.throughput) || 0) * 1.1);
  const lat = useTick(svc.latency, svc.latency * 0.8, svc.latency * 1.3);
  const spark = useMemo(() => DATA.makeSeries(svc.id.charCodeAt(0) + svc.id.length, 32,
    svc.status === 'crit' ? 0.6 : svc.status === 'warn' ? 0.35 : 0.15), [svc.id]);
  const isLive = svc.throughput !== '—';
  const tpSuffix = svc.throughput && svc.throughput.match(/[a-zA-Z/]+$/)?.[0] || '';
  const color = svc.status === 'crit' ? 'var(--crit)' : svc.status === 'warn' ? 'var(--warn)' : 'var(--ok)';
  return (
    <div className={`tile ${svc.status}`} onClick={onClick}>
      <div className="accent-bar" />
      <div className="tile-hd">
        <ServiceIcon id={svc.id} />
        <div className="tile-name">{svc.name}</div>
        <div className="tile-sub">
          <StatusDot status={svc.status} />
        </div>
      </div>
      <div className="t-xs fg-2" style={{ marginTop: -4 }}>{svc.desc}</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'end' }}>
        <div className="metric">
          <div className="metric-label">Throughput</div>
          <div className="metric-value lg">
            {isLive ? (tp >= 1000 ? (tp / 1000).toFixed(2) + 'M' : tp.toFixed(1) + 'k') : '—'}
            {isLive && <span className="t-xs fg-3" style={{ marginLeft: 3 }}>{tpSuffix.replace(/^[kM]/, '')}</span>}
          </div>
        </div>
        <div className="metric">
          <div className="metric-label">Latency p50</div>
          <div className="metric-value lg">{lat.toFixed(1)}<span className="t-xs fg-3" style={{ marginLeft: 2 }}>ms</span></div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1 }}><Sparkline data={spark} color={color} height={22} /></div>
        <div className="t-xs fg-3 mono">{svc.nodes}n</div>
      </div>
    </div>
  );
}

function ConnectivityStrip({ onVenue }) {
  const regions = ['US', 'EU', 'APAC', 'GLOB'];
  return (
    <div className="panel">
      <div className="panel-hd">
        <span>Venue Connectivity · {DATA.VENUES.length} feeds</span>
        <span className="spacer" />
        <span className="fg-3">click to drill</span>
      </div>
      <div style={{ padding: 10, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {regions.map(r => {
          const vs = DATA.VENUES.filter(v => v.region === r);
          const ok = vs.filter(v => v.status === 'ok').length;
          const warn = vs.filter(v => v.status === 'warn').length;
          const off = vs.filter(v => v.status === 'off').length;
          return (
            <div key={r} style={{ border: '1px solid var(--line)', padding: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <div className="u t-xs" style={{ fontWeight: 600, letterSpacing: '0.12em' }}>{r}</div>
                <div className="t-xs fg-3 mono" style={{ marginLeft: 'auto' }}>
                  <span className="fg-ok">{ok}</span>
                  {warn > 0 && <> · <span className="fg-warn">{warn}</span></>}
                  {off > 0 && <> · <span className="fg-3">{off}</span></>}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 3 }}>
                {vs.map(v => (
                  <div
                    key={v.code}
                    onClick={() => onVenue?.(v)}
                    title={`${v.name} — ${v.status.toUpperCase()} · ${v.latency}ms`}
                    style={{
                      aspectRatio: '1',
                      background: v.status === 'ok' ? 'var(--ok-soft)' : v.status === 'warn' ? 'var(--warn-soft)' : v.status === 'crit' ? 'var(--crit-soft)' : 'var(--bg-3)',
                      border: `1px solid ${v.status === 'ok' ? 'rgba(45,212,126,.35)' : v.status === 'warn' ? 'rgba(245,166,35,.35)' : v.status === 'crit' ? 'rgba(255,77,94,.35)' : 'var(--line)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontFamily: 'var(--mono)',
                      color: v.status === 'ok' ? 'var(--ok)' : v.status === 'warn' ? 'var(--warn)' : v.status === 'crit' ? 'var(--crit)' : 'var(--text-3)',
                      cursor: 'pointer', fontWeight: 600,
                    }}
                  >
                    {v.code}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TradingHoursRibbon() {
  // Each session: name, openHour, closeHour (in UTC)
  const sessions = [
    { name: 'APAC · TSE',   open: 0,  close: 6,  color: '#6b5bd6' },
    { name: 'APAC · HKEX',  open: 1,  close: 8,  color: '#6b5bd6' },
    { name: 'EU · LSE',     open: 7,  close: 15.5, color: '#3ad7e3' },
    { name: 'EU · XETR',    open: 7,  close: 15.5, color: '#3ad7e3' },
    { name: 'US · NYSE',    open: 13.5, close: 20, color: '#2dd47e' },
    { name: 'US · NASDAQ',  open: 13.5, close: 20, color: '#2dd47e' },
    { name: 'US · CME',     open: 22, close: 22, color: '#f5a623', wrap: true }, // 22 -> next day 22
    { name: 'FX · 24h',     open: 0,  close: 24, color: '#aeb4c0' },
  ];
  const now = useNow(30000);
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60;

  return (
    <div className="panel">
      <div className="panel-hd">
        <span>Trading Sessions · UTC</span>
        <span className="spacer" />
        <span className="fg-3 mono">now {hour.toFixed(2)}h</span>
      </div>
      <div style={{ padding: '12px 14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: 8, marginBottom: 6 }}>
          <div />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(24, 1fr)', gap: 0, fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} style={{ textAlign: 'left', paddingLeft: 1 }}>{i % 4 === 0 ? String(i).padStart(2, '0') : ''}</div>
            ))}
          </div>
        </div>
        {sessions.map((s, i) => {
          const active = s.wrap ? (hour >= s.open || hour < (s.close)) : (hour >= s.open && hour < s.close);
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: 8, alignItems: 'center', height: 18, marginBottom: 2 }}>
              <div className="t-xs" style={{ color: active ? 'var(--text-0)' : 'var(--text-2)', fontWeight: active ? 600 : 400 }}>
                {active && <span style={{ color: s.color, marginRight: 4 }}>●</span>}
                {s.name}
              </div>
              <div style={{ position: 'relative', height: 12, background: 'var(--bg-2)', border: '1px solid var(--line)' }}>
                {s.open < s.close && (
                  <div style={{
                    position: 'absolute',
                    left: `${(s.open / 24) * 100}%`,
                    width: `${((s.close - s.open) / 24) * 100}%`,
                    top: 0, bottom: 0,
                    background: active ? s.color : `${s.color}33`,
                    opacity: active ? 0.65 : 0.35,
                  }} />
                )}
                {/* now line */}
                <div style={{
                  position: 'absolute',
                  left: `${(hour / 24) * 100}%`,
                  top: -2, bottom: -2,
                  width: 1,
                  background: 'var(--accent)',
                  boxShadow: '0 0 4px var(--accent)',
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function IncidentsPanel({ onOpen }) {
  return (
    <div className="panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="panel-hd">
        <span>Active Incidents</span>
        <span className="spacer" />
        <span className="chip crit">1</span>
        <span className="chip warn">2</span>
      </div>
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <table className="tbl">
          <thead>
            <tr>
              <th style={{ width: 60 }}>Time</th>
              <th style={{ width: 28 }}></th>
              <th>Event</th>
              <th style={{ width: 90 }}>State</th>
            </tr>
          </thead>
          <tbody>
            {DATA.INCIDENTS.map((inc, i) => (
              <tr key={i} className="clickable" onClick={() => onOpen?.(inc.svc)}>
                <td className="mono fg-2">{inc.time}</td>
                <td><StatusDot status={inc.sev === 'info' ? 'ok' : inc.sev} /></td>
                <td>
                  <div style={{ color: 'var(--text-0)' }}>{inc.title}</div>
                  <div className="t-xs fg-3 u mono">{inc.svc}</div>
                </td>
                <td className="u t-xs fg-2">{inc.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OverviewPage({ onService, onVenue }) {
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <OverviewKpis />

      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: 8, gap: 10 }}>
          <h3 className="u t-sm" style={{ margin: 0, letterSpacing: '0.12em', color: 'var(--text-1)' }}>Platform Services</h3>
          <span className="t-xs fg-3">click any tile to drill down</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          {DATA.SERVICES.map(svc => (
            <ServiceTile key={svc.id} svc={svc} onClick={() => onService(svc.id)} />
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 10 }}>
        <ConnectivityStrip onVenue={onVenue} />
        <TradingHoursRibbon />
        <IncidentsPanel onOpen={onService} />
      </div>
    </div>
  );
}

Object.assign(window, { OverviewPage });
