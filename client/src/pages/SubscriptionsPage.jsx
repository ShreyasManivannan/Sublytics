import React, { useState, useMemo } from 'react'
import {
  Plus, Search, Edit2, Trash2, SlidersHorizontal,
  RefreshCw, Receipt, ArrowUpDown, TrendingUp,
  Hash, Download, CheckCircle2, XCircle, Clock,
  Filter, ChevronDown,
} from 'lucide-react'
import useSubscriptionStore from '../store/subscriptionStore'
import SubscriptionModal from '../components/SubscriptionModal'
import ConfirmDialog from '../components/ConfirmDialog'
import ServiceAvatar from '../components/ServiceAvatar'

const CATEGORIES = [
  'Entertainment', 'Music', 'Productivity', 'Cloud Storage',
  'Design', 'Education', 'Fitness', 'News', 'Utilities', 'Other',
]

const STATUS_CONFIG = {
  active:    { label: 'Active',    cls: 'badge-success', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', cls: 'badge-gray',    icon: XCircle      },
  expired:   { label: 'Expired',   cls: 'badge-danger',  icon: Clock        },
}

const CAT_BADGE = {
  Entertainment: 'badge-purple', Music: 'badge-pink',
  Productivity: 'badge-blue', 'Cloud Storage': 'badge-cyan',
  Design: 'badge-orange', Education: 'badge-warning',
  Fitness: 'badge-success', News: 'badge-gray', Utilities: 'badge-cyan', Other: 'badge-gray',
}

const toMonthly = (s) => {
  const cyc = (s.cycle || '').toLowerCase()
  if (cyc === 'yearly') return s.amount / 12
  if (cyc === 'weekly') return s.amount * 4.33
  return s.amount
}

export default function SubscriptionsPage() {
  const {
    getFilteredSubscriptions, filters, setFilters,
    addSubscription, updateSubscription, deleteSubscription,
    formatLocalValue, formatAmount, currency,
  } = useSubscriptionStore()

  const [modalOpen,    setModalOpen]    = useState(false)
  const [editingSub,   setEditingSub]   = useState(null)
  const [deleteOpen,   setDeleteOpen]   = useState(false)
  const [subToDelete,  setSubToDelete]  = useState(null)
  const [filtersOpen,  setFiltersOpen]  = useState(false)

  const subs = getFilteredSubscriptions()

  const stats = useMemo(() => {
    const active = subs.filter((s) => s.status === 'active')
    const monthly = active.reduce((acc, s) => acc + toMonthly(s), 0)
    return { total: subs.length, active: active.length, monthly }
  }, [subs])

  const handleEdit   = (s) => { setEditingSub(s); setModalOpen(true) }
  const handleAdd    = () =>  { setEditingSub(null); setModalOpen(true) }
  const handleDelete = (s) => { setSubToDelete(s); setDeleteOpen(true) }
  const handleSave   = (data) => { if (editingSub) updateSubscription(editingSub.id, data); else addSubscription(data) }
  const handleAutopay = (s) => updateSubscription(s.id, { autopay: !s.autopay })

  // CSV Export
  const handleExport = () => {
    const headers = ['Name', 'Category', 'Amount', 'Currency', 'Cycle', 'Renewal Date', 'Autopay', 'Status', 'Payment Method', 'Notes']
    const rows = subs.map((s) => [
      s.name, s.category, s.amount, s.currency || 'INR',
      s.cycle, s.renewalDate, s.autopay ? 'Yes' : 'No',
      s.status, s.payment_method || '', s.notes || '',
    ])
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `sublytics-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click(); URL.revokeObjectURL(url)
  }

  const daysUntil = (d) => Math.ceil((new Date(d) - new Date()) / 86400000)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="animate-fade-in">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>Subscriptions</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', marginTop: '0.2rem' }}>Manage all your recurring services and billing schedules</p>
        </div>
        <div style={{ display: 'flex', gap: '0.625rem' }}>
          <button onClick={handleExport} className="btn btn-secondary" style={{ gap: '0.45rem', fontSize: '0.8125rem' }}>
            <Download size={15} /> Export CSV
          </button>
          <button onClick={handleAdd} className="btn btn-primary">
            <Plus size={16} /> Add Subscription
          </button>
        </div>
      </div>

      {/* Quick stats */}
      <div style={{ display: 'flex', gap: '1.25rem', padding: '0.875rem 1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-lg)', boxShadow: 'var(--shadow-xs)', flexWrap: 'wrap' }}>
        {[
          { icon: Hash,        label: 'Total',         val: `${stats.total} subscriptions` },
          { icon: CheckCircle2,label: 'Active',        val: stats.active, sep: true },
          { icon: TrendingUp,  label: 'Monthly Spend', val: formatAmount(stats.monthly, 'INR'), sep: true },
        ].map(({ icon: Icon, label, val, sep }) => (
          <React.Fragment key={label}>
            {sep && <div style={{ width: 1, height: 32, background: 'var(--border)', alignSelf: 'center', flexShrink: 0 }} />}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div style={{ width: 30, height: 30, borderRadius: 'var(--r-md)', background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={14} color="var(--accent)" />
              </div>
              <div>
                <p style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-3)' }}>{label}</p>
                <p style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>{val}</p>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Filters bar */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '1rem 1.25rem', boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1', minWidth: 180 }}>
            <Search size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            <input type="text" placeholder="Search subscriptions..." className="input"
              style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
              value={filters.search} onChange={(e) => setFilters({ search: e.target.value })} />
          </div>

          {/* Filter toggles */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select className="input" style={{ fontSize: '0.8125rem', width: 'auto', minWidth: 130 }} value={filters.category} onChange={(e) => setFilters({ category: e.target.value })}>
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="input" style={{ fontSize: '0.8125rem', width: 'auto', minWidth: 120 }} value={filters.cycle} onChange={(e) => setFilters({ cycle: e.target.value })}>
              <option value="all">All Cycles</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
            <select className="input" style={{ fontSize: '0.8125rem', width: 'auto', minWidth: 120 }} value={filters.status} onChange={(e) => setFilters({ status: e.target.value })}>
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
            </select>
            <select className="input" style={{ fontSize: '0.8125rem', width: 'auto', minWidth: 150 }} value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value })}>
              <option value="nearest_renewal">Nearest Renewal</option>
              <option value="highest_cost">Highest Cost</option>
              <option value="inactive">Inactive First</option>
              <option value="autopay">Autopay First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {subs.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem 2rem', textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: 'var(--r-2xl)', background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', boxShadow: '0 0 0 8px rgba(99,102,241,0.06)' }}>
              <Receipt size={30} color="var(--accent)" />
            </div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: '0.5rem' }}>No subscriptions found</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', maxWidth: 360, lineHeight: 1.65, marginBottom: '1.5rem' }}>Adjust your filters or add your first subscription to start tracking your spending.</p>
            <button onClick={handleAdd} className="btn btn-primary"><Plus size={16} /> Add your first subscription</button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Service', 'Category', 'Cycle', 'Renewal', 'Autopay', 'Status', 'Amount', 'Actions'].map((h) => (
                    <th key={h} style={{ padding: '0.875rem 1rem', textAlign: h === 'Amount' ? 'right' : h === 'Autopay' || h === 'Actions' ? 'center' : 'left', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', background: 'var(--bg-muted)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subs.map((sub, idx) => {
                  const days = daysUntil(sub.renewalDate)
                  const sc   = STATUS_CONFIG[sub.status] || STATUS_CONFIG.active
                  const StatusIcon = sc.icon
                  return (
                    <tr key={sub.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s ease' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-muted)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <ServiceAvatar name={sub.name} category={sub.category} size="md" />
                          <div>
                            <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.2 }}>{sub.name}</p>
                            {sub.split_count > 1 && (
                              <p style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 600, marginTop: '0.1rem' }}>Split \u00d7 {sub.split_count}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span className={`badge ${CAT_BADGE[sub.category] || 'badge-gray'}`}>{sub.category}</span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.8125rem', color: 'var(--text-2)', fontWeight: 500 }}>{sub.cycle}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 500 }}>{sub.renewalDate}</p>
                        <p style={{ fontSize: '0.7rem', marginTop: '0.1rem', fontWeight: 600, color: days < 0 ? 'var(--danger)' : days <= 3 ? 'var(--danger)' : days <= 7 ? 'var(--warning)' : 'var(--text-3)' }}>
                          {days < 0 ? 'Overdue' : days === 0 ? 'Today!' : `${days}d left`}
                        </p>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>
                        <button onClick={() => handleAutopay(sub)} title={sub.autopay ? 'Disable Autopay' : 'Enable Autopay'} style={{
                          padding: '0.35rem 0.6rem', borderRadius: 'var(--r-md)', cursor: 'pointer', border: 'none',
                          background: sub.autopay ? 'var(--success-bg)' : 'var(--bg-muted)',
                          color: sub.autopay ? 'var(--success)' : 'var(--text-3)',
                          fontSize: '0.7rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          transition: 'all 0.15s ease',
                        }}>
                          <RefreshCw size={12} /> {sub.autopay ? 'ON' : 'OFF'}
                        </button>
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span className={`badge ${sc.cls}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <StatusIcon size={10} />{sc.label}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                        <p style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>
                          {formatLocalValue(sub.amount, sub.currency)}
                        </p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 400 }}>
                          /{sub.cycle === 'Monthly' ? 'mo' : sub.cycle === 'Yearly' ? 'yr' : 'wk'}
                        </p>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'center' }}>
                          <button onClick={() => handleEdit(sub)} style={{
                            width: 30, height: 30, borderRadius: 'var(--r-md)', border: '1px solid var(--border)',
                            background: 'var(--bg-surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'var(--text-3)', transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-bg)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.background = 'var(--bg-surface)'; }}
                          title="Edit">
                            <Edit2 size={13} />
                          </button>
                          <button onClick={() => handleDelete(sub)} style={{
                            width: 30, height: 30, borderRadius: 'var(--r-md)', border: '1px solid var(--border)',
                            background: 'var(--bg-surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'var(--text-3)', transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'; e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.background = 'var(--danger-bg)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.background = 'var(--bg-surface)'; }}
                          title="Delete">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {subs.length > 0 && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', textAlign: 'right' }}>
          Showing {subs.length} subscription{subs.length !== 1 ? 's' : ''}
        </p>
      )}

      <SubscriptionModal isOpen={modalOpen} onClose={() => setModalOpen(false)} subscription={editingSub} onSave={handleSave} />
      <ConfirmDialog
        isOpen={deleteOpen} onClose={() => setDeleteOpen(false)}
        onConfirm={() => { deleteSubscription(subToDelete.id); setSubToDelete(null) }}
        title="Delete Subscription"
        message={`Are you sure you want to delete "${subToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete" variant="danger"
      />
    </div>
  )
}
