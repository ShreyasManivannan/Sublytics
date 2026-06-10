import React, { useState, useMemo, useEffect, useCallback } from 'react'
import {
  DollarSign, TrendingUp, CheckCircle, Calendar,
  AlertTriangle, RefreshCw, ArrowUpRight, ChevronUp, ChevronDown,
  ChevronsUpDown, Search, Bell, Zap, Target, Award,
  PieChart as PieIcon, BarChart2, Lightbulb, Flame,
  Clock, Star, ShieldCheck, CreditCard,
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
  Area, AreaChart, Legend,
} from 'recharts'
import useSubscriptionStore from '../store/subscriptionStore'
import useAuthStore from '../store/authStore'
import KPICard from '../components/KPICard'
import ServiceAvatar from '../components/ServiceAvatar'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const toMonthly = (s) => {
  const cyc = (s.cycle || s.billing_cycle || '').toLowerCase()
  if (cyc === 'yearly') return s.amount / 12
  if (cyc === 'weekly') return s.amount * 4.33
  return s.amount
}

const daysUntil = (d) => Math.ceil((new Date(d) - new Date()) / 86400000)

const getCatBadge = (cat) => ({
  Entertainment: 'badge-purple', Music: 'badge-pink', Productivity: 'badge-blue',
  'Cloud Storage': 'badge-cyan', Design: 'badge-orange', Education: 'badge-warning',
  Fitness: 'badge-success', Developer: 'badge-gray', Other: 'badge-gray',
}[cat] ?? 'badge-accent')

// Health score algorithm
function calcHealthScore(subs, monthlyTotal, budget) {
  if (!subs.length) return 100
  const active      = subs.filter((s) => s.status === 'active')
  const autopayPct  = active.length ? active.filter((s) => s.autopay).length / active.length : 1
  const overdue     = active.filter((s) => daysUntil(s.renewalDate) < 0).length
  const expired     = subs.filter((s) => s.status === 'expired').length
  const budgetOk    = budget > 0 ? Math.min(1, budget / Math.max(monthlyTotal, 1)) : 1

  const score = Math.round(
    autopayPct * 35 +
    Math.max(0, (1 - overdue * 0.1)) * 25 +
    Math.max(0, (1 - expired * 0.05)) * 20 +
    budgetOk * 20
  )
  return Math.min(100, Math.max(0, score))
}

// ─── Chart Custom Tooltip ────────────────────────────────────────────────────

const ChartTooltip = ({ active, payload, label, formatFn }) => {
  if (!active || !payload?.length) return null
  const val = payload[0].value ?? payload[0].payload?.value
  return (
    <div style={{
      background: '#fff', border: '1px solid var(--border)',
      borderRadius: 'var(--r-md)', padding: '0.75rem 1rem',
      boxShadow: 'var(--shadow-lg)', fontSize: '0.8125rem',
    }}>
      <p style={{ fontWeight: 700, color: 'var(--text-1)', marginBottom: '0.25rem' }}>
        {payload[0].name || label || payload[0].payload?.name}
      </p>
      <p style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1rem' }}>
        {formatFn ? formatFn(val) : val}
      </p>
    </div>
  )
}

// ─── Sort icon ───────────────────────────────────────────────────────────────

const SortIcon = ({ field, sortKey, sortDir }) => {
  if (sortKey !== field) return <ChevronsUpDown size={12} style={{ opacity: 0.35, marginLeft: 3 }} />
  return sortDir === 'asc'
    ? <ChevronUp size={12} style={{ marginLeft: 3 }} />
    : <ChevronDown size={12} style={{ marginLeft: 3 }} />
}

// ─── Days badge ──────────────────────────────────────────────────────────────

const DaysBadge = ({ days }) => {
  if (days < 0)   return <span className="badge badge-danger">Overdue</span>
  if (days === 0) return <span className="badge badge-danger">Today!</span>
  if (days <= 3)  return <span className="badge badge-danger">{days}d</span>
  if (days <= 7)  return <span className="badge badge-warning">{days}d</span>
  return <span className="badge badge-success">{days}d</span>
}

