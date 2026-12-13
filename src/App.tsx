import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Bell,
  Boxes,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Gauge,
  LayoutDashboard,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Building2,
  Bot,
  Landmark,
  RadioTower,
  PlugZap,
  UserRoundCog,
  ScrollText,
  LogOut,
  Menu,
} from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as ChartTooltip } from 'recharts'
import { fetchEvaluations, fetchGaps, fetchPolicies, getAdminToken, login, setAdminToken } from './api'
import type { Policy, PolicyEvaluation, PolicyGap } from './types'

type LoadState<T> = {
  data: T
  loading: boolean
  error: string | null
}

type TimeRange = '24h' | '7d' | '30d'

const navItems = [
  { label: 'Platform Overview', icon: LayoutDashboard, active: true },
  { label: 'Tenant Management', icon: Building2, active: false },
  { label: 'Agent Explorer', icon: Bot, active: false },
  { label: 'Platform Policies', icon: ShieldCheck, active: false },
  { label: 'Platform Decisions', icon: SlidersHorizontal, active: false },
  { label: 'Runtime Monitoring', icon: RadioTower, active: false },
  { label: 'Integrations', icon: PlugZap, active: false },
  { label: 'Platform Users & Roles', icon: UserRoundCog, active: false },
  { label: 'Platform Audit', icon: ScrollText, active: false },
]

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(token)
      onLogin()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <div className="brand-mark" aria-hidden="true"><ShieldCheck size={28} /></div>
        <p className="eyebrow">VoyagerMinds</p>
        <h1 id="login-title">Platform Administration</h1>
        <p className="login-copy">Sign in with the platform administrator credential configured for the Gateway.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-token">Administrator credential</label>
          <input
            id="admin-token"
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoComplete="current-password"
            required
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy || !token.trim()}>
            {busy ? 'Signing in…' : 'Open console'}
          </button>
        </form>
      </section>
    </main>
  )
}

function Panel({ title, action, children, className = '' }: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={`panel ${className}`}>
      <header className="panel-header">
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  )
}

function StateMessage({ state, empty = 'No data available', onRetry }: {
  state: 'loading' | 'empty' | 'error' | 'unavailable'
  empty?: string
  onRetry?: () => void
}) {
  if (state === 'loading') return <div className="panel-state"><span className="spinner" /> Loading…</div>
  if (state === 'error') return (
    <div className="panel-state error-state">
      <span>Data temporarily unavailable</span>
      {onRetry && <button className="text-button" onClick={onRetry}>Retry</button>}
    </div>
  )
  if (state === 'unavailable') return <div className="panel-state unavailable-state">Unavailable — endpoint not implemented</div>
  return <div className="panel-state">{empty}</div>
}

function KpiCard({ label, value, detail, tone = 'neutral', unavailable = false }: {
  label: string
  value: string
  detail: string
  tone?: 'neutral' | 'good' | 'warn'
  unavailable?: boolean
}) {
  return (
    <article className={`kpi-card ${unavailable ? 'kpi-unavailable' : ''}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      <div className={`kpi-detail ${tone}`}>{detail}</div>
    </article>
  )
}

function withinRange(timestamp: string, range: TimeRange) {
  const hours = range === '24h' ? 24 : range === '7d' ? 168 : 720
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return false
  return Date.now() - date.getTime() <= hours * 60 * 60 * 1000
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(Boolean(getAdminToken()))
  const [mobileNav, setMobileNav] = useState(false)
  const [range, setRange] = useState<TimeRange>('7d')
  const [policies, setPolicies] = useState<LoadState<Policy[]>>({ data: [], loading: true, error: null })
  const [evaluations, setEvaluations] = useState<LoadState<PolicyEvaluation[]>>({ data: [], loading: true, error: null })
  const [gaps, setGaps] = useState<LoadState<PolicyGap[]>>({ data: [], loading: true, error: null })
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  async function loadData() {
    setRefreshing(true)
    const [policyResult, evaluationResult, gapResult] = await Promise.allSettled([
      fetchPolicies(),
      fetchEvaluations(),
      fetchGaps(),
    ])

    setPolicies(policyResult.status === 'fulfilled'
      ? { data: policyResult.value.items, loading: false, error: null }
      : { data: [], loading: false, error: policyResult.reason instanceof Error ? policyResult.reason.message : 'Policy request failed' })
    setEvaluations(evaluationResult.status === 'fulfilled'
      ? { data: evaluationResult.value, loading: false, error: null }
      : { data: [], loading: false, error: evaluationResult.reason instanceof Error ? evaluationResult.reason.message : 'Evaluation request failed' })
    setGaps(gapResult.status === 'fulfilled'
      ? { data: gapResult.value, loading: false, error: null }
      : { data: [], loading: false, error: gapResult.reason instanceof Error ? gapResult.reason.message : 'Policy gap request failed' })
    setRefreshing(false)
    setLastUpdated(new Date())
  }

  useEffect(() => {
    if (authenticated) void loadData()
  }, [authenticated])

  const filteredEvaluations = useMemo(
    () => evaluations.data.filter((item) => withinRange(item.timestamp, range)),
    [evaluations.data, range],
  )

  const decisionCounts = useMemo(() => {
    const counts = { ALLOW: 0, DENY: 0, INDETERMINATE: 0, 'NO MATCH': 0 }
    filteredEvaluations.forEach((item) => {
      if (item.reason_code === 'NO_MATCHING_POLICY') counts['NO MATCH'] += 1
      else counts[item.decision] += 1
    })
    return counts
  }, [filteredEvaluations])

  const policyDonut = [
    { name: 'ALLOW', value: decisionCounts.ALLOW, color: '#50d3c1' },
    { name: 'DENY', value: decisionCounts.DENY, color: '#f07b72' },
    { name: 'INDETERMINATE', value: decisionCounts.INDETERMINATE, color: '#f1b84b' },
    { name: 'NO MATCH', value: decisionCounts['NO MATCH'], color: '#9b82ed' },
  ].filter((item) => item.value > 0)

  const policyViolations = filteredEvaluations.filter((item) => item.decision === 'DENY')
  const openGaps = gaps.data.filter((item) => item.review_status !== 'REJECTED' && item.review_status !== 'APPROVED')
  const totalEvaluations = filteredEvaluations.length

  if (!authenticated) return <LoginScreen onLogin={() => setAuthenticated(true)} />

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={21} /></div>
          <div>
            <strong>VOYAGERMinds</strong>
            <span>SECURING WHAT'S NEXT</span>
          </div>
        </div>
        <nav aria-label="Platform administration">
          {navItems.map((item) => {
            const Icon = item.icon
            const enabled = item.active
            return (
              <button
                key={item.label}
                className={`nav-item ${item.active ? 'nav-active' : ''}`}
                disabled={!enabled}
                title={!enabled ? 'Not implemented in M7.2' : undefined}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.active && <span className="active-dot" />}
              </button>
            )
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="admin-avatar">PA</div>
          <div>
            <strong>Platform Admin</strong>
            <span>Administrator</span>
          </div>
          <button
            className="icon-button"
            aria-label="Sign out"
            onClick={() => { setAdminToken(''); setAuthenticated(false) }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileNav(true)}>
            <Menu size={19} />
          </button>
          <div className="page-title">
            <span>Platform Admin</span>
            <h1>Platform Overview</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Bell size={18} /><span className="notification-dot" /></button>
            <button className="icon-button" aria-label="Help"><CircleHelp size={18} /></button>
            <div className="profile-control">
              <div className="profile-avatar">PA</div>
              <div>
                <strong>Platform Admin</strong>
                <span>Administrator</span>
              </div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="toolbar">
          <div className="time-controls">
            {(['24h', '7d', '30d'] as TimeRange[]).map((item) => (
              <button key={item} className={range === item ? 'range-active' : ''} onClick={() => setRange(item)}>
                {item === '24h' ? '24 Hours' : item === '7d' ? '7 Days' : '30 Days'}
              </button>
            ))}
          </div>
          <div className="update-controls">
            <span><Clock3 size={14} /> {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Not updated'}</span>
            <button className="icon-button" aria-label="Refresh dashboard" onClick={() => void loadData()} disabled={refreshing}>
              <RefreshCw size={16} className={refreshing ? 'spinning' : ''} />
            </button>
          </div>
        </div>

        <div className="dashboard">
          <section className="kpi-grid" aria-label="Platform key metrics">
            <KpiCard label="Total Tenants" value="Unavailable" detail="Tenant aggregate endpoint missing" unavailable />
            <KpiCard label="Active Tenants" value="Unavailable" detail="Tenant health endpoint missing" unavailable />
            <KpiCard label="Total Agents" value="Unavailable" detail="Platform agent aggregate missing" unavailable />
            <KpiCard label="Active Executions" value="Unavailable" detail="Execution metrics missing" unavailable />
            <KpiCard label="Policy Violations" value={evaluations.loading ? '—' : String(policyViolations.length)} detail={`${range} loaded evaluations`} tone={policyViolations.length ? 'warn' : 'good'} />
            <KpiCard label="Open Detections" value="Unavailable" detail="Detection API missing" unavailable />
            <KpiCard label="Intent & Behaviour Deviation" value="Unavailable" detail="Backend metric definition missing" unavailable />
          </section>

          <div className="overview-grid">
            <Panel title="Platform Security Posture" action={<Gauge size={17} className="panel-icon" />} className="posture-panel">
              <StateMessage state="unavailable" />
            </Panel>

            <Panel title="Agent Activity Across Tenants" action={<Activity size={17} className="panel-icon" />} className="activity-panel">
              <StateMessage state="unavailable" />
            </Panel>

            <Panel title="Platform-wide Policy Decisions" action={<ChevronRight size={17} className="panel-icon" />} className="decisions-panel">
              {evaluations.loading ? <StateMessage state="loading" /> : evaluations.error ? <StateMessage state="error" onRetry={() => void loadData()} /> : totalEvaluations === 0 ? <StateMessage state="empty" empty="No evaluations in this range" /> : (
                <div className="donut-layout">
                  <div className="donut-chart">
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie data={policyDonut} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={2}>
                          {policyDonut.map((item) => <Cell key={item.name} fill={item.color} />)}
                        </Pie>
                        <ChartTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="donut-center"><strong>{totalEvaluations}</strong><span>Total</span></div>
                  </div>
                  <div className="decision-legend">
                    {policyDonut.map((item) => (
                      <div key={item.name} className="decision-legend-row">
                        <span className="legend-dot" style={{ background: item.color }} />
                        <span>{item.name}</span>
                        <strong>{item.value}</strong>
                        <em>{totalEvaluations ? Math.round((item.value / totalEvaluations) * 100) : 0}%</em>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Panel>

            <Panel title="Intent & Behaviour Deviation" action={<CircleHelp size={16} className="panel-icon" />} className="intent-panel">
              <StateMessage state="unavailable" />
            </Panel>

            <Panel title="Tenant Health & Activity" className="tenant-panel">
              <StateMessage state="unavailable" />
            </Panel>

            <Panel title="Total Events by Agent — Platform" action={<Boxes size={17} className="panel-icon" />} className="events-panel">
              <StateMessage state="unavailable" />
            </Panel>

            <Panel title="Recent Platform Policy Violations" className="violations-panel">
              {evaluations.loading ? <StateMessage state="loading" /> : evaluations.error ? <StateMessage state="error" onRetry={() => void loadData()} /> : policyViolations.length === 0 ? <StateMessage state="empty" empty="No policy violations in this range" /> : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Time</th><th>Tenant</th><th>Agent</th><th>Platform Policy</th><th>Deviation</th><th>Severity</th></tr>
                    </thead>
                    <tbody>
                      {policyViolations.slice(0, 8).map((item) => (
                        <tr key={item.evaluation_id}>
                          <td>{new Date(item.timestamp).toLocaleString()}</td>
                          <td><span className="tenant-id" title={item.tenant_id}>{item.tenant_id.slice(0, 8)}…</span></td>
                          <td>{item.agent_id ? `${item.agent_id.slice(0, 8)}…` : 'Unavailable'}</td>
                          <td><span className="policy-code">{item.reason_code}</span></td>
                          <td><span className="muted">Unavailable</span></td>
                          <td><span className={`severity ${item.reason_code === 'PLATFORM_RESTRICTION' ? 'critical' : 'warn'}`}>{item.reason_code === 'PLATFORM_RESTRICTION' ? 'Critical' : 'Warning'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel title="Policy Gap Review" action={<span className="count-pill">{openGaps.length}</span>} className="gaps-panel">
              {gaps.loading ? <StateMessage state="loading" /> : gaps.error ? <StateMessage state="error" onRetry={() => void loadData()} /> : openGaps.length === 0 ? <StateMessage state="empty" empty="No open policy gaps" /> : (
                <div className="gap-list">
                  {openGaps.slice(0, 5).map((gap) => (
                    <div key={gap.gap_id} className="gap-row">
                      <span className="gap-icon"><Landmark size={16} /></span>
                      <span><strong>{gap.requested_action}</strong><small>{gap.tenant_id.slice(0, 8)}… · {gap.review_status}</small></span>
                      <ChevronRight size={16} />
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>
      </main>
    </div>
  )
}
