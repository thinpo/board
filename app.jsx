// Main app shell: topbar, rail, router, tweaks.

const { useState: _uS, useEffect: _uE } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "dark",
  "accent": "amber",
  "density": "dense"
}/*EDITMODE-END*/;

function Topbar({ view, onHome, query, setQuery, railCollapsed, toggleRail }) {
  return (
    <div className="topbar">
      <button className="btn ghost" onClick={toggleRail} title={railCollapsed ? 'Show sidebar' : 'Hide sidebar'}
        style={{ padding: '4px 6px', marginRight: -4 }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
          <rect x="1.5" y="2.5" width="11" height="9" />
          <line x1="5" y1="2.5" x2="5" y2="11.5" />
          {railCollapsed && <line x1="7.5" y1="5.5" x2="10" y2="7" />}
          {railCollapsed && <line x1="10" y1="7" x2="7.5" y2="8.5" />}
          {!railCollapsed && <line x1="10" y1="5.5" x2="7.5" y2="7" />}
          {!railCollapsed && <line x1="7.5" y1="7" x2="10" y2="8.5" />}
        </svg>
      </button>
      <div className="brand" onClick={onHome} style={{ cursor: 'pointer' }}>
        <div className="dot" />
        <span>MERIDIAN</span>
        <span className="fg-3" style={{ fontWeight: 400, letterSpacing: '0.08em' }}>// PLATFORM OPS</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 12 }}>
        <span className="dot-status ok" />
        <span className="t-xs u fg-1" style={{ letterSpacing: '0.1em', fontWeight: 600 }}>OPERATIONAL</span>
        <span className="chip warn" style={{ marginLeft: 4 }}>2 WARN</span>
        <span className="chip crit">1 CRIT</span>
      </div>

      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 320 }}>
          <input
            className="input"
            style={{ width: '100%', paddingLeft: 26 }}
            placeholder="search services, venues, symbols, sessions…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <svg width="12" height="12" viewBox="0 0 12 12" style={{ position: 'absolute', left: 8, top: 6, color: 'var(--text-3)' }}>
            <circle cx="5" cy="5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M7.5 7.5 L 10 10" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </div>
      </div>

      <MarketClock />

      <div style={{ display: 'flex', gap: 4 }}>
        <button className="btn ghost">Alerts</button>
        <button className="btn ghost">Runbooks</button>
        <button className="btn">JK</button>
      </div>
    </div>
  );
}