// ─── Budget progress bar ─────────────────────────────────────────────────────

function BudgetMeter({ spent, budget, formatFn }) {
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0
  const over = pct >= 100
  const warn = pct >= 80

  return (
    <div style={{
      background: 'var(--bg-surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--r-xl)', padding: '1.25rem',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 34, height: 34, borderRadius: 'var(--r-md)', background: over ? 'var(--danger-bg)' : 'var(--success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Target size={16} color={over ? 'var(--danger)' : 'var(--success)'} />
          </div>
          <div>
            <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-1)' }}>Monthly Budget</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>Spending limit tracker</p>
          </div>
        </div>
        <span style={{
          padding: '0.3rem 0.75rem', borderRadius: 'var(--r-full)',
          fontSize: '0.75rem', fontWeight: 700,
          background: over ? 'var(--danger-bg)' : warn ? 'var(--warning-bg)' : 'var(--success-bg)',
          color: over ? 'var(--danger)' : warn ? 'var(--warning)' : 'var(--success)',
          border: `1px solid ${over ? 'rgba(239,68,68,0.2)' : warn ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}`,
        }}>{pct}% used</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.5rem' }}>
        <span style={{ color: 'var(--text-2)', fontWeight: 500 }}>Spent: <strong style={{ color: 'var(--text-1)' }}>{formatFn(spent)}</strong></span>
        <span style={{ color: 'var(--text-2)', fontWeight: 500 }}>Budget: <strong style={{ color: 'var(--text-1)' }}>{formatFn(budget)}</strong></span>
      </div>

      <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 'var(--r-full)', overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 'var(--r-full)',
          width: `${pct}%`,
          background: over
            ? 'linear-gradient(90deg, var(--danger), #dc2626)'
            : warn
            ? 'linear-gradient(90deg, var(--warning), #d97706)'
            : 'linear-gradient(90deg, var(--accent), var(--success))',
          transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
        }} />
      </div>

      {over && (
        <p style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600, marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <AlertTriangle size={12} /> Over budget by {formatFn(spent - budget)}
        </p>
      )}
    </div>
  )
}

// ─── Health Score card ───────────────────────────────────────────────────────

function HealthScoreCard({ score }) {
  const color = score >= 80 ? 'var(--success)' : score >= 60 ? 'var(--warning)' : 'var(--danger)'
  const bg    = score >= 80 ? 'var(--success-bg)' : score >= 60 ? 'var(--warning-bg)' : 'var(--danger-bg)'
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Attention'

  const circumference = 2 * Math.PI * 36
  const offset = circumference - (score / 100) * circumference

  return (
    <div style={{
      background: 'var(--bg-surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--r-xl)', padding: '1.25rem',
      boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '1.25rem',
    }}>
      <div style={{ position: 'relative', width: 84, height: 84, flexShrink: 0 }}>
        <svg viewBox="0 0 84 84" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="42" cy="42" r="36" fill="none" stroke="var(--bg-elevated)" strokeWidth="7" />
          <circle
            cx="42" cy="42" r="36" fill="none"
            stroke={color} strokeWidth="7"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1)' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-1)', lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: '0.6rem', color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>score</span>
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <Award size={16} color={color} />
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)' }}>Subscription Health</span>
        </div>
        <span style={{
          display: 'inline-block', padding: '0.25rem 0.65rem',
          background: bg, color, border: `1px solid ${color}33`,
          borderRadius: 'var(--r-full)', fontSize: '0.75rem', fontWeight: 700,
          marginBottom: '0.5rem',
        }}>{label}</span>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', lineHeight: 1.5 }}>
          {score >= 80
            ? 'Great autopay coverage, no overdue bills.'
            : score >= 60
            ? 'Some subscriptions need attention.'
            : 'Review overdue renewals and expired subs.'}
        </p>
      </div>
    </div>
  )
}

