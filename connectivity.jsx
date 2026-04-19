// Connectivity matrix — venues × services cross-matrix.

function ConnectivityPage({ onVenue }) {
  const [region, setRegion] = useState('ALL');
  const [asset, setAsset] = useState('ALL');
  const venues = DATA.VENUES.filter(v =>
    (region === 'ALL' || v.region === region) &&
    (asset === 'ALL' || v.asset === asset)
  );
  const serviceCols = [
    { id: 'md', label: 'MD Feed' },
    { id: 'bar', label: 'Bar Svc' },
    { id: 'tick', label: 'Tick Store' },
    { id: 'fix', label: 'FIX' },
    { id: 'ref', label: 'Ref Data' },
    { id: 'hours', label: 'Hours' },
  ];

  const cellFor = (v, svc) => {
    if (v.status === 'off') return { s: 'off', v: '—' };
    if (svc === 'fix' && v.session !== 'OPEN') return { s: 'off', v: '—' };
    if (svc === 'md' && v.status === 'warn') return { s: 'warn', v: v.latency.toFixed(1) };
    const jitter = ((v.code.charCodeAt(0) + svc.charCodeAt(0)) % 4);
    const lat = Math.max(0.2, v.latency + jitter * 0.2 - 0.4);
    return { s: 'ok', v: lat.toFixed(1) };
  };

  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        <MetricCard label="Total Venues" value={DATA.VENUES.length} />
        <MetricCard label="Live" value={DATA.VENUES.filter(v => v.status === 'ok').length} tone="ok" />
        <MetricCard label="Degraded" value={DATA.VENUES.filter(v => v.status === 'warn').length} tone="warn" />
        <MetricCard label="Offline (session closed)" value={DATA.VENUES.filter(v => v.status === 'off').length} />
        <MetricCard label="Avg Latency (live)" value={(DATA.VENUES.filter(v => v.status !== 'off').reduce((a, v) => a + v.latency, 0) / DATA.VENUES.filter(v => v.status !== 'off').length).toFixed(1) + 'ms'} />
      </div>

      <div className="panel">
        <div className="panel-hd">
          <span>Venue × Service Matrix · latency (ms)</span>
          <span className="spacer" />
          <span className="t-xs fg-3">Region:</span>
          {['ALL', 'US', 'EU', 'APAC', 'GLOB'].map(r => (
            <button key={r} className={`sw ${region === r ? 'active' : ''}`} onClick={() => setRegion(r)}>{r}</button>
          ))}
          <span className="t-xs fg-3" style={{ marginLeft: 8 }}>Asset:</span>
          {['ALL', 'Equities', 'Options', 'Futures', 'FX', 'Crypto'].map(a => (
            <button key={a} className={`sw ${asset === a ? 'active' : ''}`} onClick={() => setAsset(a)}>{a}</button>
          ))}
        </div>
        <div style={{ overflow: 'auto' }}>
          <table className="tbl" style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th style={{ width: 28 }}></th>
                <th>Venue</th>
                <th>Region</th>
                <th>Asset</th>
                <th>Session</th>
                {serviceCols.map(c => <th key={c.id} className="num" style={{ width: 80 }}>{c.label}</th>)}
                <th className="num" style={{ width: 90 }}>Health</th>
              </tr>
            </thead>
            <tbody>
              {venues.map(v => (
                <tr key={v.code} className="clickable" onClick={() => onVenue(v)}>
                  <td><StatusDot status={v.status} /></td>
                  <td className="mono" style={{ fontWeight: 600 }}>{v.code}</td>
                  <td className="fg-2">{v.region}</td>
                  <td className="fg-2">{v.asset}</td>
                  <td><span className={`chip ${v.session === 'OPEN' ? 'ok' : ''}`}>{v.session}</span></td>
                  {serviceCols.map(c => {
                    const cell = cellFor(v, c.id);
                    return (
                      <td key={c.id} className="num" style={{
                        background: cell.s === 'ok' ? 'var(--ok-soft)' : cell.s === 'warn' ? 'var(--warn-soft)' : cell.s === 'crit' ? 'var(--crit-soft)' : 'transparent',
                        color: cell.s === 'ok' ? 'var(--ok)' : cell.s === 'warn' ? 'var(--warn)' : cell.s === 'crit' ? 'var(--crit)' : 'var(--text-3)',
                        fontFamily: 'var(--mono)',
                      }}>{cell.v}</td>
                    );
                  })}
                  <td style={{ width: 90 }}><Sparkline data={DATA.makeSeries(v.code.charCodeAt(0), 24, v.status === 'warn' ? 0.4 : 0.15)} color={v.status === 'warn' ? 'var(--warn)' : 'var(--ok)'} height={16} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-hd"><span>Global Latency Heatmap · 24h × Venue</span></div>
        <div style={{ padding: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '70px repeat(24, 1fr)', gap: 2, alignItems: 'center' }}>
            <div />
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} className="t-xs fg-3 mono" style={{ textAlign: 'center', fontSize: 9 }}>{i % 3 === 0 ? String(i).padStart(2, '0') : ''}</div>
            ))}
            {DATA.VENUES.slice(0, 14).map(v => (
              <React.Fragment key={v.code}>
                <div className="t-xs mono" style={{ color: 'var(--text-1)' }}>{v.code}</div>
                {Array.from({ length: 24 }, (_, h) => {
                  const r = ((v.code.charCodeAt(0) * (h + 3)) % 100);
                  const offline = v.status === 'off' && (h < 9 || h > 18);
                  const heat = offline ? 0 : (v.status === 'warn' && (h === 16 || h === 17)) ? 95 : r;
                  const col = heat === 0 ? 'var(--bg-3)' :
                              heat > 80 ? `rgba(255,77,94, ${0.3 + heat / 200})` :
                              heat > 60 ? `rgba(245,166,35, ${0.2 + heat / 200})` :
                              `rgba(45,212,126, ${0.1 + heat / 300})`;
                  return <div key={h} style={{ background: col, height: 14, border: '1px solid var(--bg-0)' }} title={`${v.code} ${h}:00 — ${heat}`} />;
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ConnectivityPage });
