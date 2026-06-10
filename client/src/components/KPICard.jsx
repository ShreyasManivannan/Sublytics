import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

export default function KPICard({ title, value, icon: Icon, color, bg, trend, subtitle, footer }) {
  return (
    <div className="card-kpi" style={{ padding: '1.25rem', cursor: 'default' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>{title}</p>
          {subtitle && <p style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 400 }}>{subtitle}</p>}
        </div>
        <div style={{
          width: 40, height: 40, borderRadius: 'var(--r-lg)', flexShrink: 0,
          background: bg || 'var(--accent-bg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={18} color={color || 'var(--accent)'} />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '1.75rem', fontWeight: 800,
          color: 'var(--text-1)',
          letterSpacing: '-0.03em',
          lineHeight: 1,
          fontFamily: 'var(--font-display)',
          animation: 'countUp 0.4s ease forwards',
        }}>{value}</span>

        {trend && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.25rem',
            padding: '0.25rem 0.6rem',
            borderRadius: 'var(--r-full)',
            background: trend.isUp ? 'var(--success-bg)' : 'var(--danger-bg)',
            border: `1px solid ${trend.isUp ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
            fontSize: '0.75rem', fontWeight: 700,
            color: trend.isUp ? 'var(--success)' : 'var(--danger)',
          }}>
            {trend.isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend.value}%
          </div>
        )}
      </div>

      {footer && (
        <div style={{
          marginTop: '0.875rem',
          paddingTop: '0.875rem',
          borderTop: '1px solid var(--border)',
          fontSize: '0.75rem', color: 'var(--text-3)',
        }}>{footer}</div>
      )}
    </div>
  )
}