// ─── Insight card ─────────────────────────────────────────────────────────────

const InsightCard = ({ icon: Icon, color, bg, title, body }) => (
  <div style={{
    background: 'var(--bg-surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--r-lg)', padding: '1rem',
    display: 'flex', gap: '0.875rem', alignItems: 'flex-start',
    transition: 'all 0.2s ease',
  }}
  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
  >
    <div style={{ width: 38, height: 38, borderRadius: 'var(--r-md)', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={17} color={color} />
    </div>
    <div>
      <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: '0.25rem' }}>{title}</p>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-2)', lineHeight: 1.55 }}>{body}</p>
    </div>
  </div>
)

// ─── CHART COLORS ────────────────────────────────────────────────────────────

const CHART_COLORS = ['#6366f1', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b', '#0891b2', '#ea580c', '#94a3b8']

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user }   = useAuthStore()
  const {
    subscriptions = [],
    analytics,
    analyticsLoading,
    fetchAnalytics,
    formatCurrencyValue,
    formatAmount,
    monthlyBudget,
    setMonthlyBudget,
  } = useSubscriptionStore()

  const [search,      setSearch]      = useState('')
  const [catFilter,   setCatFilter]   = useState('')
  const [statusFilter,setStatusFilter]= useState('')
  const [sortKey,     setSortKey]     = useState('renewalDate')
  const [sortDir,     setSortDir]     = useState('asc')
  const [chartView,   setChartView]   = useState('bar') // 'bar' | 'area'
  const [budgetEdit,  setBudgetEdit]  = useState(false)
  const [budgetInput, setBudgetInput] = useState(monthlyBudget)

  useEffect(() => { fetchAnalytics() }, [])

  const fmt = useCallback((v) => formatAmount(v ?? 0, 'INR'), [formatAmount])

  const activeSubs = useMemo(() => subscriptions.filter((s) => s.status === 'active'), [subscriptions])

  const stats = useMemo(() => {
    const monthlyTotal = activeSubs.reduce((acc, s) => acc + toMonthly(s), 0)
    const yearlyTotal  = monthlyTotal * 12
    const upcomingRenewals = activeSubs.filter((s) => { const d = daysUntil(s.renewalDate); return d >= 0 && d <= 7 }).length
    const autopayCount = activeSubs.filter((s) => s.autopay).length
    const expiredCount = subscriptions.filter((s) => s.status === 'expired').length
    const cancelledCount = subscriptions.filter((s) => s.status === 'cancelled').length
    return { monthlyTotal, yearlyTotal, activeCount: activeSubs.length, upcomingRenewals, autopayCount, expiredCount, cancelledCount }
  }, [activeSubs, subscriptions])

  const healthScore = useMemo(() => calcHealthScore(subscriptions, stats.monthlyTotal, monthlyBudget), [subscriptions, stats, monthlyBudget])

  // Build chart data — prefer live analytics, fall back to computed from local state
  const spendingChartData = useMemo(() => {
    if (analytics?.trends?.length) {
      return analytics.trends.map((t) => ({
        name: t.label?.split(' ')[0] || t.month,
        amount: parseFloat(t.total) || 0,
        change: t.change || 0,
      }))
    }
    // Computed fallback from local subscriptions
    const variance = [0.68, 0.74, 0.81, 0.88, 0.95, 1.0, 1.02, 0.99, 1.03, 1.0, 1.01, 1.0]
    const months   = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const now      = new Date().getMonth()
    return months.slice(Math.max(0, now - 5), now + 1).map((name, i) => ({
      name,
      amount: parseFloat((stats.monthlyTotal * variance[i]).toFixed(0)),
    }))
  }, [analytics, stats.monthlyTotal])

  const categoryData = useMemo(() => {
    if (analytics?.categories?.length) {
      return analytics.categories.map((c) => ({
        name: c.category,
        value: parseFloat(c.monthly_total) || 0,
        count: c.count,
      }))
    }
    // Computed fallback
    const totals = activeSubs.reduce((acc, s) => {
      acc[s.category] = (acc[s.category] ?? 0) + toMonthly(s)
      return acc
    }, {})
    return Object.entries(totals)
      .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(0)) }))
      .sort((a, b) => b.value - a.value)
  }, [analytics, activeSubs])

  const tableRows = useMemo(() => {
    const q = search.toLowerCase()
    let rows = subscriptions.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !(s.category || '').toLowerCase().includes(q)) return false
      if (catFilter && s.category !== catFilter) return false
      if (statusFilter && s.status !== statusFilter) return false
      return true
    }).map((s) => ({ ...s, daysLeft: daysUntil(s.renewalDate) }))

    rows.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey]
      if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase() }
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
    return rows
  }, [subscriptions, search, catFilter, statusFilter, sortKey, sortDir])

  const categories = useMemo(() => [...new Set(subscriptions.map((s) => s.category))].sort(), [subscriptions])

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const insights = useMemo(() => {
    const list = []
    if (stats.upcomingRenewals > 0) list.push({
      icon: Bell, color: 'var(--warning)', bg: 'var(--warning-bg)',
      title: `${stats.upcomingRenewals} renewal${stats.upcomingRenewals > 1 ? 's' : ''} this week`,
      body: 'Review these before autopay charges — especially subscriptions you may not be using.',
    })
    const autopayPct = stats.activeCount ? Math.round((stats.autopayCount / stats.activeCount) * 100) : 0
    list.push({
      icon: RefreshCw, color: 'var(--success)', bg: 'var(--success-bg)',
      title: `${autopayPct}% autopay coverage`,
      body: autopayPct < 80 ? 'Enable autopay on more subscriptions to avoid accidental lapses.' : 'Excellent! Most subs renew automatically.',
    })
    const monthlyCnt = activeSubs.filter((s) => (s.cycle || '').toLowerCase() === 'monthly').length
    if (monthlyCnt >= 3) list.push({
      icon: DollarSign, color: 'var(--accent)', bg: 'var(--accent-bg)',
      title: 'Switch to annual plans',
      body: `${monthlyCnt} monthly subs. Switching to yearly billing typically saves 15–25%.`,
    })
    const topCat = categoryData[0]
    if (topCat) list.push({
      icon: Flame, color: 'var(--danger)', bg: 'var(--danger-bg)',
      title: `${topCat.name} is your top spend`,
      body: `${fmt(topCat.value)}/mo on ${topCat.name}. Consider if all services are actively used.`,
    })
    return list.slice(0, 3)
  }, [activeSubs, stats, categoryData, fmt])

  const hour     = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const th = (label, key, align = 'left') => (
    <th
      onClick={key ? () => handleSort(key) : undefined}
      style={{
        padding: '0.75rem 1rem', textAlign: align,
        fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '0.07em', color: 'var(--text-3)',
        background: '#f8f9fe', cursor: key ? 'pointer' : 'default',
        userSelect: 'none', whiteSpace: 'nowrap',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {label}
      {key && <SortIcon field={key} sortKey={sortKey} sortDir={sortDir} />}
    </th>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="animate-fade-in">

      {/* ── Header ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span className="live-dot" />
            <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--success)' }}>Live Dashboard</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-1)', letterSpacing: '-0.04em', fontFamily: 'var(--font-display)', lineHeight: 1.2 }}>
            {greeting}, {user?.name?.split(' ')[0] ?? 'there'} 👋
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', marginTop: '0.3rem' }}>
            Here's a comprehensive overview of your subscription analytics.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.5rem 1rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-lg)', fontSize: '0.8125rem', color: 'var(--text-3)', fontWeight: 500, boxShadow: 'var(--shadow-xs)' }}>
          <Calendar size={14} />
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }} className="kpi-grid">
        <KPICard title="Monthly Spend" value={fmt(stats.monthlyTotal)} icon={DollarSign} color="var(--accent)" bg="var(--accent-bg)" trend={{ value: 4.2, isUp: true }} subtitle="Active subscriptions" />
        <KPICard title="Yearly Projection" value={fmt(stats.yearlyTotal)} icon={TrendingUp} color="var(--success)" bg="var(--success-bg)" subtitle="Annualized estimate" />
        <KPICard title="Active Services" value={stats.activeCount} icon={CheckCircle} color="var(--blue)" bg="var(--blue-bg)" subtitle="Currently tracked" />
        <KPICard title="Renewals This Week" value={stats.upcomingRenewals} icon={Calendar} color="var(--warning)" bg="var(--warning-bg)" subtitle="Due in 7 days" />
        <KPICard title="Autopay Enabled" value={`${stats.autopayCount}/${stats.activeCount}`} icon={RefreshCw} color="var(--purple)" bg="var(--purple-bg)" subtitle="Auto-renew coverage" />
        <KPICard title="Inactive Subs" value={stats.expiredCount + stats.cancelledCount} icon={AlertTriangle} color="var(--danger)" bg="var(--danger-bg)" subtitle="Expired + cancelled" />
      </div>

      {/* ── Budget + Health Score ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="budget-health-grid">
        <BudgetMeter spent={stats.monthlyTotal} budget={monthlyBudget} formatFn={fmt} />
        <HealthScoreCard score={healthScore} />
      </div>

      {/* ── Charts ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1rem' }} className="chart-grid">

        {/* Spending Trend */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.01em' }}>
                Spending Trend
                {analyticsLoading && <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 400, marginLeft: '0.5rem' }}>syncing...</span>}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '0.15rem' }}>
                {analytics?.trends?.length ? 'Live from MySQL — last 12 months' : 'Monthly recurring cost trend'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.375rem' }}>
              {[['bar', BarChart2], ['area', TrendingUp]].map(([v, Icon]) => (
                <button key={v} onClick={() => setChartView(v)} style={{
                  width: 32, height: 32, borderRadius: 'var(--r-md)',
                  border: '1px solid var(--border)',
                  background: chartView === v ? 'var(--accent-bg)' : 'var(--bg-muted)',
                  color: chartView === v ? 'var(--accent)' : 'var(--text-3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'all 0.15s ease',
                }}>
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>

          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'area' ? (
                <AreaChart data={spendingChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<ChartTooltip formatFn={fmt} />} />
                  <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2.5} fill="url(#areaGrad)" dot={{ fill: '#6366f1', r: 3 }} activeDot={{ r: 5 }} />
                </AreaChart>
              ) : (
                <BarChart data={spendingChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<ChartTooltip formatFn={fmt} />} cursor={{ fill: 'rgba(99,102,241,0.04)', radius: 6 }} />
                  <Bar dataKey="amount" name="Monthly Spend" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {spendingChartData.map((_, i) => (
                      <Cell key={i} fill={i === spendingChartData.length - 1 ? '#6366f1' : '#c7d2fe'} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.01em' }}>Category Breakdown</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '0.15rem' }}>
              {analytics?.categories?.length ? 'Live from MySQL' : 'Monthly cost share'}
            </p>
          </div>

          {categoryData.length === 0 ? (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: '0.875rem' }}>
              No active subscriptions
            </div>
          ) : (
            <>
              <div style={{ height: 180, position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={72} paddingAngle={3} dataKey="value" strokeWidth={0}>
                      {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<ChartTooltip formatFn={fmt} />} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                  <span style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', fontWeight: 700 }}>Total</span>
                  <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.03em' }}>{fmt(stats.monthlyTotal)}</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.875rem', paddingTop: '0.875rem', borderTop: '1px solid var(--border)' }}>
                {categoryData.slice(0, 4).map((entry, i) => {
                  const pct = stats.monthlyTotal > 0 ? Math.round((entry.value / stats.monthlyTotal) * 100) : 0
                  return (
                    <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: CHART_COLORS[i % CHART_COLORS.length], flexShrink: 0 }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-2)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.name}</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-1)' }}>{fmt(entry.value)}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', minWidth: 28, textAlign: 'right' }}>{pct}%</span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Subscriptions Table ── */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)' }}>All Subscriptions</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '0.15rem' }}>{tableRows.length} subscription{tableRows.length !== 1 ? 's' : ''} tracked</p>
          </div>
          <a href="/subscriptions" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            Manage all <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Filters */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', background: 'var(--bg-muted)' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
            <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: '2.25rem', paddingRight: '0.75rem', paddingTop: '0.5rem', paddingBottom: '0.5rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', color: 'var(--text-1)', fontSize: '0.8125rem', outline: 'none', fontFamily: 'var(--font-body)' }}
            />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}
            style={{ padding: '0.5rem 2rem 0.5rem 0.75rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', fontSize: '0.8125rem', color: 'var(--text-1)', outline: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', appearance: 'none', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center' }}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '0.5rem 2rem 0.5rem 0.75rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', fontSize: '0.8125rem', color: 'var(--text-1)', outline: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', appearance: 'none', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center' }}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr>
                {th('Service', 'name')}
                {th('Renewal', 'renewalDate')}
                {th('Category', null)}
                {th('Amount', 'amount', 'right')}
                {th('Autopay', null, 'center')}
                {th('Days Left', 'daysLeft', 'right')}
              </tr>
            </thead>
            <tbody>
              {tableRows.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', fontSize: '0.875rem', color: 'var(--text-3)' }}>No subscriptions match your filters.</td></tr>
              )}
              {tableRows.map((sub) => (
                <tr key={sub.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s ease' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-muted)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '0.875rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <ServiceAvatar name={sub.name} category={sub.category} size="md" />
                      <div>
                        <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.2 }}>{sub.name}</p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginTop: '0.1rem', textTransform: 'capitalize' }}>{sub.status}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.875rem 1rem', fontSize: '0.8125rem', color: 'var(--text-2)', fontWeight: 500 }}>{sub.renewalDate}</td>
                  <td style={{ padding: '0.875rem 1rem' }}>
                    <span className={`badge ${getCatBadge(sub.category)}`}>{sub.category}</span>
                  </td>
                  <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                    <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)' }}>
                      {fmt(toMonthly(sub))}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginLeft: '0.2rem' }}>
                      /{sub.cycle === 'Monthly' ? 'mo' : sub.cycle === 'Yearly' ? 'yr' : 'wk'}
                    </span>
                  </td>
                  <td style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      width: 28, height: 28, borderRadius: 'var(--r-md)', fontSize: '0.75rem', fontWeight: 700,
                      background: sub.autopay ? 'var(--success-bg)' : 'var(--bg-elevated)',
                      color: sub.autopay ? 'var(--success)' : 'var(--text-3)',
                    }}>{sub.autopay ? '✓' : '–'}</span>
                  </td>
                  <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                    <DaysBadge days={sub.daysLeft} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Smart Insights ── */}
      {insights.length > 0 && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Zap size={17} color="var(--warning)" />
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.01em' }}>Smart Insights</h3>
            <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-3)' }}>AI-powered recommendations</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.875rem' }} className="insights-grid">
            {insights.map((ins, i) => <InsightCard key={i} {...ins} />)}
          </div>
        </div>
      )}

      {/* Responsive grid fixes */}
      <style>{`
        @media (max-width: 1024px) {
          .kpi-grid    { grid-template-columns: repeat(2, 1fr) !important; }
          .chart-grid  { grid-template-columns: 1fr !important; }
          .budget-health-grid { grid-template-columns: 1fr !important; }
          .insights-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 640px) {
          .kpi-grid    { grid-template-columns: 1fr !important; }
          .insights-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}