function Rail({ route, goTo }) {
  const groups = [
    { title: 'OVERVIEW',   items: [{ id: 'overview',     label: 'All Platform',    icon: '▢' }] },
    { title: 'SERVICES',   items: DATA.SERVICES.map(s => ({
      id: 'svc:' + s.id, label: s.name, icon: s.id, status: s.status, sub: s.nodes
    }))},
    { title: 'NETWORK',    items: [
      { id: 'connectivity', label: 'Connectivity Matrix', icon: '⊞', sub: DATA.VENUES.length },
      { id: 'svc:hours',    label: 'Trading Hours',       icon: 'hours' },
    ]},
  ];

  return (
    <div className="rail">
      {groups.map(g => (
        <div key={g.title}>
          <div className="rail-section"><h4>{g.title}</h4></div>
          {g.items.map(it => {
            const active = route.view === it.id ||
                           (it.id.startsWith('svc:') && route.view === 'service' && route.svc === it.id.slice(4)) ||
                           (it.id === 'overview' && route.view === 'overview') ||
                           (it.id === 'connectivity' && route.view === 'connectivity');
            return (
              <div
                key={it.id}
                className={`rail-item ${active ? 'active' : ''}`}
                onClick={() => {
                  if (it.id === 'overview') goTo({ view: 'overview' });
                  else if (it.id === 'connectivity') goTo({ view: 'connectivity' });
                  else if (it.id.startsWith('svc:')) goTo({ view: 'service', svc: it.id.slice(4) });
                }}
              >
                <div style={{ width: 14, display: 'flex', justifyContent: 'center' }}>
                  {typeof it.icon === 'string' && it.icon.length <= 2
                    ? <span style={{ color: active ? 'var(--accent)' : 'var(--text-3)' }}>{it.icon}</span>
                    : <ServiceIcon id={it.icon} />}
                </div>
                <span style={{ flex: 1 }}>{it.label}</span>
                {it.status && <StatusDot status={it.status} />}
                {it.sub !== undefined && <span className="count">{it.sub}</span>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Statusbar() {
  const now = useNow();
  return (
    <div className="statusbar">
      <span><span className="fg-3">BUILD</span> 2026.04.19-r1284</span>
      <span><span className="fg-3">ENV</span> <span className="fg-ok">PROD</span></span>
      <span><span className="fg-3">REGION</span> ny4 · lon3 · tyo1</span>
      <span><span className="fg-3">KAFKA</span> <span className="fg-ok">●</span> 12/12 brokers</span>
      <span><span className="fg-3">CPU</span> 41%</span>
      <span><span className="fg-3">MEM</span> 63%</span>
      <span><span className="fg-3">NET</span> 2.8 Gbps</span>
      <span style={{ marginLeft: 'auto' }}>
        <span className="fg-3">SESSION </span>jkl@meridian · <span className="fg-accent">ops</span>
      </span>
      <span className="fg-3">{now.toISOString().slice(0, 19) + 'Z'}</span>
    </div>
  );
}

function Breadcrumb({ route, goTo }) {
  const parts = [{ label: 'Platform', view: 'overview' }];
  if (route.view === 'connectivity') parts.push({ label: 'Connectivity Matrix', current: true });
  if (route.view === 'service') {
    const svc = DATA.SERVICES.find(s => s.id === route.svc);
    parts.push({ label: svc?.name || route.svc, current: !route.node, view: 'service', svc: route.svc });
    if (route.node) {
      const n = route.node.data;
      const lbl = n.sym || n.id || n.code || 'Node';
      parts.push({ label: lbl, current: true });
    }
  }
  return (
    <div className="crumb">
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="sep">/</span>}
          {p.current ? <span className="current">{p.label}</span> : <a onClick={() => goTo(p.view === 'service' ? { view: 'service', svc: p.svc } : { view: p.view })}>{p.label}</a>}
        </React.Fragment>
      ))}
      <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
        <button className="btn ghost t-xs">Export</button>
        <button className="btn ghost t-xs">Share</button>
      </span>
    </div>
  );
}

// --- Tweaks ---
function Tweaks({ tweaks, setTweak, open, onClose }) {
  if (!open) return null;
  return (
    <div className="tweaks">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
        <h5 style={{ margin: 0 }}>Tweaks</h5>
        <button className="btn ghost t-xs" style={{ marginLeft: 'auto' }} onClick={onClose}>×</button>
      </div>

      <div className="tweaks-row">
        <label>Theme</label>
        {['dark', 'darker', 'light'].map(t => (
          <button key={t} className={`sw ${tweaks.theme === t ? 'active' : ''}`} onClick={() => setTweak({ theme: t })}>{t}</button>
        ))}
      </div>

      <div className="tweaks-row">
        <label>Accent</label>
        {[
          { id: 'amber',   col: '#f5a623' },
          { id: 'green',   col: '#2dd47e' },
          { id: 'cyan',    col: '#3ad7e3' },
          { id: 'magenta', col: '#ff4dd2' },
        ].map(c => (
          <button key={c.id}
            className={`sw sw-color ${tweaks.accent === c.id ? 'active' : ''}`}
            style={{ background: c.col }}
            onClick={() => setTweak({ accent: c.id })}
            title={c.id}
          />
        ))}
      </div>

      <div className="tweaks-row">
        <label>Density</label>
        {['dense', 'comfortable'].map(d => (
          <button key={d} className={`sw ${tweaks.density === d ? 'active' : ''}`} onClick={() => setTweak({ density: d })}>{d}</button>
        ))}
      </div>

      <div className="t-xs fg-3" style={{ marginTop: 6, lineHeight: 1.4 }}>
        Changes apply live. Toolbar · Tweaks to hide.
      </div>
    </div>
  );
}

// --- Main App ---
function App() {
  const [route, setRoute] = useState(() => {
    try {
      const saved = localStorage.getItem('meridian.route');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { view: 'overview' };
  });
  const [query, setQuery] = useState('');
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const [tweaksOpen, setTweaksOpen] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(() => {
    try { return localStorage.getItem('meridian.rail') === 'collapsed'; } catch (e) { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem('meridian.rail', railCollapsed ? 'collapsed' : 'open'); } catch (e) {}
  }, [railCollapsed]);

  useEffect(() => {
    try { localStorage.setItem('meridian.route', JSON.stringify(route)); } catch (e) {}
  }, [route]);

  useEffect(() => {
    document.documentElement.dataset.theme = tweaks.theme;
    document.documentElement.dataset.accent = tweaks.accent;
    document.body.style.fontSize = tweaks.density === 'comfortable' ? '13px' : '12px';
  }, [tweaks]);

  // Tweaks listener
  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type === '__activate_edit_mode') setTweaksOpen(true);
      if (e.data?.type === '__deactivate_edit_mode') setTweaksOpen(false);
    };
    window.addEventListener('message', handler);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', handler);
  }, []);

  const setTweak = (delta) => {
    setTweaks(prev => {
      const next = { ...prev, ...delta };
      window.parent.postMessage({ type: '__edit_mode_set_keys', edits: delta }, '*');
      return next;
    });
  };

  const goTo = (r) => setRoute(r);
  const openService = (svcId) => setRoute({ view: 'service', svc: svcId });
  const openNode = (node) => setRoute(r => ({ ...r, node }));
  const openVenue = (v) => setRoute({ view: 'service', svc: 'md-feed', node: { type: 'venue', data: v } });

  let body;
  if (route.view === 'overview') body = <OverviewPage onService={openService} onVenue={openVenue} />;
  else if (route.view === 'connectivity') body = <ConnectivityPage onVenue={openVenue} />;
  else if (route.view === 'service') {
    body = route.node
      ? <NodeDetailPage node={route.node} onBack={() => setRoute(r => ({ ...r, node: undefined }))} />
      : <ServiceDetailPage svcId={route.svc} onNode={openNode} />;
  }

  return (
    <div className="app" data-screen-label={route.view === 'overview' ? 'Overview' : route.view === 'connectivity' ? 'Connectivity' : 'Service Detail'} data-rail={railCollapsed ? 'collapsed' : 'open'}>
      <Topbar view={route.view} onHome={() => setRoute({ view: 'overview' })} query={query} setQuery={setQuery} railCollapsed={railCollapsed} toggleRail={() => setRailCollapsed(c => !c)} />
      <div className="main" style={{ gridTemplateColumns: railCollapsed ? '1fr' : '200px 1fr' }}>
        {!railCollapsed && <Rail route={route} goTo={goTo} />}
        <div className="content">
          {route.view !== 'overview' && <Breadcrumb route={route} goTo={goTo} />}
          {body}
        </div>
      </div>
      <Statusbar />
      <Tweaks tweaks={tweaks} setTweak={setTweak} open={tweaksOpen} onClose={() => setTweaksOpen(false)} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
