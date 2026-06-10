import React, { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, CreditCard, Bell, LogOut,
  Menu, X, ChevronLeft, ChevronRight,
  Globe, Check, Wallet, TrendingUp, Settings,
} from 'lucide-react'
import useAuthStore from '../store/authStore'
import useSubscriptionStore from '../store/subscriptionStore'

export default function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen]             = useState(false)
  const [notifOpen, setNotifOpen]               = useState(false)
  const [currOpen, setCurrOpen]                 = useState(false)

  const user   = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { currency, setCurrency, notifications, markAllNotificationsRead, clearNotification, fetchSubscriptions } = useSubscriptionStore()

  const navigate  = useNavigate()
  const location  = useLocation()

  useEffect(() => { fetchSubscriptions() }, [])

  const handleLogout = () => { logout(); navigate('/') }

  const navItems = [
    { name: 'Dashboard',      path: '/dashboard',     icon: LayoutDashboard },
    { name: 'Subscriptions',  path: '/subscriptions', icon: CreditCard      },
  ]

  const pageTitle = navItems.find((i) => i.path === location.pathname)?.name || 'Sublytics'
  const unread    = notifications.filter((n) => !n.read).length

  const initials = user?.name ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) : 'SL'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-page)', position: 'relative' }}>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div onClick={() => setMobileOpen(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.35)',
          backdropFilter: 'blur(4px)', zIndex: 40,
        }} className="animate-fade-in" />
      )}

      {/* ─── Sidebar ─── */}
      <aside style={{
        width: sidebarCollapsed ? 72 : 240,
        minWidth: sidebarCollapsed ? 72 : 240,
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.16,1,0.3,1), min-width 0.3s cubic-bezier(0.16,1,0.3,1)',
        zIndex: 50,
        boxShadow: 'var(--shadow-sm)',
        position: 'fixed',
        top: 0, bottom: 0, left: 0,
        transform: mobileOpen ? 'translateX(0)' : undefined,
        overflow: 'hidden',
      }} className="sidebar-el">

        {/* Header */}
        <div style={{
          height: 64, padding: '0 1rem',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center',
          justifyContent: sidebarCollapsed ? 'center' : 'space-between',
          flexShrink: 0,
        }}>
          {!sidebarCollapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{
                width: 34, height: 34,
                borderRadius: 'var(--r-md)',
                background: 'linear-gradient(135deg, var(--accent), var(--purple))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Wallet size={17} color="#fff" />
              </div>
              <span style={{ fontSize: '1.0625rem', fontWeight: 800, color: 'var(--text-1)', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em' }}>Sublytics</span>
            </div>
          )}
          {sidebarCollapsed && (
            <div style={{
              width: 34, height: 34,
              borderRadius: 'var(--r-md)',
              background: 'linear-gradient(135deg, var(--accent), var(--purple))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Wallet size={17} color="#fff" />
            </div>
          )}
          <button onClick={() => setMobileOpen(false)} style={{
            display: 'none', background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-2)', padding: '0.25rem', borderRadius: 'var(--r-sm)',
          }} className="sidebar-close">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', overflowY: 'auto' }}>
          {navItems.map(({ name, path, icon: Icon }) => (
            <NavLink key={path} to={path} onClick={() => setMobileOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: sidebarCollapsed ? '0.7rem' : '0.65rem 0.875rem',
                borderRadius: 'var(--r-md)',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--accent-dark)' : 'var(--text-2)',
                background: isActive ? 'var(--accent-bg)' : 'transparent',
                justifyContent: sidebarCollapsed ? 'center' : undefined,
                transition: 'all 0.15s ease',
                position: 'relative',
              })}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span style={{
                      position: 'absolute', left: 0, top: '20%', bottom: '20%',
                      width: 3, background: 'var(--accent)', borderRadius: '0 99px 99px 0',
                    }} />
                  )}
                  <Icon size={18} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.7 }} />
                  {!sidebarCollapsed && <span>{name}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border)' }} className="collapse-btn">
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} style={{
            width: '100%', padding: '0.55rem',
            background: 'var(--bg-muted)', border: '1px solid var(--border)',
            borderRadius: 'var(--r-md)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-3)', transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; }}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Profile */}
        <div style={{ padding: '0.875rem', borderTop: '1px solid var(--border)', background: 'var(--bg-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: sidebarCollapsed ? 0 : '0.65rem', justifyContent: sidebarCollapsed ? 'center' : undefined }}>
            <div style={{
              width: 34, height: 34, borderRadius: 'var(--r-md)', flexShrink: 0,
              background: 'linear-gradient(135deg, var(--accent-bg), var(--purple-bg))',
              border: '2px solid var(--border-accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)',
            }}>{initials}</div>
            {!sidebarCollapsed && (
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'User'}</p>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email || 'user@sublytics.com'}</p>
              </div>
            )}
          </div>
          {!sidebarCollapsed && (
            <button onClick={handleLogout} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.5rem 0.75rem', borderRadius: 'var(--r-md)',
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-3)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--danger-bg)'; e.currentTarget.style.color = 'var(--danger)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--text-3)'; }}
            >
              <LogOut size={15} /> Sign out
            </button>
          )}
        </div>
      </aside>

      {/* ─── Main ─── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, marginLeft: sidebarCollapsed ? 72 : 240, transition: 'margin-left 0.3s cubic-bezier(0.16,1,0.3,1)', height: '100vh', overflow: 'hidden' }}>

        {/* Header */}
        <header style={{
          height: 64, flexShrink: 0,
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
          padding: '0 1.5rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          boxShadow: 'var(--shadow-xs)',
          zIndex: 30,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => setMobileOpen(true)} className="mobile-menu-btn" style={{
              display: 'none', background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-2)', padding: '0.35rem', borderRadius: 'var(--r-sm)',
            }}>
              <Menu size={20} />
            </button>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.02em' }}>{pageTitle}</h2>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontWeight: 500 }}>
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {/* Currency */}
            <div style={{ position: 'relative' }}>
              <button onClick={() => { setCurrOpen(!currOpen); setNotifOpen(false) }} style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.45rem 0.875rem', borderRadius: 'var(--r-md)',
                background: 'var(--bg-muted)', border: '1px solid var(--border)',
                cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)',
                fontFamily: 'var(--font-body)', transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-accent)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <Globe size={14} /> {currency}
              </button>
              {currOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setCurrOpen(false)} />
                  <div className="dropdown-panel animate-slide-down" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 120, zIndex: 50 }}>
                    {['USD', 'INR', 'EUR', 'GBP'].map((c) => (
                      <div key={c} className={`dropdown-item ${currency === c ? 'active' : ''}`} onClick={() => { setCurrency(c); setCurrOpen(false) }}>
                        {c} {currency === c && <Check size={12} />}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button onClick={() => { setNotifOpen(!notifOpen); setCurrOpen(false) }} style={{
                position: 'relative', width: 38, height: 38, borderRadius: 'var(--r-md)',
                background: 'var(--bg-muted)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'all 0.15s ease', color: 'var(--text-2)',
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-accent)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <Bell size={16} />
                {unread > 0 && <span className="notif-dot" />}
              </button>
              {notifOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setNotifOpen(false)} />
                  <div className="dropdown-panel animate-slide-down" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 320, zIndex: 50 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1rem 0.5rem', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)' }}>Notifications</span>
                      <button onClick={markAllNotificationsRead} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)' }}>Mark all read</button>
                    </div>
                    <div style={{ maxHeight: 300, overflowY: 'auto', padding: '0.5rem' }}>
                      {notifications.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '1.5rem', fontSize: '0.8125rem', color: 'var(--text-3)' }}>No notifications</p>
                      ) : notifications.map((n) => (
                        <div key={n.id} style={{
                          padding: '0.75rem', borderRadius: 'var(--r-md)',
                          background: n.read ? 'transparent' : 'var(--accent-bg)',
                          border: n.read ? 'none' : '1px solid rgba(99,102,241,0.15)',
                          marginBottom: '0.375rem',
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)' }}>{n.title}</p>
                            <button onClick={() => clearNotification(n.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.75rem', lineHeight: 1, marginLeft: '0.5rem' }}>✕</button>
                          </div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginTop: '0.2rem' }}>{n.message}</p>
                          <span style={{ fontSize: '0.6875rem', color: 'var(--text-3)', marginTop: '0.25rem', display: 'block' }}>{n.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          <div key={location.pathname} style={{ maxWidth: 1280, margin: '0 auto' }} className="animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="mobile-bottom-nav" style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'var(--bg-surface)', borderTop: '1px solid var(--border)',
        display: 'none', alignItems: 'center', justifyContent: 'space-around',
        height: 60, zIndex: 40, boxShadow: '0 -4px 12px rgba(15,23,42,0.08)',
      }}>
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink key={path} to={path} style={({ isActive }) => ({
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem',
            textDecoration: 'none', fontSize: '0.65rem', fontWeight: 600,
            color: isActive ? 'var(--accent)' : 'var(--text-3)',
          })}>
            {({ isActive }) => (<><Icon size={20} style={{ opacity: isActive ? 1 : 0.6 }} /><span>{name.split(' ')[0]}</span></>)}
          </NavLink>
        ))}
      </nav>

      <style>{`
        @media (max-width: 1023px) {
          .sidebar-el { transform: translateX(-100%); }
          .sidebar-el.open { transform: translateX(0) !important; }
          .collapse-btn { display: none !important; }
          .mobile-bottom-nav { display: flex !important; }
          .mobile-menu-btn { display: flex !important; }
          .sidebar-close { display: flex !important; }
          main { padding-bottom: 4.5rem !important; }
          div[style*='margin-left'] { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  )
}
