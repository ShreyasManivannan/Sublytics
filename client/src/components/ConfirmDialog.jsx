import React from 'react'
import { AlertTriangle, X, Info } from 'lucide-react'

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger' }) {
  if (!isOpen) return null

  const isDanger = variant === 'danger'
  const iconBg    = isDanger ? 'var(--danger-bg)'  : 'var(--warning-bg)'
  const iconColor = isDanger ? 'var(--danger)'     : 'var(--warning)'

  return (
    <div className="overlay animate-fade-in">
      <div className="animate-slide-up" style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-2xl)',
        padding: '1.75rem',
        width: '100%',
        maxWidth: 420,
        boxShadow: 'var(--shadow-xl)',
        position: 'relative',
      }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: '1rem', right: '1rem',
          background: 'var(--bg-muted)', border: '1px solid var(--border)',
          borderRadius: 'var(--r-md)', width: 32, height: 32,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--text-3)',
        }}><X size={16} /></button>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <div style={{
            width: 44, height: 44, borderRadius: 'var(--r-xl)', flexShrink: 0,
            background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <AlertTriangle size={20} color={iconColor} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: '0.4rem' }}>{title}</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', lineHeight: 1.6 }}>{message}</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button
            onClick={() => { onConfirm(); onClose() }}
            className={`btn ${isDanger ? 'btn-danger' : 'btn-primary'}`}
          >{confirmText}</button>
        </div>
      </div>
    </div>
  )
}
