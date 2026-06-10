import React, { useState, useEffect } from 'react'
import { X, Calendar, RefreshCw, DollarSign, Users, Tag, CreditCard } from 'lucide-react'
import useSubscriptionStore from '../store/subscriptionStore'

const CATEGORIES = [
  'Entertainment', 'Music', 'Productivity', 'Cloud Storage',
  'Design', 'Education', 'Fitness', 'News', 'Utilities', 'Other',
]

const S = {
  label: {
    display: 'block', fontSize: '0.75rem', fontWeight: 600,
    color: 'var(--text-2)', marginBottom: '0.4rem', letterSpacing: '0.01em',
  },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  row3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.875rem' },
  section: {
    background: 'var(--bg-muted)', border: '1px solid var(--border)',
    borderRadius: 'var(--r-lg)', padding: '1rem',
  },
}

export default function SubscriptionModal({ isOpen, onClose, subscription, onSave }) {
  const { currency: globalCurrency } = useSubscriptionStore()

  const [name,          setName]          = useState('')
  const [amount,        setAmount]        = useState('')
  const [cycle,         setCycle]         = useState('Monthly')
  const [category,      setCategory]      = useState('Entertainment')
  const [renewalDate,   setRenewalDate]   = useState('')
  const [autopay,       setAutopay]       = useState(false)
  const [notes,         setNotes]         = useState('')
  const [currency,      setCurrency]      = useState('INR')
  const [paymentMethod, setPaymentMethod] = useState('Visa ending 4832')
  const [splitCount,    setSplitCount]    = useState(1)
  const [status,        setStatus]        = useState('active')

  useEffect(() => {
    if (subscription) {
      setName(subscription.name || '')
      setAmount(subscription.amount?.toString() || '')
      setCycle(subscription.cycle || subscription.billing_cycle || 'Monthly')
      setCategory(subscription.category || 'Entertainment')
      setRenewalDate(subscription.renewalDate || subscription.renewal_date || '')
      setAutopay(!!subscription.autopay)
      setNotes(subscription.notes || '')
      setCurrency(subscription.currency || 'INR')
      setPaymentMethod(subscription.payment_method || 'Visa ending 4832')
      setSplitCount(subscription.split_count || 1)
      setStatus(subscription.status || 'active')
    } else {
      setName(''); setAmount(''); setCycle('Monthly'); setCategory('Entertainment')
      setRenewalDate(new Date().toISOString().split('T')[0])
      setAutopay(false); setNotes(''); setCurrency(globalCurrency || 'INR')
      setPaymentMethod('Visa ending 4832'); setSplitCount(1); setStatus('active')
    }
  }, [subscription, isOpen, globalCurrency])

  if (!isOpen) return null

  const sym  = { USD: '$', INR: '\u20b9', EUR: '\u20ac', GBP: '\u00a3' }[currency] || '$'
  const share = splitCount > 1 && amount ? (parseFloat(amount) / splitCount).toFixed(0) : null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name || !amount || !renewalDate) return
    onSave({ name, amount: parseFloat(amount), cycle, category, renewalDate, autopay, notes, currency, payment_method: paymentMethod, split_count: parseInt(splitCount || 1), status })
    onClose()
  }

  return (
    <div className="overlay animate-fade-in">
      <div className="animate-slide-up" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-2xl)',
        width: '100%', maxWidth: 540,
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: 'var(--shadow-xl)',
        position: 'relative',
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, background: 'var(--bg-surface)', zIndex: 1,
        }}>
          <div>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)' }}>
              {subscription ? '\u270f\ufe0f Edit Subscription' : '\u2795 Add Subscription'}
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '0.1rem' }}>Fill in the details below</p>
          </div>
          <button onClick={onClose} style={{
            background: 'var(--bg-muted)', border: '1px solid var(--border)',
            borderRadius: 'var(--r-md)', width: 34, height: 34,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: 'var(--text-3)',
          }}><X size={16} /></button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>

          {/* Name + Category */}
          <div style={S.row2}>
            <div>
              <label style={S.label}>Service Name *</label>
              <input type="text" className="input" placeholder="e.g. Netflix, Spotify" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label style={S.label}>Category</label>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Currency + Amount + Cycle */}
          <div style={S.row3}>
            <div>
              <label style={S.label}>Currency</label>
              <select className="input" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="USD">USD ($)</option>
                <option value="INR">INR (\u20b9)</option>
                <option value="EUR">EUR (\u20ac)</option>
                <option value="GBP">GBP (\u00a3)</option>
              </select>
            </div>
            <div>
              <label style={S.label}>Amount *</label>
              <input type="number" className="input" step="0.01" min="0" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <div>
              <label style={S.label}>Billing Cycle</label>
              <select className="input" value={cycle} onChange={(e) => setCycle(e.target.value)}>
                <option>Weekly</option><option>Monthly</option><option>Yearly</option>
              </select>
            </div>
          </div>

          {/* Renewal + Payment */}
          <div style={S.row2}>
            <div>
              <label style={S.label}>Renewal Date *</label>
              <input type="date" className="input" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} required />
            </div>
            <div>
              <label style={S.label}>Payment Method</label>
              <select className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option>Visa ending 4832</option>
                <option>Mastercard ending 9110</option>
                <option>PayPal account</option>
                <option>UPI payment</option>
                <option>Apple Pay</option>
              </select>
            </div>
          </div>

          {/* Status */}
          <div style={S.row2}>
            <div>
              <label style={S.label}>Status</label>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <div />
          </div>

          {/* Split */}
          <div style={S.section}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: share ? '0.75rem' : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={15} color="var(--accent)" />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)' }}>Split Between</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>People:</span>
                <input type="number" min="1" max="20" value={splitCount}
                  onChange={(e) => setSplitCount(Math.max(1, parseInt(e.target.value || '1')))}
                  style={{ width: 56, padding: '0.35rem 0.5rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', textAlign: 'center', fontSize: '0.8125rem', fontWeight: 600, outline: 'none', fontFamily: 'var(--font-body)', color: 'var(--text-1)' }}
                />
              </div>
            </div>
            {share && (
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                background: 'var(--accent-bg)', borderRadius: 'var(--r-md)',
                border: '1px solid rgba(99,102,241,0.15)',
              }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--accent)', fontWeight: 600 }}>Each person pays:</span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--accent)', fontWeight: 700 }}>{sym}{share} / {cycle === 'Yearly' ? 'yr' : cycle === 'Weekly' ? 'wk' : 'mo'}</span>
              </div>
            )}
          </div>

          {/* Autopay */}
          <div style={{ ...S.section, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                <RefreshCw size={14} color="var(--accent)" />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)' }}>Autopay</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Auto-charge on renewal date</p>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={autopay} onChange={(e) => setAutopay(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>

          {/* Notes */}
          <div>
            <label style={S.label}>Notes <span style={{ fontWeight: 400, color: 'var(--text-3)' }}>(optional)</span></label>
            <textarea className="input" placeholder="Any additional notes..." value={notes} onChange={(e) => setNotes(e.target.value)} style={{ minHeight: 72, resize: 'none' }} />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ paddingLeft: '1.5rem', paddingRight: '1.5rem' }}>
              {subscription ? 'Save Changes' : 'Add Subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
