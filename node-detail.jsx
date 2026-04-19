// Level 3 drilldown: individual node / symbol / session / venue.

function NodeDetailPage({ node, onBack }) {
  if (!node) return null;
  const { type, data } = node;

  if (type === 'symbol') {
    return (
      <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          <MetricCard label="Symbol" value={data.sym} tone="accent" />
          <MetricCard label="Last Price" value={data.last.toFixed(2)} spark={DATA.makeSeries(data.sym.charCodeAt(0), 40, 0.3, 0.05)} />
          <MetricCard label="Bars Today" value={data.bars.toLocaleString()} sub={`expected 1,248`} tone={data.gaps > 0 ? 'warn' : 'ok'} />
          <MetricCard label="Gaps" value={data.gaps} tone={data.gaps > 0 ? 'warn' : 'ok'} />
          <MetricCard label="Lag" value={data.lag.toFixed(1) + 'ms'} tone={data.lag > 2 ? 'warn' : 'ok'} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 10 }}>
          <div className="panel">
            <div className="panel-hd"><span>Price · 1m bars (last 4 hours)</span></div>
            <div style={{ padding: 10 }}>
              <Sparkline data={DATA.makeSeries(data.sym.charCodeAt(0), 120, 0.3, 0.08)} height={160} stroke={1.2} />
            </div>
          </div>
          <div className="panel">
            <div className="panel-hd"><span>Recent Bars</span></div>
            <div style={{ maxHeight: 200, overflow: 'auto' }}>
              <table className="tbl">
                <thead><tr><th>Time</th><th className="num">O</th><th className="num">H</th><th className="num">L</th><th className="num">C</th><th className="num">Vol</th></tr></thead>
                <tbody>
                  {Array.from({ length: 15 }, (_, i) => {
                    const t = new Date(Date.now() - i * 60000);
                    const base = data.last;
                    const o = base + ((i * 7) % 10 - 5) * 0.12;
                    const c = base + ((i * 11) % 10 - 5) * 0.12;
                    const h = Math.max(o, c) + 0.15;
                    const l = Math.min(o, c) - 0.15;
                    const v = 8000 + ((i * 313) % 12000);
                    return (
                      <tr key={i}>
                        <td className="mono fg-2">{t.toTimeString().slice(0, 5)}</td>
                        <td className="num">{o.toFixed(2)}</td>
                        <td className="num fg-ok">{h.toFixed(2)}</td>
                        <td className="num fg-crit">{l.toFixed(2)}</td>
                        <td className="num">{c.toFixed(2)}</td>
                        <td className="num fg-2">{v.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-hd"><span>Bar Quality · last 24h</span></div>
          <div style={{ padding: 10, display: 'grid', gridTemplateColumns: 'repeat(96, 1fr)', gap: 1 }}>
            {Array.from({ length: 96 }, (_, i) => {
              const r = (data.sym.charCodeAt(0) * (i + 1)) % 100;
              const s = data.gaps > 0 && (i === 42 || i === 73) ? 'warn' : r > 95 ? 'warn' : 'ok';
              return (
                <div key={i} title={`15m bucket ${i}: ${s}`} style={{
                  aspectRatio: '1',
                  background: s === 'ok' ? 'var(--ok)' : s === 'warn' ? 'var(--warn)' : 'var(--crit)',
                  opacity: 0.7,
                }} />
              );
            })}
          </div>
          <div className="t-xs fg-3" style={{ padding: '4px 10px 10px', display: 'flex', justifyContent: 'space-between' }}>
            <span>24h ago</span><span>now</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'fix') {
    return (
      <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          <MetricCard label="Session" value={data.id} tone="accent" />
          <MetricCard label="Counterparty" value={data.counterparty} />
          <MetricCard label="Venue" value={data.venue} />
          <MetricCard label="Msgs (24h)" value={data.msgs.toLocaleString()} spark={DATA.makeSeries(data.id.charCodeAt(4), 40, 0.2)} />
          <MetricCard label="Last Heartbeat" value={data.last} tone={data.status} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="panel">
            <div className="panel-hd"><span>Message Log · tail</span>
              <span className="spacer" />
              <span className="chip info pulse">LIVE</span>
            </div>
            <div style={{ maxHeight: 320, overflow: 'auto', fontFamily: 'var(--mono)', fontSize: 10, padding: 8 }}>
              {[
                ['14:24:31.221', '35=D', 'NewOrderSingle', 'AAPL BUY 500 @ 228.14'],
                ['14:24:31.224', '35=8', 'ExecutionReport', '39=0 (NEW) OrderID=P4X12'],
                ['14:24:31.301', '35=8', 'ExecutionReport', '39=1 (PARTIAL) 200@228.14'],
                ['14:24:31.402', '35=8', 'ExecutionReport', '39=2 (FILLED) 300@228.14'],
                ['14:24:32.104', '35=D', 'NewOrderSingle', 'MSFT SELL 100 @ 441.80'],
                ['14:24:32.112', '35=8', 'ExecutionReport', '39=0 (NEW) OrderID=P4X13'],
                ['14:24:32.180', '35=8', 'ExecutionReport', '39=2 (FILLED) 100@441.82'],
                ['14:24:33.001', '35=0', 'Heartbeat', '—'],
                ['14:24:33.514', '35=D', 'NewOrderSingle', 'NVDA BUY 1000 @ 142.35'],
                ['14:24:33.519', '35=3', 'Reject', 'Tag 44 missing'],
                ['14:24:34.001', '35=0', 'Heartbeat', '—'],
                ['14:24:35.001', '35=0', 'Heartbeat', '—'],
              ].map((r, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '90px 50px 130px 1fr', gap: 8, padding: '3px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ color: 'var(--text-3)' }}>{r[0]}</span>
                  <span style={{ color: 'var(--accent)' }}>{r[1]}</span>
                  <span style={{ color: r[2] === 'Reject' ? 'var(--crit)' : r[2] === 'Heartbeat' ? 'var(--text-2)' : 'var(--text-0)' }}>{r[2]}</span>
                  <span style={{ color: 'var(--text-1)' }}>{r[3]}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="panel">
              <div className="panel-hd"><span>Orders / min (24h)</span></div>
              <div style={{ padding: 10 }}><Sparkline data={DATA.makeSeries(data.id.charCodeAt(4) + 3, 60, 0.3, 0.05)} height={80} /></div>
            </div>
            <div className="panel">
              <div className="panel-hd"><span>Session Controls</span></div>
              <div style={{ padding: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn accent">Restart Session</button>
                <button className="btn">Resend Sequence</button>
                <button className="btn">Force Logout</button>
                <button className="btn">View Config</button>
                <button className="btn">Failover to DR</button>
              </div>
              <div style={{ padding: '0 12px 12px' }}>
                <div className="t-xs fg-3" style={{ marginBottom: 6 }}>Session params</div>
                <div className="mono t-xs" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', rowGap: 3, color: 'var(--text-1)' }}>
                  <span className="fg-3">SenderCompID</span><span>PROP-NY-01</span>
                  <span className="fg-3">TargetCompID</span><span>{data.counterparty.toUpperCase().replace(/\s/g, '')}-FIX</span>
                  <span className="fg-3">Host</span><span>fix-gw-{data.venue.toLowerCase()}.prod:9878</span>
                  <span className="fg-3">Version</span><span>FIX.4.4</span>
                  <span className="fg-3">Started</span><span>2026-04-19 09:28:01</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'composition') {
    return (
      <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          <MetricCard label="Composition" value={data.id} tone="accent" />
          <MetricCard label="Constituents" value={data.constituents.toLocaleString()} />
          <MetricCard label="Current Value" value={data.value.toLocaleString()} spark={DATA.makeSeries(data.id.charCodeAt(0), 40, 0.3)} />
          <MetricCard label="Last Update" value={data.updated} tone={data.status} />
          <MetricCard label="Recalc Rate" value="2.1k/s" tone="ok" />
        </div>
        <div className="panel">
          <div className="panel-hd"><span>Constituent Contribution (top 20)</span></div>
          <table className="tbl">
            <thead><tr><th>Symbol</th><th className="num">Weight</th><th className="num">Price</th><th className="num">Contribution</th><th>Trend</th></tr></thead>
            <tbody>
              {['AAPL','MSFT','NVDA','AMZN','GOOGL','META','BRK.B','LLY','AVGO','JPM','UNH','V','XOM','TSLA','WMT','JNJ','PG','MA','HD','ORCL'].map((s, i) => (
                <tr key={s}>
                  <td style={{ fontWeight: 600 }}>{s}</td>
                  <td className="num">{(7.2 / (i + 1) + 0.3).toFixed(3)}%</td>
                  <td className="num">{(100 + ((s.charCodeAt(0) * 3.1) % 500)).toFixed(2)}</td>
                  <td className="num fg-ok">+{((7.2 / (i + 1)) * 0.8).toFixed(2)} bps</td>
                  <td style={{ width: 90 }}><Sparkline data={DATA.makeSeries(s.charCodeAt(0) + i, 24, 0.3, 0.05)} height={16} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (type === 'venue') {
    return (
      <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          <MetricCard label="Venue" value={data.code} tone="accent" />
          <MetricCard label="Name" value={data.name} />
          <MetricCard label="Region" value={data.region} />
          <MetricCard label="Session" value={data.session} tone={data.session === 'OPEN' ? 'ok' : 'off'} />
          <MetricCard label="Latency" value={data.latency > 0 ? data.latency.toFixed(1) + 'ms' : '—'} tone={data.status} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="panel">
            <div className="panel-hd"><span>Tick rate (last hour)</span></div>
            <div style={{ padding: 10 }}>
              {data.status !== 'off' ? <Sparkline data={DATA.makeSeries(data.code.charCodeAt(0), 80, 0.35, 0.02)} height={120} /> : <div className="fg-3 t-sm" style={{ padding: 30, textAlign: 'center' }}>market closed · no tick flow</div>}
            </div>
          </div>
          <div className="panel">
            <div className="panel-hd"><span>Linked services</span></div>
            <table className="tbl">
              <thead><tr><th style={{ width: 28 }}></th><th>Service</th><th>Role</th></tr></thead>
              <tbody>
                <tr><td><StatusDot status="ok" /></td><td>Market Data Feed</td><td className="fg-2">inbound · UDP multicast</td></tr>
                <tr><td><StatusDot status="ok" /></td><td>Bar Service</td><td className="fg-2">consumer</td></tr>
                <tr><td><StatusDot status={data.status} /></td><td>Order Routing (FIX)</td><td className="fg-2">outbound · {data.session === 'OPEN' ? '3 sessions' : '0 sessions'}</td></tr>
                <tr><td><StatusDot status="ok" /></td><td>Tick Store</td><td className="fg-2">persister</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return <div style={{ padding: 20 }}>Unknown node type</div>;
}

Object.assign(window, { NodeDetailPage });
