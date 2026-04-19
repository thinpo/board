// Service detail drilldowns.

function MetricCard({ label, value, sub, tone, spark }) {
  const col = tone === 'crit' ? 'var(--crit)' : tone === 'warn' ? 'var(--warn)' : tone === 'ok' ? 'var(--ok)' : 'var(--accent)';
  return (
    <div style={{ padding: '10px 12px', border: '1px solid var(--line)', background: 'var(--bg-1)' }}>
      <div className="u t-xs fg-3" style={{ marginBottom: 4 }}>{label}</div>
      <div className="num" style={{ fontSize: 22, color: col, fontWeight: 600 }}>{value}</div>
      {sub && <div className="t-xs fg-2" style={{ marginTop: 2 }}>{sub}</div>}
      {spark && <div style={{ marginTop: 6 }}><Sparkline data={spark} color={col} height={24} /></div>}
    </div>
  );
}

function BarServiceDetail({ onNode }) {
  const [sel, setSel] = useState(null);
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        <MetricCard label="Bars Generated (1m)" value="842k/s" sub="24h" tone="ok" spark={DATA.makeSeries(1, 40, 0.2)} />
        <MetricCard label="Active Symbols" value="14,218" sub="+12 since open" tone="ok" spark={DATA.makeSeries(2, 40, 0.1)} />
        <MetricCard label="Gap Count" value="3" sub="2 recovered" tone="warn" />
        <MetricCard label="Latency p99" value="4.8ms" sub="SLA ≤ 10ms" tone="ok" spark={DATA.makeSeries(4, 40, 0.3)} />
        <MetricCard label="Compute Nodes" value="12/12" sub="3 regions" tone="ok" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 10 }}>
        <div className="panel">
          <div className="panel-hd">
            <span>Symbol Bar Coverage · Top 15</span>
            <span className="spacer" />
            <input className="input" placeholder="filter symbol…" style={{ width: 140 }} />
          </div>
          <div style={{ maxHeight: 420, overflow: 'auto' }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 28 }}></th>
                  <th>Symbol</th>
                  <th className="num">Last</th>
                  <th className="num">Bars</th>
                  <th className="num">Gaps</th>
                  <th className="num">Lag (ms)</th>
                  <th>Trend</th>
                </tr>
              </thead>
              <tbody>
                {DATA.BAR_SYMBOLS.map((s, i) => (
                  <tr key={s.sym} className={`clickable ${sel === s.sym ? 'selected' : ''}`} onClick={() => { setSel(s.sym); onNode?.({ type: 'symbol', data: s }); }}>
                    <td><StatusDot status={s.status} /></td>
                    <td style={{ fontWeight: 600 }}>{s.sym}</td>
                    <td className="num">{s.last.toFixed(2)}</td>
                    <td className="num fg-2">{s.bars}</td>
                    <td className="num" style={{ color: s.gaps > 0 ? 'var(--warn)' : 'var(--text-3)' }}>{s.gaps}</td>
                    <td className="num" style={{ color: s.lag > 2 ? 'var(--warn)' : 'var(--text-1)' }}>{s.lag.toFixed(1)}</td>
                    <td style={{ width: 90 }}><Sparkline data={DATA.makeSeries(s.sym.charCodeAt(0) + i, 32, 0.2)} height={18} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="panel">
            <div className="panel-hd"><span>Throughput (bars/s · 1h)</span></div>
            <div style={{ padding: 10 }}><Sparkline data={DATA.makeSeries(91, 80, 0.3, 0.05)} height={80} /></div>
          </div>
          <div className="panel">
            <div className="panel-hd"><span>Bar Writes per Node</span></div>
            <div style={{ padding: 10 }}>
              <MiniBars data={Array.from({ length: 12 }, (_, i) => 40 + ((i * 17) % 50))} height={60} />
              <div className="t-xs fg-3 mono" style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between' }}>
                <span>node-01</span><span>node-06</span><span>node-12</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FixServiceDetail({ onNode }) {
  const [sel, setSel] = useState(null);
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        <MetricCard label="Sessions" value="38/42" sub="4 offline · 1 critical" tone="crit" />
        <MetricCard label="Orders / min" value="212" sub="rolling 5m" tone="ok" spark={DATA.makeSeries(33, 40, 0.3)} />
        <MetricCard label="Fill Rate" value="98.2%" tone="ok" spark={DATA.makeSeries(44, 40, 0.1)} />
        <MetricCard label="Reject Rate" value="0.4%" sub="below threshold" tone="ok" />
        <MetricCard label="Last Heartbeat" value="00:00:01" sub="across active" tone="ok" />
      </div>

      <div className="panel">
        <div className="panel-hd">
          <span>FIX Sessions ({DATA.FIX_SESSIONS.length})</span>
          <span className="spacer" />
          <span className="chip ok">{DATA.FIX_SESSIONS.filter(s => s.status === 'ok').length} OK</span>
          <span className="chip warn">{DATA.FIX_SESSIONS.filter(s => s.status === 'warn').length} WARN</span>
          <span className="chip crit">{DATA.FIX_SESSIONS.filter(s => s.status === 'crit').length} CRIT</span>
          <span className="chip">{DATA.FIX_SESSIONS.filter(s => s.status === 'off').length} OFF</span>
        </div>
        <div style={{ maxHeight: 380, overflow: 'auto' }}>
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ width: 28 }}></th>
                <th>Session ID</th>
                <th>Counterparty</th>
                <th>Venue</th>
                <th className="num">Msgs (24h)</th>
                <th className="num">Last HB</th>
                <th style={{ width: 90 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {DATA.FIX_SESSIONS.map(s => (
                <tr key={s.id} className={`clickable ${sel === s.id ? 'selected' : ''}`} onClick={() => { setSel(s.id); onNode?.({ type: 'fix', data: s }); }}>
                  <td><StatusDot status={s.status} /></td>
                  <td className="mono" style={{ fontWeight: 600 }}>{s.id}</td>
                  <td>{s.counterparty}</td>
                  <td className="fg-2">{s.venue}</td>
                  <td className="num">{s.msgs.toLocaleString()}</td>
                  <td className="num" style={{ color: s.status === 'crit' ? 'var(--crit)' : s.status === 'off' ? 'var(--text-3)' : 'var(--text-1)' }}>{s.last}</td>
                  <td>
                    <button className="btn ghost t-xs" onClick={(e) => { e.stopPropagation(); }}>
                      {s.status === 'off' ? 'Reconnect' : s.status === 'crit' ? 'Restart' : 'Logs'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CompositionsDetail({ onNode }) {
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        <MetricCard label="Active Compositions" value={DATA.COMPOSITIONS.length} tone="ok" />
        <MetricCard label="Constituents Tracked" value="2,968" tone="ok" />
        <MetricCard label="Recalc Rate" value="18.4k/s" tone="ok" spark={DATA.makeSeries(51, 40, 0.2)} />
        <MetricCard label="Stale Baskets" value="1" sub="SX5E · 1m stale" tone="warn" />
        <MetricCard label="Calc Latency p95" value="4.6ms" tone="ok" spark={DATA.makeSeries(61, 40, 0.2)} />
      </div>
      <div className="panel">
        <div className="panel-hd"><span>Compositions</span></div>
        <table className="tbl">
          <thead>
            <tr><th style={{ width: 28 }}></th><th>ID</th><th>Name</th><th className="num">Constituents</th><th className="num">Last Value</th><th className="num">Updated</th><th>Stream</th></tr>
          </thead>
          <tbody>
            {DATA.COMPOSITIONS.map((c, i) => (
              <tr key={c.id} className="clickable" onClick={() => onNode?.({ type: 'composition', data: c })}>
                <td><StatusDot status={c.status} /></td>
                <td className="mono" style={{ fontWeight: 600 }}>{c.id}</td>
                <td>{c.name}</td>
                <td className="num fg-2">{c.constituents}</td>
                <td className="num">{c.value.toLocaleString()}</td>
                <td className="num" style={{ color: c.status === 'warn' ? 'var(--warn)' : 'var(--text-1)' }}>{c.updated}</td>
                <td style={{ width: 120 }}><Sparkline data={DATA.makeSeries(c.id.charCodeAt(0) + i * 3, 30, 0.25)} height={18} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MdFeedDetail() {
  const feeds = DATA.VENUES.filter(v => v.status !== 'off').concat(DATA.VENUES.filter(v => v.status === 'off'));
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        <MetricCard label="Ticks / sec" value="3.41M" tone="ok" spark={DATA.makeSeries(71, 40, 0.3, 0.1)} />
        <MetricCard label="Active Feeds" value={`${feeds.filter(f => f.status !== 'off').length}/${feeds.length}`} tone="warn" />
        <MetricCard label="Packet Loss" value="0.002%" sub="rolling 1m" tone="ok" />
        <MetricCard label="Sequence Gaps" value="218" sub="OPRA · last 5m" tone="warn" />
        <MetricCard label="Multicast Join" value="142/142" tone="ok" />
      </div>
      <div className="panel">
        <div className="panel-hd"><span>Venue Feeds — Live Status</span></div>
        <table className="tbl">
          <thead>
            <tr><th style={{ width: 28 }}></th><th>Code</th><th>Name</th><th>Region</th><th>Asset</th><th>Session</th><th className="num">Latency</th><th>Pulse</th></tr>
          </thead>
          <tbody>
            {feeds.map(v => (
              <tr key={v.code} className="clickable">
                <td><StatusDot status={v.status} /></td>
                <td className="mono" style={{ fontWeight: 600 }}>{v.code}</td>
                <td>{v.name}</td>
                <td className="fg-2">{v.region}</td>
                <td className="fg-2">{v.asset}</td>
                <td><span className={`chip ${v.session === 'OPEN' ? 'ok' : ''}`}>{v.session}</span></td>
                <td className="num">{v.latency > 0 ? v.latency.toFixed(1) + 'ms' : '—'}</td>
                <td style={{ width: 100 }}>
                  {v.status === 'off' ? <span className="fg-3 t-xs mono">—</span> :
                   <Sparkline data={DATA.makeSeries(v.code.charCodeAt(0), 24, v.status === 'warn' ? 0.4 : 0.15)} height={16} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GenericServiceDetail({ svc }) {
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        <MetricCard label="Status" value={svc.status.toUpperCase()} tone={svc.status} />
        <MetricCard label="Throughput" value={svc.throughput} spark={DATA.makeSeries(svc.id.charCodeAt(0), 40, 0.2)} />
        <MetricCard label="Latency p50" value={svc.latency + 'ms'} spark={DATA.makeSeries(svc.id.charCodeAt(1) || 11, 40, 0.2)} />
        <MetricCard label="Nodes" value={svc.nodes} />
      </div>
      <div className="panel">
        <div className="panel-hd"><span>Nodes · {svc.name}</span></div>
        <table className="tbl">
          <thead><tr><th style={{ width: 28 }}></th><th>Node</th><th>Host</th><th className="num">CPU</th><th className="num">Mem</th><th className="num">Uptime</th></tr></thead>
          <tbody>
            {Array.from({ length: Math.min(svc.nodes, 12) }, (_, i) => {
              const cpu = 20 + ((i * 13) % 60);
              const mem = 30 + ((i * 17) % 50);
              return (
                <tr key={i} className="clickable">
                  <td><StatusDot status={i === 0 && svc.status !== 'ok' ? svc.status : 'ok'} /></td>
                  <td className="mono" style={{ fontWeight: 600 }}>{svc.id}-{String(i + 1).padStart(2, '0')}</td>
                  <td className="fg-2">ny4-rack-{7 + (i % 4)}.prod</td>
                  <td className="num" style={{ color: cpu > 70 ? 'var(--warn)' : 'var(--text-1)' }}>{cpu}%</td>
                  <td className="num">{mem}%</td>
                  <td className="num fg-2">{14 - i}d</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AlgoDetail() {
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
        <MetricCard label="Running Strategies" value="87" tone="ok" />
        <MetricCard label="Total Orders" value="3,310" spark={DATA.makeSeries(101, 40, 0.2)} />
        <MetricCard label="Fills" value="127,758" tone="ok" />
        <MetricCard label="Aggregate P&L" value="+$406k" tone="ok" spark={DATA.makeSeries(111, 40, 0.3, 0.1)} />
        <MetricCard label="Kill-Switch" value="ARMED" sub="session-level" tone="ok" />
      </div>
      <div className="panel">
        <div className="panel-hd"><span>Strategy Containers</span></div>
        <table className="tbl">
          <thead>
            <tr><th style={{ width: 28 }}></th><th>ID</th><th>Strategy</th><th className="num">Orders</th><th className="num">Fills</th><th className="num">P&L</th><th>Activity</th></tr>
          </thead>
          <tbody>
            {DATA.ALGOS.map((a, i) => (
              <tr key={a.id} className="clickable">
                <td><StatusDot status={a.status} /></td>
                <td className="mono" style={{ fontWeight: 600 }}>{a.id}</td>
                <td>{a.name}</td>
                <td className="num">{a.orders}</td>
                <td className="num fg-2">{a.fills.toLocaleString()}</td>
                <td className="num" style={{ color: a.pnl.startsWith('−') ? 'var(--crit)' : 'var(--ok)' }}>{a.pnl}</td>
                <td style={{ width: 120 }}><Sparkline data={DATA.makeSeries(a.id.charCodeAt(0) + i, 30, 0.25, 0.05)} height={18} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TradingHoursDetail() {
  return (
    <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        <MetricCard label="Calendars Loaded" value="142" tone="ok" />
        <MetricCard label="Holidays (YTD)" value="87" />
        <MetricCard label="Upcoming Half-Days" value="3" sub="next: 2026-07-03" tone="warn" />
        <MetricCard label="Session Edits (7d)" value="2" />
      </div>
      <TradingHoursRibbon />
      <div className="panel">
        <div className="panel-hd"><span>Upcoming Session Events (14 days)</span></div>
        <table className="tbl">
          <thead><tr><th>Date</th><th>Venue</th><th>Type</th><th>Open</th><th>Close</th><th>Note</th></tr></thead>
          <tbody>
            {[
              ['2026-04-20', 'NYSE',  'Regular',  '09:30', '16:00', '—'],
              ['2026-04-21', 'LSE',   'Regular',  '08:00', '16:30', '—'],
              ['2026-04-22', 'TSE',   'Regular',  '09:00', '15:00', '—'],
              ['2026-05-25', 'NYSE',  'Holiday',  '—',     '—',     'Memorial Day'],
              ['2026-07-03', 'NYSE',  'Half-day', '09:30', '13:00', 'Independence Day obs.'],
              ['2026-07-03', 'NASDAQ','Half-day', '09:30', '13:00', 'Independence Day obs.'],
              ['2026-07-04', 'NYSE',  'Holiday',  '—',     '—',     'Independence Day'],
            ].map((r, i) => (
              <tr key={i}>
                <td className="mono">{r[0]}</td>
                <td style={{ fontWeight: 600 }}>{r[1]}</td>
                <td><span className={`chip ${r[2] === 'Holiday' ? 'crit' : r[2] === 'Half-day' ? 'warn' : 'ok'}`}>{r[2].toUpperCase()}</span></td>
                <td className="mono">{r[3]}</td>
                <td className="mono">{r[4]}</td>
                <td className="fg-2">{r[5]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ServiceDetailPage({ svcId, onNode }) {
  const svc = DATA.SERVICES.find(s => s.id === svcId);
  if (!svc) return <div style={{ padding: 20 }}>Service not found</div>;
  if (svcId === 'bar') return <BarServiceDetail onNode={onNode} />;
  if (svcId === 'fix') return <FixServiceDetail onNode={onNode} />;
  if (svcId === 'comp') return <CompositionsDetail onNode={onNode} />;
  if (svcId === 'md-feed') return <MdFeedDetail />;
  if (svcId === 'algo') return <AlgoDetail />;
  if (svcId === 'hours') return <TradingHoursDetail />;
  return <GenericServiceDetail svc={svc} />;
}

Object.assign(window, { ServiceDetailPage });
