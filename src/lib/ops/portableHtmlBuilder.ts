export interface PortableHtmlSnapshot {
  appName?: string;
  serverOrigin?: string;
  sharedAppUrl?: string;
  devAppUrl?: string;
  exportedAt?: string;
  exportEmail?: string;
  empires?: any[];
  projects?: any[];
  agents?: any[];
  tasks?: any[];
  notes?: any[];
  workstationTasks?: any[];
  alerts?: any[];
  settings?: Record<string, any>;
}

const DEFAULT_SHARED_URL = 'https://ais-pre-zjwvuzbnojp6w4orzan4c7-107167803123.asia-southeast1.run.app';
const DEFAULT_DEV_URL = 'https://ais-dev-zjwvuzbnojp6w4orzan4c7-107167803123.asia-southeast1.run.app';

export function getDefaultPortableSnapshot(overrides?: Partial<PortableHtmlSnapshot>): PortableHtmlSnapshot {
  const defaultEmpires = [
    {
      id: 'empire-01',
      name: 'Apex Sovereign Capital',
      sector: 'Fintech & AI Yield Systems',
      monthlyRevenue: '$142,800',
      status: 'Active',
      managerName: 'Atlas',
      domain: 'apexsovereign.ai',
    },
    {
      id: 'empire-02',
      name: 'Matrix SaaS Forge',
      sector: 'Automated B2B Micro-SaaS',
      monthlyRevenue: '$86,400',
      status: 'Scaling',
      managerName: 'Nova',
      domain: 'matrixforge.io',
    },
  ];

  const defaultProjects = [
    {
      id: 'proj-01',
      name: 'KOMMANDRA Profit Ops Core',
      empireName: 'Apex Sovereign Capital',
      status: 'live',
      monthlyProfitRunRate: '$48,500/mo',
      tasksCount: 18,
      completedTasksCount: 15,
      ratings: { visual: 9.6, progression: 9.2, vibe: 9.7, feel: 9.5 },
      timeliness: { scheduleStatus: 'ahead', deltaLabel: '+2d ahead', onTimeRatePct: 96, dueDate: '2026-12-15' },
    },
    {
      id: 'proj-02',
      name: 'Autonomous Outbound Hunter SaaS',
      empireName: 'Matrix SaaS Forge',
      status: 'deploying',
      monthlyProfitRunRate: '$31,200/mo',
      tasksCount: 14,
      completedTasksCount: 10,
      ratings: { visual: 9.1, progression: 8.6, vibe: 9.3, feel: 9.0 },
      timeliness: { scheduleStatus: 'on-track', deltaLabel: 'On schedule', onTimeRatePct: 92, dueDate: '2026-12-20' },
    },
    {
      id: 'proj-03',
      name: 'Stripe Instant Checkout Retainer',
      empireName: 'Apex Sovereign Capital',
      status: 'live',
      monthlyProfitRunRate: '$29,400/mo',
      tasksCount: 12,
      completedTasksCount: 11,
      ratings: { visual: 9.4, progression: 9.5, vibe: 9.2, feel: 9.4 },
      timeliness: { scheduleStatus: 'ahead', deltaLabel: '+1d ahead', onTimeRatePct: 98, dueDate: '2026-12-12' },
    },
  ];

  const defaultAgents = [
    { id: 'agent-kassandra-01', name: 'Korban (קָרְבָּן)', role: 'ceo', badgeTitle: 'CEO Clone', status: 'Active', performanceScore: 98, activeTasksCount: 2, maxConcurrentTasks: 4, browserSessions: 3 },
    { id: 'agent-atlas-01', name: 'Atlas', role: 'empire', badgeTitle: 'Empire Manager', status: 'Active', performanceScore: 95, activeTasksCount: 3, maxConcurrentTasks: 4, browserSessions: 2 },
    { id: 'agent-nova-01', name: 'Nova', role: 'empire', badgeTitle: 'Empire Manager', status: 'Idle', performanceScore: 92, activeTasksCount: 1, maxConcurrentTasks: 4, browserSessions: 0 },
    { id: 'agent-nexus-01', name: 'Nexus', role: 'project', badgeTitle: 'Project Lead', status: 'Active', performanceScore: 94, activeTasksCount: 3, maxConcurrentTasks: 4, browserSessions: 2 },
    { id: 'agent-titan-01', name: 'Titan', role: 'workers', badgeTitle: 'Git & Archive Ops', status: 'Active', performanceScore: 96, activeTasksCount: 2, maxConcurrentTasks: 4, browserSessions: 1 },
    { id: 'agent-valkyrie-01', name: 'Valkyrie', role: 'workers', badgeTitle: 'Revenue Hunter', status: 'Busy', performanceScore: 93, activeTasksCount: 4, maxConcurrentTasks: 4, browserSessions: 3 },
  ];

  const defaultAlerts = [
    {
      id: 'alert-1',
      agentName: 'Valkyrie',
      severity: 'warning',
      title: 'High Outbound Queue Saturation',
      metricLabel: '4 / 4 active tasks (100%)',
      recommendation: 'Route overflow B2B prospecting sequences to Nova or Atlas.',
      acknowledged: false,
    },
    {
      id: 'alert-2',
      agentName: 'Korban (קָרְבָּן)',
      severity: 'info',
      title: 'Local Python GGUF Engine Ready',
      metricLabel: 'GGUF Inspector & SQLite Memory Active',
      recommendation: 'Connect to live server URL to query persistent SQLite memory & profit forecasts.',
      acknowledged: false,
    },
  ];

  const defaultNotes = [
    {
      id: 'note-1',
      title: 'KOMMANDRA Launch Checklist',
      category: 'Executive Ops',
      content: 'Use Live Portal to open the hosted KOMMANDRA app, or run portable mode offline with workspace JSON sync.',
      updatedAt: new Date().toISOString().slice(0, 10),
    },
  ];

  const defaultTasks = [
    {
      id: 'task-1',
      title: 'Connect Live Stripe Key & Inspect GGUF Model',
      description: 'Verify STRIPE_SECRET_KEY and local GGUF model status inside Settings -> Server Capabilities.',
      assignedAgent: 'Korban (קָרְבָּן)',
      status: 'in-progress',
      priority: 'high',
    },
    {
      id: 'task-2',
      title: 'Launch Outbound B2B Lead Sprint',
      description: 'Run grounded lead prospecting for SaaS & AI consulting retainers.',
      assignedAgent: 'Valkyrie',
      status: 'todo',
      priority: 'critical',
    },
    {
      id: 'task-3',
      title: 'Export Backup Archive & Sync Repo',
      description: 'Download .ZIP snapshot and confirm workspace.json persistence.',
      assignedAgent: 'Titan',
      status: 'done',
      priority: 'medium',
    },
  ];

  return {
    appName: 'KOMMANDRA — Executive AI Profit Ops Suite',
    sharedAppUrl: DEFAULT_SHARED_URL,
    devAppUrl: DEFAULT_DEV_URL,
    serverOrigin: overrides?.serverOrigin || DEFAULT_SHARED_URL,
    exportedAt: new Date().toISOString(),
    exportEmail: overrides?.exportEmail || 'theaucklandassistant@gmail.com',
    empires: overrides?.empires?.length ? overrides.empires : defaultEmpires,
    projects: overrides?.projects?.length ? overrides.projects : defaultProjects,
    agents: overrides?.agents?.length ? overrides.agents : defaultAgents,
    tasks: overrides?.tasks?.length ? overrides.tasks : defaultTasks,
    workstationTasks: overrides?.workstationTasks?.length ? overrides.workstationTasks : defaultTasks,
    notes: overrides?.notes?.length ? overrides.notes : defaultNotes,
    alerts: overrides?.alerts?.length ? overrides.alerts : defaultAlerts,
    settings: overrides?.settings || {
      exportEmail: overrides?.exportEmail || 'theaucklandassistant@gmail.com',
    },
  };
}

function serializeJsonForHtmlScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/<\/script/gi, '<\\/script');
}

export function buildPortableHtmlDocument(input?: Partial<PortableHtmlSnapshot>): string {
  const snapshot = getDefaultPortableSnapshot(input);
  const embeddedJson = serializeJsonForHtmlScript(snapshot);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KOMMANDRA — Portable Access &amp; Executive Suite</title>
  <style>
    :root {
      --bg: #0a0d16;
      --bg-panel: #111626;
      --bg-card: #0d1220;
      --border: rgba(244, 114, 182, 0.22);
      --border-soft: rgba(148, 163, 184, 0.16);
      --text: #f1f5f9;
      --muted: #94a3b8;
      --pink: #f472b6;
      --rose: #fda4af;
      --sky: #7dd3fc;
      --emerald: #34d399;
      --amber: #fbbf24;
      --danger: #fb7185;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    body {
      background-image: radial-gradient(ellipse 80% 70% at 50% -15%, rgba(244,114,182,0.16), rgba(56,189,248,0.06), rgba(10,13,22,0.96));
    }
    a { color: var(--sky); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .shell {
      display: flex;
      min-height: 100vh;
    }
    .sidebar {
      width: 260px;
      flex-shrink: 0;
      background: rgba(13, 18, 32, 0.94);
      border-right: 1px solid var(--border);
      padding: 20px 14px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 6px 8px;
    }
    .brand-icon {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: linear-gradient(135deg, #f472b6, #fda4af, #7dd3fc);
      color: #0a0d16;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 18px;
      box-shadow: 0 8px 20px rgba(244, 114, 182, 0.28);
    }
    .brand-title {
      font-weight: 800;
      font-size: 16px;
      letter-spacing: 0.04em;
      background: linear-gradient(90deg, #fbcfe8, #ffe4e6, #bae6fd);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .brand-sub {
      font-size: 11px;
      color: var(--muted);
    }
    .nav {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .nav-btn {
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid transparent;
      background: transparent;
      color: #cbd5e1;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 0.15s ease;
    }
    .nav-btn:hover {
      background: rgba(244, 114, 182, 0.1);
      color: #fdf2f8;
    }
    .nav-btn.active {
      background: linear-gradient(90deg, rgba(244, 114, 182, 0.2), rgba(56, 189, 248, 0.14));
      border-color: rgba(244, 114, 182, 0.35);
      color: #ffffff;
    }
    .sidebar-footer {
      margin-top: auto;
      padding: 12px;
      border-radius: 14px;
      background: rgba(17, 22, 38, 0.9);
      border: 1px solid var(--border-soft);
      font-size: 11px;
      color: var(--muted);
      line-height: 1.5;
    }
    .main {
      flex: 1;
      min-width: 0;
      padding: 24px 28px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 20px;
      border-radius: 18px;
      background: rgba(17, 22, 38, 0.85);
      border: 1px solid var(--border);
      backdrop-filter: blur(12px);
    }
    .topbar h1 {
      margin: 0;
      font-size: 19px;
      font-weight: 800;
    }
    .topbar p {
      margin: 4px 0 0;
      font-size: 12px;
      color: var(--muted);
    }
    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 14px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: rgba(13, 18, 32, 0.95);
      color: #f8fafc;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
    .btn-primary {
      border: none;
      color: #0a0d16;
      font-weight: 800;
      background: linear-gradient(90deg, #f472b6, #fda4af, #7dd3fc);
      box-shadow: 0 8px 20px rgba(244, 114, 182, 0.22);
    }
    .btn-sm { padding: 6px 10px; font-size: 11px; border-radius: 10px; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
    .grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
    .card {
      background: rgba(17, 22, 38, 0.86);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 18px;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
    }
    .card-title {
      font-size: 14px;
      font-weight: 700;
      margin: 0 0 10px;
      color: #fdf2f8;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .metric-val {
      font-size: 24px;
      font-weight: 800;
      margin: 4px 0;
      background: linear-gradient(90deg, #fbcfe8, #7dd3fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .metric-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 12px;
    }
    .field label {
      font-size: 11px;
      font-weight: 600;
      color: #fbcfe8;
    }
    .input, .textarea, .select {
      width: 100%;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: rgba(10, 13, 22, 0.92);
      color: var(--text);
      font-size: 13px;
      font-family: inherit;
      outline: none;
    }
    .input:focus, .textarea:focus, .select:focus {
      border-color: var(--pink);
    }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 8px;
      font-size: 10px;
      font-weight: 700;
      background: rgba(244, 114, 182, 0.14);
      color: #fbcfe8;
      border: 1px solid rgba(244, 114, 182, 0.28);
    }
    .badge-ok { background: rgba(52, 211, 153, 0.14); color: #6ee7b7; border-color: rgba(52, 211, 153, 0.3); }
    .badge-warn { background: rgba(251, 191, 36, 0.14); color: #fde68a; border-color: rgba(251, 191, 36, 0.3); }
    .badge-sky { background: rgba(125, 211, 252, 0.14); color: #bae6fd; border-color: rgba(125, 211, 252, 0.3); }
    .status-banner {
      padding: 11px 14px;
      border-radius: 12px;
      font-size: 12px;
      border: 1px solid var(--border);
      background: rgba(13, 18, 32, 0.9);
    }
    .status-banner.error { border-color: rgba(251, 113, 133, 0.45); background: rgba(251, 113, 133, 0.12); color: #fecdd3; }
    .status-banner.success { border-color: rgba(52, 211, 153, 0.45); background: rgba(52, 211, 153, 0.12); color: #a7f3d0; }
    .chat-log {
      min-height: 260px;
      max-height: 420px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px;
      border-radius: 14px;
      background: rgba(10, 13, 22, 0.85);
      border: 1px solid var(--border-soft);
      margin-bottom: 12px;
    }
    .msg {
      padding: 10px 13px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.5;
      white-space: pre-wrap;
    }
    .msg.user {
      align-self: flex-end;
      max-width: 82%;
      background: linear-gradient(135deg, rgba(244,114,182,0.22), rgba(56,189,248,0.16));
      border: 1px solid rgba(244,114,182,0.35);
    }
    .msg.assistant {
      align-self: flex-start;
      max-width: 88%;
      background: rgba(17, 22, 38, 0.96);
      border: 1px solid var(--border-soft);
    }
    .msg-meta {
      font-size: 10px;
      color: var(--muted);
      margin-bottom: 4px;
      font-weight: 700;
    }
    .bar-track {
      height: 7px;
      border-radius: 999px;
      background: rgba(148, 163, 184, 0.15);
      overflow: hidden;
      margin-top: 6px;
    }
    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #f472b6, #7dd3fc);
      border-radius: 999px;
    }
    .kanban {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
    }
    .kanban-col {
      background: rgba(10, 13, 22, 0.78);
      border: 1px solid var(--border-soft);
      border-radius: 14px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .task-card {
      padding: 10px 12px;
      border-radius: 12px;
      background: rgba(17, 22, 38, 0.95);
      border: 1px solid var(--border);
      font-size: 12px;
    }
    .iframe-wrap {
      width: 100%;
      height: 620px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: #05070e;
    }
    .iframe-wrap iframe {
      width: 100%;
      height: 100%;
      border: 0;
    }
    .hidden { display: none !important; }
    @media (max-width: 840px) {
      .shell { flex-direction: column; }
      .sidebar { width: 100%; border-right: 0; border-bottom: 1px solid var(--border); }
      .nav { flex-direction: row; flex-wrap: wrap; }
      .nav-btn { width: auto; }
    }
  </style>
</head>
<body>
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-icon">ק</div>
        <div>
          <div class="brand-title">KOMMANDRA</div>
          <div class="brand-sub">Portable Access Suite</div>
        </div>
      </div>

      <nav class="nav" id="navList">
        <button class="nav-btn active" data-view="portal">Live Portal &amp; Access <span class="badge">Live</span></button>
        <button class="nav-btn" data-view="workstation">AI Workstation &amp; Chat <span class="badge-sky badge">AI</span></button>
        <button class="nav-btn" data-view="telemetry">Executive Telemetry <span class="badge-ok badge" id="navProjCount">0</span></button>
        <button class="nav-btn" data-view="kanban">Tasks &amp; Notes <span class="badge" id="navTaskCount">0</span></button>
        <button class="nav-btn" data-view="backup">Backup &amp; Sync <span class="badge">JSON</span></button>
      </nav>

      <div class="sidebar-footer">
        <div><strong>Snapshot Exported:</strong></div>
        <div id="sidebarExportTime">-</div>
        <div style="margin-top:6px;"><strong>Owner Target:</strong> <span id="sidebarEmail">-</span></div>
        <div style="margin-top:6px;">Works offline with local browser storage, or connects directly to your hosted KOMMANDRA server.</div>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <h1>KOMMANDRA Portable Command Access</h1>
          <p id="connectionSubline">Standalone HTML Launcher &amp; Mirror · Open live hosted app or run offline tools below</p>
        </div>
        <div class="btn-row">
          <a id="btnOpenPrimary" class="btn btn-primary" href="#" target="_blank" rel="noopener noreferrer">Open Live KOMMANDRA App</a>
          <button id="btnToggleEmbed" class="btn" type="button">Toggle Embedded View</button>
          <button id="btnQuickSync" class="btn" type="button">Sync From Server</button>
        </div>
      </header>

      <div id="globalBanner" class="status-banner hidden"></div>

      <!-- VIEW 1: LIVE PORTAL & SERVER ACCESS -->
      <section id="view-portal" class="view-section">
        <div class="grid-2">
          <div class="card">
            <div class="card-title">
              <span>Hosted KOMMANDRA Endpoints</span>
              <span class="badge-sky badge">1-Click Access</span>
            </div>
            <div class="field">
              <label for="serverUrlInput">Active KOMMANDRA Server URL</label>
              <input id="serverUrlInput" class="input" type="url" placeholder="https://..." />
            </div>
            <div class="btn-row" style="margin-bottom:14px;">
              <button class="btn btn-sm" type="button" id="btnUseShared">Shared App URL</button>
              <button class="btn btn-sm" type="button" id="btnUseDev">Dev App URL</button>
              <button class="btn btn-sm" type="button" id="btnSaveServerUrl">Save URL</button>
              <a id="linkOpenExternal" class="btn btn-primary btn-sm" href="#" target="_blank" rel="noopener noreferrer">Launch in New Tab</a>
            </div>
            <p style="font-size:12px; color:var(--muted); margin:0; line-height:1.6;">
              Tip: Save this HTML file anywhere on your computer or phone. Whenever you open it, click <strong>Launch in New Tab</strong> for your full authenticated app, or sign in on the right panel to query your server APIs.
            </p>
          </div>

          <div class="card">
            <div class="card-title">
              <span>Direct Server API Sign-In</span>
              <span id="apiAuthBadge" class="badge badge-warn">Not Connected</span>
            </div>
            <div class="field">
              <label for="loginUsername">Username</label>
              <input id="loginUsername" class="input" type="text" value="admin" />
            </div>
            <div class="field">
              <label for="loginPassword">Password</label>
              <input id="loginPassword" class="input" type="password" placeholder="Enter your KOMMANDRA password" />
            </div>
            <div class="btn-row">
              <button id="btnApiLogin" class="btn btn-primary" type="button">Connect &amp; Verify Server</button>
              <button id="btnCheckStatus" class="btn" type="button">Check /api/ops/status</button>
            </div>
            <div id="statusReadout" style="margin-top:12px; font-size:12px; color:var(--muted);"></div>
          </div>
        </div>

        <div id="embedContainer" class="card hidden" style="margin-top:16px;">
          <div class="card-title">
            <span>Embedded Live Preview Frame</span>
            <a id="embedFallbackLink" class="btn btn-sm" href="#" target="_blank" rel="noopener noreferrer">Pop Out Fullscreen</a>
          </div>
          <p style="font-size:11px; color:var(--muted); margin:0 0 10px;">
            Note: If your hosting environment requires first-party cookies or blocks third-party iframe framing, use <strong>Pop Out Fullscreen</strong> above.
          </p>
          <div class="iframe-wrap">
            <iframe id="liveAppFrame" title="KOMMANDRA Live Application"></iframe>
          </div>
        </div>
      </section>

      <!-- VIEW 2: AI WORKSTATION & SLASH COMMANDS -->
      <section id="view-workstation" class="view-section hidden">
        <div class="card">
          <div class="card-title">
            <span>Korban (קָרְבָּן) AI Command &amp; Chat</span>
            <div class="btn-row">
              <select id="modelSelect" class="select" style="width:auto; padding:6px 10px; font-size:11px;">
                <option value="python-agent-gguf">Python GGUF Agent</option>
                <option value="kommandara-memory-core.gguf">kommandara-memory-core.gguf</option>
              </select>
              <label style="display:flex; align-items:center; gap:5px; font-size:11px; color:var(--muted); cursor:pointer;">
                <input id="webSearchToggle" type="checkbox" checked /> Memory Recall
              </label>
            </div>
          </div>

          <div class="btn-row" style="margin-bottom:10px;">
            <button class="btn btn-sm cmd-chip" data-cmd="/status">/status</button>
            <button class="btn btn-sm cmd-chip" data-cmd="/forecast">/forecast</button>
            <button class="btn btn-sm cmd-chip" data-cmd="/sales">/sales</button>
            <button class="btn btn-sm cmd-chip" data-cmd="/mine">/mine</button>
            <button class="btn btn-sm cmd-chip" data-cmd="/council">/council</button>
            <button class="btn btn-sm cmd-chip" data-cmd="/help">/help</button>
          </div>

          <div id="chatLog" class="chat-log"></div>

          <div style="display:flex; gap:10px;">
            <input id="chatInput" class="input" type="text" placeholder="Ask Korban or run /forecast, /sales, /status..." />
            <button id="btnSendChat" class="btn btn-primary" type="button">Send</button>
          </div>
        </div>
      </section>

      <!-- VIEW 3: EXECUTIVE TELEMETRY -->
      <section id="view-telemetry" class="view-section hidden">
        <div class="grid-4" id="telemetryMetrics"></div>
        <div class="grid-2" style="margin-top:16px;">
          <div class="card">
            <div class="card-title"><span>Projects · Ratings &amp; Timeliness</span></div>
            <div id="projectsList" style="display:flex; flex-direction:column; gap:12px;"></div>
          </div>
          <div class="card">
            <div class="card-title"><span>Agent Alerts &amp; Workforce Roster</span></div>
            <div id="alertsList" style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;"></div>
            <div id="agentsList" style="display:flex; flex-direction:column; gap:10px;"></div>
          </div>
        </div>
      </section>

      <!-- VIEW 4: TASKS & NOTES -->
      <section id="view-kanban" class="view-section hidden">
        <div class="grid-2" style="margin-bottom:16px;">
          <div class="card">
            <div class="card-title"><span>Add Portable Task</span></div>
            <div class="field">
              <label for="newTaskTitle">Task Title</label>
              <input id="newTaskTitle" class="input" type="text" placeholder="e.g. Review weekly Stripe MRR" />
            </div>
            <div class="field">
              <label for="newTaskAgent">Assigned Agent</label>
              <input id="newTaskAgent" class="input" type="text" value="Korban (קָרְבָּן)" />
            </div>
            <button id="btnAddTask" class="btn btn-primary" type="button">Add Task to Board</button>
          </div>

          <div class="card">
            <div class="card-title"><span>Quick Executive Note</span></div>
            <div class="field">
              <label for="newNoteTitle">Note Title</label>
              <input id="newNoteTitle" class="input" type="text" placeholder="Note heading" />
            </div>
            <div class="field">
              <label for="newNoteBody">Content</label>
              <textarea id="newNoteBody" class="textarea" rows="2" placeholder="Operational memo..."></textarea>
            </div>
            <button id="btnAddNote" class="btn btn-primary" type="button">Save Note Locally</button>
          </div>
        </div>

        <div class="kanban" id="kanbanBoard"></div>

        <div class="card" style="margin-top:16px;">
          <div class="card-title"><span>Saved Notes</span></div>
          <div id="notesList" class="grid-2"></div>
        </div>
      </section>

      <!-- VIEW 5: BACKUP & SYNC -->
      <section id="view-backup" class="view-section hidden">
        <div class="grid-2">
          <div class="card">
            <div class="card-title"><span>Portable Workspace JSON</span></div>
            <p style="font-size:12px; color:var(--muted); margin-top:0; line-height:1.6;">
              Export your portable HTML workspace state to <code style="color:#fbcfe8;">workspace.json</code> or load a <code style="color:#7dd3fc;">workspace.json</code> extracted from your KOMMANDRA .ZIP archive.
            </p>
            <div class="btn-row">
              <button id="btnDownloadJson" class="btn btn-primary" type="button">Download workspace.json</button>
              <label class="btn" style="cursor:pointer;">
                Import workspace.json
                <input id="importJsonInput" type="file" accept=".json,application/json" style="display:none;" />
              </label>
              <button id="btnResetSnapshot" class="btn" type="button">Reset to Embedded Snapshot</button>
            </div>
          </div>

          <div class="card">
            <div class="card-title"><span>Empires Summary</span></div>
            <div id="empiresList" style="display:flex; flex-direction:column; gap:10px;"></div>
          </div>
        </div>
      </section>
    </main>
  </div>

  <script id="kommandra-snapshot" type="application/json">${embeddedJson}</script>
  <script>
    (function () {
      var STORAGE_KEY = 'kommandra_portable_workspace_v1';
      var SERVER_KEY = 'kommandra_portable_server_url';
      var TOKEN_KEY = 'kommandra_portable_auth_token';

      var rawSnapshot = document.getElementById('kommandra-snapshot').textContent || '{}';
      var embedded = JSON.parse(rawSnapshot);

      function loadState() {
        try {
          var saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            var parsed = JSON.parse(saved);
            return Object.assign({}, embedded, parsed);
          }
        } catch (e) {}
        return JSON.parse(JSON.stringify(embedded));
      }

      var state = loadState();
      var serverUrl = localStorage.getItem(SERVER_KEY) || embedded.serverOrigin || embedded.sharedAppUrl || '';
      var authToken = localStorage.getItem(TOKEN_KEY) || '';
      var messages = [
        {
          role: 'assistant',
          model: 'KOMMANDRA Portable',
          content: 'Portable Command Suite ready. Use "Open Live KOMMANDRA App" for your full server workspace, connect via "Direct Server API Sign-In" for live Python GGUF + SQLite memory queries, or manage projects, tasks, and notes locally right here.'
        }
      ];

      function saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {}
      }

      function showBanner(msg, type) {
        var el = document.getElementById('globalBanner');
        el.textContent = msg;
        el.className = 'status-banner ' + (type || '');
        el.classList.remove('hidden');
      }

      function cleanUrl(u) {
        return String(u || '').trim().replace(/\\/+$/, '');
      }

      function syncServerLinks() {
        serverUrl = cleanUrl(serverUrl);
        document.getElementById('serverUrlInput').value = serverUrl;
        var primary = document.getElementById('btnOpenPrimary');
        var ext = document.getElementById('linkOpenExternal');
        var pop = document.getElementById('embedFallbackLink');
        if (serverUrl) {
          primary.href = serverUrl;
          ext.href = serverUrl;
          pop.href = serverUrl;
        }
        var authBadge = document.getElementById('apiAuthBadge');
        if (authToken) {
          authBadge.textContent = 'Token Ready';
          authBadge.className = 'badge badge-ok';
        } else {
          authBadge.textContent = 'Not Connected';
          authBadge.className = 'badge badge-warn';
        }
      }

      function setView(viewName) {
        document.querySelectorAll('.nav-btn').forEach(function (btn) {
          btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
        });
        document.querySelectorAll('.view-section').forEach(function (sec) {
          sec.classList.toggle('hidden', sec.id !== 'view-' + viewName);
        });
      }

      document.getElementById('navList').addEventListener('click', function (e) {
        var btn = e.target.closest('.nav-btn');
        if (!btn) return;
        setView(btn.getAttribute('data-view'));
      });

      function apiFetch(path, options) {
        var base = cleanUrl(serverUrl);
        if (!base) {
          return Promise.reject(new Error('Set a valid KOMMANDRA Server URL first.'));
        }
        var opts = Object.assign({}, options || {});
        var headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
        if (authToken) {
          headers['Authorization'] = 'Bearer ' + authToken;
        }
        opts.headers = headers;
        return fetch(base + path, opts);
      }

      document.getElementById('btnUseShared').addEventListener('click', function () {
        serverUrl = embedded.sharedAppUrl || '';
        localStorage.setItem(SERVER_KEY, serverUrl);
        syncServerLinks();
        showBanner('Switched server target to Shared App URL.', 'success');
      });

      document.getElementById('btnUseDev').addEventListener('click', function () {
        serverUrl = embedded.devAppUrl || '';
        localStorage.setItem(SERVER_KEY, serverUrl);
        syncServerLinks();
        showBanner('Switched server target to Development App URL.', 'success');
      });

      document.getElementById('btnSaveServerUrl').addEventListener('click', function () {
        serverUrl = cleanUrl(document.getElementById('serverUrlInput').value);
        localStorage.setItem(SERVER_KEY, serverUrl);
        syncServerLinks();
        showBanner('Saved KOMMANDRA Server URL: ' + serverUrl, 'success');
      });

      document.getElementById('btnToggleEmbed').addEventListener('click', function () {
        var box = document.getElementById('embedContainer');
        var frame = document.getElementById('liveAppFrame');
        box.classList.toggle('hidden');
        if (!box.classList.contains('hidden') && serverUrl) {
          frame.src = serverUrl;
        }
      });

      document.getElementById('btnApiLogin').addEventListener('click', async function () {
        var username = document.getElementById('loginUsername').value.trim();
        var password = document.getElementById('loginPassword').value;
        serverUrl = cleanUrl(document.getElementById('serverUrlInput').value);
        localStorage.setItem(SERVER_KEY, serverUrl);
        syncServerLinks();
        try {
          var res = await apiFetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username: username, password: password })
          });
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok || !data.token) {
            throw new Error(data.error || ('Login failed (' + res.status + ')'));
          }
          authToken = data.token;
          localStorage.setItem(TOKEN_KEY, authToken);
          syncServerLinks();
          showBanner('Authenticated with KOMMANDRA server as ' + (data.user && data.user.username ? data.user.username : username) + '.', 'success');
          document.getElementById('btnCheckStatus').click();
        } catch (err) {
          showBanner('Server API connection error: ' + err.message + '. If opening from file://, launch the hosted URL directly in a browser tab.', 'error');
        }
      });

      document.getElementById('btnCheckStatus').addEventListener('click', async function () {
        var readout = document.getElementById('statusReadout');
        readout.textContent = 'Checking server capabilities...';
        try {
          var res = await apiFetch('/api/ops/status');
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            throw new Error(data.error || ('HTTP ' + res.status));
          }
          readout.innerHTML = '';
          var summary = [
            'AI Engine: ' + (data.aiConfigured ? data.activeModel : 'Not configured'),
            'Stripe: ' + (data.stripeConfigured ? 'Ready' : 'Unconfigured'),
            'GitHub: ' + (data.githubConfigured ? 'Ready' : 'Unconfigured'),
            'Email: ' + (data.emailConfigured ? 'Ready' : 'Unconfigured')
          ].join(' · ');
          readout.textContent = summary;
          showBanner('Live server capabilities verified.', 'success');
        } catch (err) {
          readout.textContent = 'Unable to query server API directly: ' + err.message;
        }
      });

      document.getElementById('btnQuickSync').addEventListener('click', async function () {
        try {
          var res = await apiFetch('/api/workspace');
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok || !data.workspace) {
            throw new Error(data.error || ('HTTP ' + res.status));
          }
          state = Object.assign({}, state, data.workspace);
          saveState();
          renderAll();
          showBanner('Synced live workspace state from KOMMANDRA server.', 'success');
        } catch (err) {
          showBanner('Workspace sync failed: ' + err.message, 'error');
        }
      });

      function renderChat() {
        var log = document.getElementById('chatLog');
        log.innerHTML = '';
        messages.forEach(function (m) {
          var wrap = document.createElement('div');
          wrap.className = 'msg ' + (m.role === 'user' ? 'user' : 'assistant');
          var meta = document.createElement('div');
          meta.className = 'msg-meta';
          meta.textContent = m.role === 'user' ? 'Kassandra (CEO)' : (m.model || 'KOMMANDRA');
          var body = document.createElement('div');
          body.textContent = m.content;
          wrap.appendChild(meta);
          wrap.appendChild(body);
          log.appendChild(wrap);
        });
        log.scrollTop = log.scrollHeight;
      }

      async function handleSendChat(overrideText) {
        var input = document.getElementById('chatInput');
        var text = String(overrideText !== undefined ? overrideText : input.value).trim();
        if (!text) return;
        if (overrideText === undefined) input.value = '';

        messages.push({ role: 'user', content: text });
        renderChat();

        if (text === '/help') {
          messages.push({
            role: 'assistant',
            model: 'KOMMANDRA Portable',
            content: 'Commands: /status (snapshot telemetry), /forecast (profit summary), /sales (outbound squad summary), /mine (scrap pipeline), /council (alerts). Any regular prompt calls your connected server /api/agents/chat endpoint.'
          });
          renderChat();
          return;
        }

        if (text === '/status' || text === '/council') {
          var projects = Array.isArray(state.projects) ? state.projects : [];
          var alerts = Array.isArray(state.alerts) ? state.alerts.filter(function (a) { return !a.acknowledged; }) : [];
          messages.push({
            role: 'assistant',
            model: 'Snapshot Telemetry',
            content: 'Active Empires: ' + (state.empires ? state.empires.length : 0) +
              '\\nTracked Projects: ' + projects.length +
              '\\nActive Agents: ' + (state.agents ? state.agents.length : 0) +
              '\\nOpen Alerts: ' + alerts.length +
              (alerts.length ? ('\\nTop Alert: ' + alerts[0].agentName + ' — ' + alerts[0].title) : '')
          });
          renderChat();
          return;
        }

        if (authToken && serverUrl) {
          try {
            var model = document.getElementById('modelSelect').value;
            var webSearch = document.getElementById('webSearchToggle').checked;
            var res = await apiFetch('/api/agents/chat', {
              method: 'POST',
              body: JSON.stringify({
                agentRole: 'executive',
                agentName: 'Korban (קָרְבָּן)',
                message: text,
                preferredModel: model,
                useWebSearch: webSearch
              })
            });
            var data = await res.json().catch(function () { return {}; });
            if (!res.ok || data.error) {
              throw new Error(data.error || ('HTTP ' + res.status));
            }
            messages.push({
              role: 'assistant',
              model: data.model || model,
              content: data.text || 'Completed.'
            });
            renderChat();
            return;
          } catch (err) {
            messages.push({
              role: 'assistant',
              model: 'Server Error',
              content: 'Live server call failed (' + err.message + '). Check your connection in Live Portal -> Direct Server API Sign-In or launch the hosted app tab.'
            });
            renderChat();
            return;
          }
        }

        messages.push({
          role: 'assistant',
          model: 'Offline Mode',
          content: 'Not currently authenticated against the live server API from this local HTML file. Connect in "Live Portal & Access -> Direct Server API Sign-In" or open the hosted app URL to run live Python GGUF Agent requests.'
        });
        renderChat();
      }

      document.getElementById('btnSendChat').addEventListener('click', function () { handleSendChat(); });
      document.getElementById('chatInput').addEventListener('keydown', function (e) {
        if (e.key === 'Enter') handleSendChat();
      });
      document.querySelectorAll('.cmd-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          handleSendChat(chip.getAttribute('data-cmd'));
        });
      });

      function renderTelemetry() {
        var empires = Array.isArray(state.empires) ? state.empires : [];
        var projects = Array.isArray(state.projects) ? state.projects : [];
        var agents = Array.isArray(state.agents) ? state.agents : [];
        var alerts = Array.isArray(state.alerts) ? state.alerts : [];
        var tasks = Array.isArray(state.workstationTasks) ? state.workstationTasks : (Array.isArray(state.tasks) ? state.tasks : []);

        document.getElementById('navProjCount').textContent = String(projects.length);
        document.getElementById('navTaskCount').textContent = String(tasks.length);

        var metricsEl = document.getElementById('telemetryMetrics');
        metricsEl.innerHTML = '';
        [
          { label: 'Empires', val: String(empires.length), sub: 'Profit Divisions' },
          { label: 'Active Projects', val: String(projects.length), sub: 'Tracked Pipelines' },
          { label: 'Autonomous Agents', val: String(agents.length), sub: 'Squad Roster' },
          { label: 'Open Alerts', val: String(alerts.filter(function (a) { return !a.acknowledged; }).length), sub: 'Attention Needed' }
        ].forEach(function (m) {
          var card = document.createElement('div');
          card.className = 'card';
          card.innerHTML = '<div class="metric-label"></div><div class="metric-val"></div><div style="font-size:11px;color:var(--muted);"></div>';
          card.children[0].textContent = m.label;
          card.children[1].textContent = m.val;
          card.children[2].textContent = m.sub;
          metricsEl.appendChild(card);
        });

        var projList = document.getElementById('projectsList');
        projList.innerHTML = '';
        projects.forEach(function (p) {
          var pct = p.tasksCount ? Math.min(100, Math.round(((p.completedTasksCount || 0) / p.tasksCount) * 100)) : 0;
          var r = p.ratings || { visual: 8.5, progression: 8.5, vibe: 8.5, feel: 8.5 };
          var overall = (((r.visual + r.progression + r.vibe + r.feel + (pct / 10)) / 5)).toFixed(1);
          var t = p.timeliness || { deltaLabel: 'On schedule', onTimeRatePct: 90 };

          var row = document.createElement('div');
          row.className = 'task-card';
          var top = document.createElement('div');
          top.style.display = 'flex';
          top.style.justifyContent = 'space-between';
          top.style.gap = '8px';
          var title = document.createElement('strong');
          title.textContent = p.name;
          var score = document.createElement('span');
          score.className = 'badge badge-ok';
          score.textContent = overall + '/10 · ' + pct + '%';
          top.appendChild(title);
          top.appendChild(score);

          var meta = document.createElement('div');
          meta.style.fontSize = '11px';
          meta.style.color = 'var(--muted)';
          meta.style.marginTop = '4px';
          meta.textContent = (p.empireName || '') + ' · ' + (t.deltaLabel || 'On track') + ' · Visual ' + r.visual + ' · Vibe ' + r.vibe + ' · Feel ' + r.feel;

          var track = document.createElement('div');
          track.className = 'bar-track';
          var fill = document.createElement('div');
          fill.className = 'bar-fill';
          fill.style.width = pct + '%';
          track.appendChild(fill);

          row.appendChild(top);
          row.appendChild(meta);
          row.appendChild(track);
          projList.appendChild(row);
        });

        var alertsEl = document.getElementById('alertsList');
        alertsEl.innerHTML = '';
        alerts.forEach(function (a, idx) {
          var box = document.createElement('div');
          box.className = 'task-card';
          box.style.opacity = a.acknowledged ? '0.55' : '1';
          var head = document.createElement('div');
          head.style.display = 'flex';
          head.style.justifyContent = 'space-between';
          head.style.alignItems = 'center';
          var ttl = document.createElement('strong');
          ttl.textContent = a.agentName + ': ' + a.title;
          var ackBtn = document.createElement('button');
          ackBtn.className = 'btn btn-sm';
          ackBtn.type = 'button';
          ackBtn.textContent = a.acknowledged ? 'Acknowledged' : 'Acknowledge';
          ackBtn.addEventListener('click', function () {
            state.alerts[idx].acknowledged = !state.alerts[idx].acknowledged;
            saveState();
            renderTelemetry();
          });
          head.appendChild(ttl);
          head.appendChild(ackBtn);

          var sub = document.createElement('div');
          sub.style.fontSize = '11px';
          sub.style.color = 'var(--muted)';
          sub.style.marginTop = '4px';
          sub.textContent = (a.metricLabel || '') + ' — ' + (a.recommendation || '');

          box.appendChild(head);
          box.appendChild(sub);
          alertsEl.appendChild(box);
        });

        var agentsEl = document.getElementById('agentsList');
        agentsEl.innerHTML = '';
        agents.slice(0, 12).forEach(function (ag) {
          var active = ag.activeTasksCount || 2;
          var max = ag.maxConcurrentTasks || 4;
          var load = Math.min(100, Math.round((active / max) * 100));
          var box = document.createElement('div');
          box.className = 'task-card';
          var head = document.createElement('div');
          head.style.display = 'flex';
          head.style.justifyContent = 'space-between';
          var nm = document.createElement('strong');
          nm.textContent = ag.name + ' (' + (ag.badgeTitle || ag.role) + ')';
          var ld = document.createElement('span');
          ld.className = 'badge ' + (load >= 90 ? 'badge-warn' : 'badge-sky');
          ld.textContent = load + '% load';
          head.appendChild(nm);
          head.appendChild(ld);
          box.appendChild(head);
          agentsEl.appendChild(box);
        });

        var empEl = document.getElementById('empiresList');
        empEl.innerHTML = '';
        empires.forEach(function (em) {
          var box = document.createElement('div');
          box.className = 'task-card';
          box.textContent = em.name + ' · ' + (em.monthlyRevenue || '$0') + ' · Manager: ' + (em.managerName || 'Korban');
          empEl.appendChild(box);
        });
      }

      function renderKanbanAndNotes() {
        var board = document.getElementById('kanbanBoard');
        board.innerHTML = '';
        var tasks = Array.isArray(state.workstationTasks) ? state.workstationTasks : [];
        if (!tasks.length && Array.isArray(state.tasks)) {
          tasks = state.tasks.map(function (t) {
            return {
              id: t.id,
              title: t.title,
              description: t.description || '',
              assignedAgent: t.assignedAgent || 'Korban',
              status: t.status === 'completed' ? 'done' : (t.status === 'pending' ? 'todo' : 'in-progress')
            };
          });
          state.workstationTasks = tasks;
        }

        var cols = [
          { key: 'todo', label: 'To Do' },
          { key: 'in-progress', label: 'In Progress' },
          { key: 'review', label: 'Review' },
          { key: 'done', label: 'Done' }
        ];

        cols.forEach(function (col) {
          var colEl = document.createElement('div');
          colEl.className = 'kanban-col';
          var h = document.createElement('div');
          h.style.fontSize = '12px';
          h.style.fontWeight = '700';
          h.style.color = '#fbcfe8';
          h.textContent = col.label;
          colEl.appendChild(h);

          tasks.filter(function (t) { return (t.status || 'todo') === col.key; }).forEach(function (t) {
            var card = document.createElement('div');
            card.className = 'task-card';
            var ttl = document.createElement('div');
            ttl.style.fontWeight = '700';
            ttl.textContent = t.title;
            var sub = document.createElement('div');
            sub.style.fontSize = '11px';
            sub.style.color = 'var(--muted)';
            sub.style.margin = '4px 0 8px';
            sub.textContent = t.assignedAgent || 'Korban';

            var moveRow = document.createElement('div');
            moveRow.className = 'btn-row';
            cols.forEach(function (targetCol) {
              if (targetCol.key !== col.key) {
                var b = document.createElement('button');
                b.className = 'btn btn-sm';
                b.type = 'button';
                b.textContent = '-> ' + targetCol.label;
                b.addEventListener('click', function () {
                  t.status = targetCol.key;
                  saveState();
                  renderKanbanAndNotes();
                });
                moveRow.appendChild(b);
              }
            });

            card.appendChild(ttl);
            card.appendChild(sub);
            card.appendChild(moveRow);
            colEl.appendChild(card);
          });

          board.appendChild(colEl);
        });

        var notesEl = document.getElementById('notesList');
        notesEl.innerHTML = '';
        var notes = Array.isArray(state.notes) ? state.notes : [];
        notes.forEach(function (n) {
          var box = document.createElement('div');
          box.className = 'task-card';
          var ttl = document.createElement('div');
          ttl.style.fontWeight = '700';
          ttl.textContent = n.title;
          var body = document.createElement('div');
          body.style.fontSize = '12px';
          body.style.color = '#cbd5e1';
          body.style.marginTop = '6px';
          body.textContent = n.content;
          box.appendChild(ttl);
          box.appendChild(body);
          notesEl.appendChild(box);
        });
      }

      document.getElementById('btnAddTask').addEventListener('click', function () {
        var title = document.getElementById('newTaskTitle').value.trim();
        var agent = document.getElementById('newTaskAgent').value.trim() || 'Korban';
        if (!title) return;
        state.workstationTasks = state.workstationTasks || [];
        state.workstationTasks.unshift({
          id: 'task-' + Date.now(),
          title: title,
          assignedAgent: agent,
          status: 'todo'
        });
        document.getElementById('newTaskTitle').value = '';
        saveState();
        renderAll();
      });

      document.getElementById('btnAddNote').addEventListener('click', function () {
        var title = document.getElementById('newNoteTitle').value.trim();
        var content = document.getElementById('newNoteBody').value.trim();
        if (!title && !content) return;
        state.notes = state.notes || [];
        state.notes.unshift({
          id: 'note-' + Date.now(),
          title: title || 'Untitled Note',
          content: content,
          updatedAt: new Date().toISOString().slice(0, 10)
        });
        document.getElementById('newNoteTitle').value = '';
        document.getElementById('newNoteBody').value = '';
        saveState();
        renderAll();
      });

      document.getElementById('btnDownloadJson').addEventListener('click', function () {
        var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'kommandra-workspace-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });

      document.getElementById('importJsonInput').addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || '{}'));
            state = Object.assign({}, state, parsed);
            saveState();
            renderAll();
            showBanner('Imported workspace.json successfully.', 'success');
          } catch (err) {
            showBanner('Invalid JSON file: ' + err.message, 'error');
          }
        };
        reader.readAsText(file);
      });

      document.getElementById('btnResetSnapshot').addEventListener('click', function () {
        localStorage.removeItem(STORAGE_KEY);
        state = JSON.parse(JSON.stringify(embedded));
        renderAll();
        showBanner('Restored embedded KOMMANDRA snapshot.', 'success');
      });

      function renderAll() {
        document.getElementById('sidebarExportTime').textContent = (state.exportedAt || '').slice(0, 19).replace('T', ' ');
        document.getElementById('sidebarEmail').textContent = state.exportEmail || 'theaucklandassistant@gmail.com';
        syncServerLinks();
        renderChat();
        renderTelemetry();
        renderKanbanAndNotes();
      }

      renderAll();
    })();
  </script>
</body>
</html>
`;
}
